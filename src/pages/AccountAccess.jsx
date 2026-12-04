import LocalizedForm from "../components/LocalizedForm";
import { useLocale } from "../i18n/locale";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BookOpen } from "lucide-react";
import PasswordField from "../features/account/PasswordField";
import LanguageSelect from "../components/LanguageSelect";
import { fieldClass, primaryButton } from "../components/formStyles";
import { useSession } from "../context/sessionContext";
import { readPreviousProfile } from "../lib/localAccount";

const field = `${fieldClass} h-11`;

export default function AccountAccess({ mode }) {
  const { t, translateError } = useLocale();
  const { authenticate } = useSession();
  const { search } = useLocation();
  const registering = mode === "sign-up";
  const [form, setForm] = useState(() => ({
    ...(registering ? readPreviousProfile() : { name: "", email: "" }),
    password: "",
    confirmation: "",
  }));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const title = registering ? "Create your account" : "Sign in";

  function update(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    if (registering && form.password !== form.confirmation) {
      setError("The passwords do not match.");
      return;
    }
    setPending(true);
    setError("");

    try {
      await authenticate(mode, form);
    } catch (failure) {
      setError(failure.message || "Unable to open the workspace.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-slate-50 px-4 py-8 text-slate-800">
      <section aria-labelledby="account-access-title" className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-600 text-white">
              <BookOpen size={20} aria-hidden="true" />
            </span>
            <span className="font-semibold tracking-tight text-slate-950">{t("Dukankhata")}</span>
          </Link>
          <LanguageSelect className="inline-flex" />
        </div>

        <h1 id="account-access-title" className="text-2xl font-semibold tracking-tight text-slate-950">{t(title)}</h1>
        {registering && <p className="mt-1 text-sm text-slate-600">{t("Your account and workspace data are stored in this browser.")}</p>}

        <LocalizedForm onSubmit={submit} aria-busy={pending} className="mt-5 space-y-4">
          {registering && (
            <label className="grid gap-1.5 text-sm font-medium">
              {t("Display name")}
              <input name="name" autoComplete="name" className={field} maxLength={80} required value={form.name} onChange={update} />
            </label>
          )}
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Email")}
            <input type="email" name="email" autoComplete="username" className={field} maxLength={254} required value={form.email} onChange={update} />
          </label>
          <PasswordField value={form.password} registering={registering} onChange={update} />
          {registering && (
            <label className="grid gap-1.5 text-sm font-medium">
              {t("Confirm password")}
              <input type="password" name="confirmation" autoComplete="new-password" className={field} maxLength={128} required value={form.confirmation} onChange={update} />
            </label>
          )}
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{translateError(error)}</p>}
          <button type="submit" disabled={pending} className={`${primaryButton} min-h-11 w-full`}>
            {pending ? (registering ? t("Creating account…") : t("Signing in…")) : (registering ? t("Sign up") : t("Sign in"))}
          </button>
        </LocalizedForm>

        <p className="mt-5 text-center text-sm text-slate-600">
          {registering ? t("Already have an account?") : t("New to Dukankhata?")}{" "}
          <Link to={{ pathname: registering ? "/sign-in" : "/sign-up", search }} className="font-semibold text-brand-700 hover:underline">
            {registering ? t("Sign in") : t("Sign up")}
          </Link>
        </p>
      </section>
    </main>
  );
}
