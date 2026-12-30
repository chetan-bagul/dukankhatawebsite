// Switch between placeholder content and the loaded card.

import { useLocale } from "../i18n/locale";
import Skeleton from "../../components/ui/Skeleton";
import FeedbackPanel from "../../components/feedback/FeedbackPanel";
export default function DataCard({
  as: Element = "div",
  loading,
  className = "",
  skeletonClassName = "",
  children,
  ...props
}) {
  return (
    <Element
      {...props}
      className={`${className} aria-busy:border-brand-300`}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <div
          aria-hidden="true"
          className={`flex items-start gap-4 ${skeletonClassName}`}
        >
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-6 py-1">
            <Skeleton className="h-2" />
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-4">
                <Skeleton className="col-span-2 h-2" />
                <Skeleton className="h-2" />
              </div>
              <Skeleton className="h-2" />
            </div>
          </div>
        </div>
      ) : (
        children
      )}
    </Element>
  );
}

export function DataLoadingStatus({ loading }) {
  const { t } = useLocale();
  return (
    <div className="sr-only" role="status">
      {loading ? t("Loading records…") : ""}
    </div>
  );
}

export function DataLoadError({ title, onRetry }) {
  return (
    <main className="min-h-full bg-slate-50 p-4 text-slate-800 lg:p-6">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <div className="mt-4">
        <FeedbackPanel onRetry={onRetry} />
      </div>
    </main>
  );
}
