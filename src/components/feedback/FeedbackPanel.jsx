// A shared recovery panel for route, session and record-loading failures.
import { CircleAlert, RefreshCw } from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { feedbackMessages } from "../../i18n/feedbackMessages";
import Button from "../ui/Button";

export default function FeedbackPanel({ title, message, onRetry, retryLabel, children }) {
  const { language } = useLocale();
  const t = feedbackMessages[language] ?? feedbackMessages.en;

  return (
    <section className="mx-auto max-w-lg rounded-card border border-border bg-white p-5 text-center sm:p-8">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-danger-50 text-danger-600">
        <CircleAlert size={27} aria-hidden="true" />
      </span>
      <div role="alert" className="mt-4">
        <h2 className="text-xl font-bold text-heading">{title || t.loadTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{message || t.loadText}</p>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <Button onClick={onRetry}>
            <RefreshCw size={18} aria-hidden="true" />
            {retryLabel || t.retry}
          </Button>
        )}
        {children}
      </div>
    </section>
  );
}
