// Choose the home experience based on the current session.

import { useState } from "react";
import { CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useSession } from "../../context/sessionContext";
import { useLocale } from "../../i18n/locale";
import { authMessages } from "../../i18n/authMessages";
export default function SessionHome() {
  const { profile, logout } = useSession();
  const { language } = useLocale(),
    t = authMessages[language] ?? authMessages.en;
  const [pending, setPending] = useState(false),
    [error, setError] = useState(false);
  async function handleLogout() {
    if (pending) return;
    setPending(true);
    setError(false);
    try {
      await logout();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }
  return (
    <main className="grid min-h-dvh place-items-center bg-slate-50 p-4">
      <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center">
        <CheckCircle className="mx-auto text-green-700" size={40} />
        <h1 className="mt-4 text-2xl font-bold">{t.ready}</h1>
        <p className="mt-3 break-all text-slate-600">
          {profile?.name} · {profile?.email}
        </p>
        <p className="mt-3 text-sm text-slate-600">{t.sessionNote}</p>
        {error && (
          <p role="alert" className="mt-3 text-red-700">
            {t.generic}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link className="rounded-lg border border-slate-300 px-5 py-3 font-semibold" to="/">
            {t.home}
          </Link>
          <button
            onClick={handleLogout}
            disabled={pending}
            className="rounded-lg bg-brand-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
          >
            {pending ? t.logging : t.logout}
          </button>
        </div>
      </section>
    </main>
  );
}
