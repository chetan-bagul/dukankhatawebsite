// Offer a translated, responsive recovery route for unknown URLs.
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useSession } from "../../context/sessionContext";
import { useLocale } from "../../i18n/locale";
import { feedbackMessages } from "../../i18n/feedbackMessages";

export default function NotFoundPage() {
  const { language } = useLocale();
  const { profile } = useSession();
  const t = feedbackMessages[language] ?? feedbackMessages.en;

  return (
    <main className="grid min-h-dvh place-items-center bg-background p-4">
      <section className="w-full max-w-md rounded-card border border-border bg-white p-6 text-center sm:p-9">
        <p className="text-6xl font-bold tabular-nums text-brand-500">404</p>
        <h1 className="mt-4 text-2xl font-bold text-heading">{t.missingTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t.missingText}</p>
        <Link to={profile ? "/dashboard" : "/"} className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-button bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
          <ArrowLeft size={18} aria-hidden="true" />
          {profile ? t.dashboard : t.home}
        </Link>
      </section>
    </main>
  );
}
