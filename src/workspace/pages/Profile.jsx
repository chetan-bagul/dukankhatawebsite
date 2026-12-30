// Account settings share the existing shop, locale and session providers.
import { useSearchParams } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import {
  UserRound,
  Mail,
  Store,
  Monitor,
  Languages,
  LogOut,
  KeyRound,
  Pencil,
  ChevronRight,
  ArrowLeft,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import { useBusiness } from "../context/businessContext";
import { useSession } from "../context/sessionContext";
import { useLocale } from "../i18n/locale";
import { authMessages } from "../../i18n/authMessages";
import BusinessList from "../features/business/BusinessList";
import LocalizedForm from "../components/LocalizedForm";
import LanguageSelect from "../components/LanguageSelect";
import { fieldClass, primaryButton, secondaryButton } from "../components/formStyles";
import { accountError } from "../features/account/api/accountError";

const card = "min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6";
const row = "flex items-center gap-3 border-b border-slate-100 py-4 last:border-0 last:pb-0";
const icon = "grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600";
const title = "text-base font-semibold text-slate-950";

function PasswordField({ label, name, disabled }) {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);
  const current = name === "currentPassword";
  return (
    <div>
      <label htmlFor={name} className="font-medium">
        {t(label)}
      </label>
      <div className="relative mt-1">
        <input
          id={name}
          name={name}
          required
          disabled={disabled}
          type={visible ? "text" : "password"}
          autoComplete={current ? "current-password" : "new-password"}
          className={fieldClass + " min-h-11 pr-12!"}
        />
        <button
          type="button"
          disabled={disabled}
          aria-label={t(visible ? "Hide password" : "Show password") + " · " + t(label)}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-lg text-slate-600"
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

// These checks mirror ChangePasswordRequest and PasswordChangeService.
// Preserve spaces in valid passwords. The backend also checks the UTF-8 byte length.
function passwordError(current, next, confirmation, t, auth) {
  if (!current.trim()) return t("Enter your current password.");
  if (!next.trim() || [...next].length < 8) return t("Use at least 8 characters.");
  if ([current, next].some((value) => new TextEncoder().encode(value).length > 72))
    return auth.tooLong;
  if (current === next) return t("Choose a different password");
  if (next !== confirmation) return auth.mismatch;
  return "";
}

function AccountDialog({ signingOut, close, onSaved }) {
  const { t, language, translateError } = useLocale();
  const auth = authMessages[language] ?? authMessages.en;
  const { profile, saveProfile, changePassword, logout } = useSession();
  const [name, setName] = useState(profile.name);
  const [passwordMode, setPasswordMode] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const dialog = useRef(null);
  const dirty = name.trim() !== profile.name;
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  function switchMode(value) {
    setError("");
    setPasswordMode(value);
    requestAnimationFrame(() => dialog.current?.querySelector("input:not([readonly])")?.focus());
  }
  async function submit(event) {
    event.preventDefault();
    if (lock.current) return;
    const form = event.currentTarget;
    setError("");
    lock.current = true;
    setPending(true);
    try {
      if (signingOut) {
        await logout();
        return;
      }
      if (!passwordMode) {
        if (!name.trim()) {
          setError(t("Name is required"));
          return;
        }
        await saveProfile({ name: name.trim() });
        onSaved();
        return;
      }
      // Only the current and new passwords go to Spring Boot. Never put these values in storage.
      const values = new FormData(form);
      const currentPassword = values.get("currentPassword"),
        newPassword = values.get("newPassword");
      const problem = passwordError(
        currentPassword,
        newPassword,
        values.get("confirmation"),
        t,
        auth,
      );
      if (problem) {
        setError(problem);
        return;
      }
      if (await changePassword({ currentPassword, newPassword })) {
        form.reset();
      }
    } catch (failure) {
      if (!passwordMode) {
        setError(translateError(accountError(failure)));
        return;
      }
      const { status, data } = failure.response ?? {};
      const reason = data?.message;
      if (["Current password is incorrect", "Choose a different password"].includes(reason))
        setError(t(reason));
      else
        setError(
          status === 429
            ? auth.rate
            : status === 403
              ? auth.forbidden
              : !failure.response
                ? auth.offline
                : auth.generic,
        );
    } finally {
      lock.current = false;
      setPending(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="account-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!lock.current) close();
      }}
      className="fixed inset-0 m-auto max-h-[92dvh] w-[min(28rem,94vw)] max-w-none overflow-y-auto rounded-2xl bg-white p-5 text-sm text-slate-950 shadow-xl backdrop:bg-slate-950/40 sm:p-6"
    >
      <div className="mb-4 flex items-center gap-2">
        {passwordMode && (
          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg hover:bg-slate-100"
            aria-label={t("Edit profile")}
            disabled={pending}
            onClick={() => switchMode(false)}
          >
            <ArrowLeft size={19} />
          </button>
        )}
        <h2 id="account-title" className="flex-1 text-lg font-semibold">
          {t(signingOut ? "Sign out?" : passwordMode ? "Change password" : "Edit profile")}
        </h2>
        <button
          type="button"
          className="grid size-10 place-items-center rounded-lg hover:bg-slate-100"
          disabled={pending}
          aria-label={t("Close")}
          onClick={close}
        >
          <X size={20} />
        </button>
      </div>
      <LocalizedForm
        key={passwordMode ? "password" : "profile"}
        onSubmit={submit}
        aria-busy={pending}
        className="space-y-4"
      >
        {signingOut ? (
          <p>{t("Leave this session on this browser?")}</p>
        ) : passwordMode ? (
          <>
            <p className="rounded-lg bg-brand-50 p-3 leading-relaxed text-brand-800">
              {t("Use at least 8 characters. You will need to sign in again.")}
            </p>
            <input
              type="text"
              className="sr-only"
              autoComplete="username"
              value={profile.email}
              readOnly
              tabIndex={-1}
              aria-label={t("Sign-in email")}
            />
            <PasswordField name="currentPassword" label="Current password" disabled={pending} />
            <PasswordField name="newPassword" label="New password" disabled={pending} />
            <PasswordField name="confirmation" label="Confirm new password" disabled={pending} />
          </>
        ) : (
          <>
            <label className="grid gap-1.5 font-medium">
              {t("Display name")}
              <input
                className={fieldClass}
                autoComplete="name"
                required
                maxLength={100}
                value={name}
                disabled={pending}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="grid gap-1.5 font-medium">
              {t("Sign-in email")}
              <input
                className={fieldClass + " bg-slate-50! text-slate-600!"}
                autoComplete="email"
                value={profile.email}
                readOnly
              />
            </label>
            <button
              type="button"
              disabled={pending || dirty}
              onClick={() => switchMode(true)}
              className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-brand-100 bg-brand-50 px-3 py-2 text-left font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-50"
            >
              <KeyRound size={18} />
              <span className="flex-1">{t("Change password")}</span>
              <ChevronRight size={16} />
            </button>
            {dirty && (
              <p className="text-sm text-slate-600">
                {t("Save your name first or undo the edit.")}
              </p>
            )}
          </>
        )}
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
            {error}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={pending}
            className={secondaryButton}
            onClick={() => (passwordMode ? switchMode(false) : close())}
          >
            {t("Cancel")}
          </button>
          <button
            disabled={pending || (!signingOut && !passwordMode && !dirty)}
            type="submit"
            className={signingOut ? primaryButton + " bg-red-700!" : primaryButton}
          >
            {t(signingOut ? "Sign out" : passwordMode ? "Update password" : "Save profile")}
          </button>
        </div>
      </LocalizedForm>
    </dialog>
  );
}

export default function Profile() {
  const { profile } = useSession();
  const { selectedBusiness } = useBusiness();
  const { t } = useLocale();
  const [params, setParams] = useSearchParams();
  const businesses = params.get("tab") === "businesses";
  function setBusinesses(show) {
    const next = new URLSearchParams(params);
    if (show) next.set("tab", "businesses");
    else next.delete("tab");
    setParams(next);
  }
  const [modal, setModal] = useState(null);
  const [saved, setSaved] = useState(false);
  const initials = profile.name
    .trim()
    .split(/\s+/)
    .filter((_, i, a) => i === 0 || i === a.length - 1)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <main className="mx-auto min-h-full max-w-6xl p-3 text-sm text-slate-900 sm:p-6 lg:p-8">
      {/* Keep the account header mounted so the tabs stay in the same position. */}
      <h1 className="mb-5 text-2xl font-bold tracking-tight">{t("My account")}</h1>
      <section className="relative isolate flex min-h-36 items-center gap-4 overflow-hidden rounded-2xl bg-linear-to-r from-blue-900 via-brand-600 to-blue-600 px-4 py-6 text-white sm:gap-6 sm:px-8">
        <ShopArt />
        <div className="relative grid size-16 shrink-0 place-items-center rounded-full border-4 border-white/30 bg-white bg-clip-padding text-xl font-bold text-brand-800 sm:size-20 sm:text-2xl">
          {initials}
        </div>
        <div className="relative min-w-0 sm:max-w-[48%]">
          <p className="mb-1 text-xs font-medium tracking-widest text-blue-100 uppercase devanagari:tracking-normal">
            {t("Shop owner")}
          </p>
          <h2 className="text-xl font-semibold sm:text-2xl">{profile.name}</h2>
          {selectedBusiness && (
            <p className="mt-1.5 flex items-center gap-2 text-blue-50">
              <Store size={15} className="shrink-0" />
              {selectedBusiness.name}
            </p>
          )}
        </div>
      </section>

      <div className="mb-5 mt-3 flex gap-4 border-b border-slate-200 sm:gap-7">
        {[
          [false, "Personal details", UserRound],
          [true, "My businesses", Store],
        ].map(([value, label, Icon]) => (
          <button
            key={label}
            aria-pressed={businesses === value}
            onClick={() => {
              setBusinesses(value);
              setSaved(false);
            }}
            className="flex min-h-14 items-center gap-2 border-b-2 border-transparent text-sm font-semibold text-slate-600 aria-pressed:border-brand-600 aria-pressed:text-brand-700"
          >
            <Icon size={17} className="hidden sm:block" />
            {t(label)}
          </button>
        ))}
      </div>
      {businesses ? (
        <BusinessList />
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.8fr)_minmax(16rem,1fr)]">
          <section className={card}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className={title}>{t("Personal details")}</h2>
              <button
                className={primaryButton}
                onClick={() => {
                  setSaved(false);
                  setModal("edit");
                }}
              >
                <Pencil size={15} />
                {t("Edit profile")}
              </button>
            </div>
            {saved && (
              <p className="py-2 text-emerald-700" role="status">
                {t("Profile saved.")}
              </p>
            )}
            {[
              [UserRound, "Display name", profile.name],
              [Mail, "Sign-in email", profile.email],
            ].map(([Icon, label, value]) => (
              <div key={label} className={row}>
                <span className={icon}>
                  <Icon size={19} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">{t(label)}</p>
                  <p className="mt-1 font-medium">{value}</p>
                </div>
              </div>
            ))}
            <div className={row + " flex-wrap"}>
              <span className={icon}>
                <Languages size={19} />
              </span>
              <span className="flex-1">{t("Language")}</span>
              <LanguageSelect />
            </div>
          </section>
          <aside className="grid gap-4">
            <section className={card}>
              <h2 className={title}>{t("Current business")}</h2>
              {selectedBusiness && (
                <div className="my-4 flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-800">
                    <Store size={22} />
                  </span>
                  <div className="min-w-0">
                    <strong>{selectedBusiness.name}</strong>
                    <p className="mt-0.5 text-slate-500">{selectedBusiness.businessType}</p>
                  </div>
                </div>
              )}
              <button
                onClick={() => setBusinesses(true)}
                className="mt-3 flex min-h-11 w-full items-center justify-between border-t border-slate-100 pt-3 font-semibold text-brand-700"
              >
                {t("Manage businesses")}
                <ChevronRight size={17} />
              </button>
            </section>
            <section className={card + " flex flex-wrap items-center gap-3"}>
              <span className={icon}>
                <Monitor size={19} />
              </span>
              <div className="flex-1">
                <h2 className="font-semibold">{t("Current session")}</h2>
                <p className="text-xs text-slate-500">{t("This browser")}</p>
              </div>
              <button
                className="inline-flex min-h-11 items-center gap-2 font-medium text-red-700"
                onClick={() => setModal("logout")}
              >
                <LogOut size={16} />
                {t("Sign out")}
              </button>
            </section>
          </aside>
        </div>
      )}
      {modal && (
        <AccountDialog
          signingOut={modal === "logout"}
          close={() => setModal(null)}
          onSaved={() => {
            setSaved(true);
            setModal(null);
          }}
        />
      )}
    </main>
  );
}
function ShopArt() {
  return (
    <svg
      viewBox="0 0 360 150"
      aria-hidden="true"
      className="absolute bottom-0 right-4 hidden h-full max-w-[40%] sm:block"
      fill="none"
      stroke="white"
      strokeWidth="1.7"
      strokeLinejoin="round"
    >
      <g opacity=".3">
        <path d="M0 143h360M30 143V85h60V60h37M259 68h43v76m0-43h37v42M44 100h27v26H44zM281 81h8v16h-8zM45 65v-9m-5 5h10M298 38v10m-5-5h10M82 30v14m-7-7h14" />
        <circle cx="322" cy="63" r="3" />
        <path d="M9 143q-3-24 12-19 5-18 16 3 12-7 13 16" />
      </g>
      <path fill="#2055ce" d="M111 142V65h148v77z" />
      <path d="M124 143V87h48v56m-8-30v6m23-32h58v37h-58zm-4 42h66M163 42V21h44v21m-34-11h23" />
      {Array.from({ length: 7 }, (_, i) => (
        <path
          key={i}
          fill={i % 2 ? "#215adb" : "#ffcb53"}
          d={`M${115 + i * 20} 42h20l${(i - 2.5) * 4} 26v3a12 12 0 0 1-24 0v-3z`}
        />
      ))}
      <path d="M203 118v-12h18v12q-9 8-18 0Zm18-10q14 0 0 8m-13-14q5-4 0-8m8 8q5-4 0-8M88 143h18l2-18H86zm9-18q-22-5-18-18 14 3 18 18-8-24 1-29 8 12-1 29 4-17 15-15-1 14-15 15" />
    </svg>
  );
}
