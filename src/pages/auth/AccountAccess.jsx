import Loader from "../../components/ui/Loader";
// Coordinate the account form with the shared session and routing logic.

import { useRef, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Store,
  KeyRound,
  Mail,
  UserRound,
  Eye,
  EyeOff,
  LoaderCircle,
} from "lucide-react";
import ShopIllustration from "./ShopIllustration";
import LanguageSelect from "../../components/layout/LanguageSelect";
import { useLocale } from "../../i18n/locale";
import { authMessages } from "../../i18n/authMessages";
import { useSession } from "../../context/sessionContext";
import { workspaceDestination } from "../../lib/workspaceRoutes";

const field =
  "min-h-12 w-full rounded-xl border border-slate-300 aria-invalid:border-red-500 bg-white pl-10 pr-12 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:bg-slate-100";
function errorKey(error) {
  if (error.message === "Account created. Please sign in.") return "created";
  switch (error.response?.status) {
    case 400:
    case 422:
      return "invalid";
    case 401:
      return "wrong";
    case 403:
      return "forbidden";
    case 409:
      return "exists";
    case 429:
      return "rate";
    default:
      return error.response ? "generic" : "offline";
  }
}
// This indicator is feedback only. It does not change registration requirements.
function PasswordStrength({ password, t }) {
  const score =
    [...password].length < 8
      ? 1
      : password.length >= 12 && /\d/.test(password) && /[^a-z0-9]/i.test(password)
        ? 3
        : 2;
  return (
    <div className="flex items-center gap-1 mt-2 text-xs" role="status">
      {[1, 2, 3].map((level) => (
        <span
          key={level}
          className={
            "h-1 flex-1 rounded-full " +
            (level > score
              ? "bg-slate-100"
              : ["", "bg-red-500", "bg-amber-400", "bg-emerald-600"][score])
          }
        />
      ))}
      <span className="ml-1">{[null, t.short, t.fair, t.strong][score]}</span>
    </div>
  );
}

function AccountField({ name, label, t, value, issue, pending, register, onChange }) {
  const [visible, setVisible] = useState(false);
  const secret = name === "password" || name === "confirmation";
  const Icon = secret ? KeyRound : name === "name" ? UserRound : Mail;
  const id = "auth-" + name;
  const hint = register && name === "password";
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <Icon
          size={17}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-4 text-slate-400"
        />
        <input
          id={id}
          name={name}
          required
          type={secret && !visible ? "password" : name === "email" ? "email" : "text"}
          autoComplete={
            secret
              ? register
                ? "new-password"
                : "current-password"
              : name === "email"
                ? "username"
                : "name"
          }
          maxLength={secret ? 72 : name === "name" ? 100 : 254}
          minLength={hint ? 8 : undefined}
          aria-invalid={Boolean(issue)}
          aria-describedby={issue || hint ? id + "-help" : undefined}
          className={field}
          value={value}
          onChange={onChange}
          disabled={pending}
        />
        {secret && (
          <button
            type="button"
            aria-label={
              (visible ? t.hide : t.show) + (name === "confirmation" ? " · " + label : "")
            }
            aria-pressed={visible}
            disabled={pending}
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-xl text-slate-500 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {issue ? (
        <p id={id + "-help"} role="alert" className="mt-1 text-xs text-red-700">
          {t[issue]}
        </p>
      ) : (
        hint && (
          <div id={id + "-help"}>
            <p className="mt-1 text-xs text-slate-500">{t.hint}</p>
            {value && <PasswordStrength password={value} t={t} />}
          </div>
        )
      )}
    </div>
  );
}

export default function AccountAccess({ mode }) {
  const { language } = useLocale(),
    t = authMessages[language] ?? authMessages.en;
  const { profile, sessionExpired, passwordChanged, loading, sessionError, authenticate } =
    useSession();
  const { search } = useLocation();
  const register = mode === "sign-up";
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmation: "" });
  const [issues, setIssues] = useState({}),
    [pending, setPending] = useState(false),
    [error, setError] = useState("");
  const busy = useRef(false);
  function update(event) {
    const { name, value } = event.target;
    setIssues((old) => ({
      ...old,
      [name]: null,
      ...(name === "password" ? { confirmation: null } : {}),
    }));
    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
  }
  async function submit(event) {
    event.preventDefault();
    if (busy.current) return;
    const problems = {};
    if (register && !form.name.trim()) problems.name = "nameRequired";
    if (!event.currentTarget.elements.email.validity.valid) problems.email = "emailRequired";
    if (!form.password) problems.password = "passwordRequired";
    else if (register && [...form.password].length < 8) problems.password = "hint";
    else if (new TextEncoder().encode(form.password).length > 72) problems.password = "tooLong";
    if (register && !form.confirmation) problems.confirmation = "confirmRequired";
    else if (register && form.password !== form.confirmation) problems.confirmation = "mismatch";
    setIssues(problems);
    const first = Object.keys(problems)[0];
    if (first) {
      event.currentTarget.elements.namedItem(first).focus();
      return;
    }
    busy.current = true;
    setPending(true);
    setError("");
    try {
      await authenticate(mode, form);
    } catch (failure) {
      setError(errorKey(failure));
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  if (profile) return <Navigate to={workspaceDestination(search)} replace />;
  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] bg-white text-slate-900 min-[850px]:grid-cols-2 min-[850px]:grid-rows-1">
      <aside className="flex items-center justify-between gap-3 bg-[radial-gradient(ellipse_at_90%_85%,#2563eb,#173fae_60%,#132f89)] px-5 py-3 text-white min-[850px]:flex-col min-[850px]:items-stretch min-[850px]:p-10 xl:p-14">
        <Link
          to="/"
          className="inline-flex w-fit items-center gap-2 rounded-xl text-xl font-bold tracking-tight focus-visible:outline-2"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-white/15">
            <Store size={22} aria-hidden="true" />
          </span>
          <span>
            Dukan<span className="text-amber-300">khata</span>
          </span>
        </Link>
        <div className="w-[34%] max-w-36 min-[850px]:mx-auto min-[850px]:my-auto min-[850px]:w-full min-[850px]:max-w-[510px] min-[850px]:pt-10">
          <div className="hidden min-[850px]:block">
            <h2 className="text-[clamp(38px,4vw,62px)] leading-[1.09] font-bold tracking-tight devanagari:leading-tight devanagari:tracking-normal">
              {t.shopTitle}
              <br />
              <span className="text-amber-300">{t.accountsTitle}</span>
            </h2>
            <p className="mt-5 mb-7 max-w-sm text-lg text-blue-50">{t.benefitText}</p>
          </div>
          <ShopIllustration />
        </div>
      </aside>
      <div className="flex min-w-0 flex-col p-5 sm:p-8 lg:p-10">
        <div className="mb-5 flex justify-end">
          <LanguageSelect />
        </div>
        <section className="mx-auto my-auto w-full max-w-[380px] pb-6 motion-safe:animate-page-enter">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl devanagari:tracking-normal">
            {register ? t.signup : t.welcome}
          </h1>
          {!register && sessionExpired && !passwordChanged && (
            <p role="status" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              {t.expired}
            </p>
          )}
          {!register && passwordChanged && (
            <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
              {t.passwordChanged}
            </p>
          )}
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {register ? t.registerIntro : t.intro}
          </p>
          
          {loading ? (
            <Loader size={24} message={t.loading} className="mt-6" />
          ) : (
            <form noValidate onSubmit={submit} aria-busy={pending} className="mt-6 space-y-4">
              {(register
                ? ["name", "email", "password", "confirmation"]
                : ["email", "password"]
              ).map((name) => (
                <AccountField
                  key={name}
                  name={name}
                  label={name === "confirmation" ? t.confirm : t[name]}
                  t={t}
                  value={form[name]}
                  issue={issues[name]}
                  pending={pending}
                  register={register}
                  onChange={update}
                />
              ))}
              {(error || sessionError) && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
                >
                  {t[error || "offline"]}
                </p>
              )}
              <button
                type="submit"
                disabled={pending}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                {pending && (
                  <LoaderCircle size={19} className="motion-safe:animate-spin" aria-hidden="true" />
                )}
                {pending ? (register ? t.creating : t.signing) : register ? t.signup : t.signin}
                {!pending && <ArrowRight size={18} aria-hidden="true" />}
              </button>
            </form>
          )}
          <p className="mt-5 text-center text-sm text-slate-600">
            {register ? t.existing : t.new}{" "}
            <Link
              to={{ pathname: register ? "/sign-in" : "/sign-up", search }}
              className="font-semibold text-brand-700 hover:underline"
            >
              {register ? t.signin : t.signupLink}
            </Link>
          </p>
          <Link
            to="/"
            className="mt-4 block text-center text-sm text-slate-600 hover:text-brand-600"
          >
            {t.home}
          </Link>
        </section>
      </div>
    </main>
  );
}
