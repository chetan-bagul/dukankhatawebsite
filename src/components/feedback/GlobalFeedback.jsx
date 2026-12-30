// Show slow requests and connection failures without blocking the active form.
import { useEffect, useState, useSyncExternalStore } from "react";
import { WifiOff, CircleAlert, X } from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { feedbackMessages } from "../../i18n/feedbackMessages";
import { requestFeedback } from "../../lib/requestFeedback";

function subscribeConnection(listener) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

const isOffline = () => !navigator.onLine;

export default function GlobalFeedback() {
  const { language } = useLocale();
  const t = feedbackMessages[language] ?? feedbackMessages.en;
  const { pending, issue } = useSyncExternalStore(
    requestFeedback.subscribe,
    requestFeedback.getSnapshot,
  );
  const offline = useSyncExternalStore(subscribeConnection, isOffline);
  const [showProgress, setShowProgress] = useState(false);
  const [offlineDismissed, setOfflineDismissed] = useState(false);
  useEffect(() => {
    const reset = () => setOfflineDismissed(false);
    window.addEventListener("offline", reset);
    return () => window.removeEventListener("offline", reset);
  }, []);
  const busy = pending > 0;

  // Skip the progress bar for fast requests to avoid distracting flashes.
  useEffect(() => {
    const timer = setTimeout(() => setShowProgress(busy), busy ? 220 : 0);
    return () => clearTimeout(timer);
  }, [busy]);

  const problem = offline ? (offlineDismissed ? null : "offline") : issue;
  const Icon = offline || problem === "network" ? WifiOff : CircleAlert;

  return (
    <>
      {busy && showProgress && (
        <div
          role="status"
          className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-1 overflow-hidden bg-brand-100 print:hidden"
        >
          <span className="sr-only">{t.working}</span>
          <div className="h-full w-2/5 rounded-full bg-brand-500 motion-safe:animate-request-progress motion-reduce:w-full" aria-hidden="true" />
        </div>
      )}
      {problem && (
        <div
          role="status"
          className="fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[65] mx-auto flex max-w-sm items-start gap-3 rounded-xl border border-amber-200 bg-white p-3 shadow-dropdown sm:inset-x-auto sm:right-5 sm:mx-0 print:hidden"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-800">
            <Icon size={21} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="break-words text-sm font-semibold text-heading">{t[problem + "Title"]}</p>
            <p className="mt-1 break-words text-sm leading-relaxed text-muted">{t[problem]}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (offline) setOfflineDismissed(true);
              requestFeedback.clearIssue();
            }}
            aria-label={t.dismiss}
            className="grid size-11 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
