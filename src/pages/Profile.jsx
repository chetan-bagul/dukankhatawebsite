import LocalizedForm from "../components/LocalizedForm";
import { useLocale } from "../i18n/locale";
import { useState } from "react";
import { CircleUserRound, Save } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { fieldClass, primaryButton } from "../components/formStyles";
import { useSession } from "../context/sessionContext";

export default function Profile() {
  const { t, translateError } = useLocale();
  const { profile, saveProfile } = useSession();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function save(event) {
    event.preventDefault();
    setMessage("");
    if (!name.trim() || !email.trim()) {
      setError("Enter a display name and email.");
      return;
    }

    try {
      const saved = saveProfile({ name: name.trim(), email: email.trim() });
      setName(saved.name);
      setEmail(saved.email);
      setError("");
      setMessage("Profile saved.");
    } catch {
      setError("Unable to save the profile in this browser.");
    }
  }

  return (
    <main className="min-h-full bg-slate-50 p-4 text-slate-800 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-2xl">
        <PageHeader title={t("Profile")} />
        <LocalizedForm onSubmit={save} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
            <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
              <CircleUserRound size={20} aria-hidden="true" />
            </span>
            <h2 className="font-semibold text-slate-950">{t("Personal details")}</h2>
          </div>
          <div className="space-y-4 p-5">
            <label className="grid gap-1.5 text-sm font-medium">
              {t("Display name")}
              <input className={fieldClass} autoComplete="name" required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              {t("Sign-in email")}
              <input type="email" className={fieldClass} autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            {error && <p role="alert" className="text-sm text-red-700">{translateError(error)}</p>}
            {message && <p role="status" className="text-sm text-brand-700">{t(message)}</p>}
          </div>
          <div className="flex justify-end border-t border-slate-100 bg-slate-50 px-5 py-4">
            <button type="submit" className={primaryButton}>
              <Save size={16} aria-hidden="true" />{t("Save profile")}</button>
          </div>
        </LocalizedForm>
      </div>
    </main>
  );
}
