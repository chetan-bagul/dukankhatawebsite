import { useLocale } from "../i18n/locale";
export default function DataCard({ as: Element = "div", loading, className = "", skeletonClassName = "", children, ...props }) {
  return (
    <Element {...props} className={`${className} aria-busy:border-brand-300`} aria-busy={loading || undefined}>
      {loading ? (
        <div aria-hidden="true" className={`flex items-start gap-4 motion-safe:animate-pulse ${skeletonClassName}`}>
          <div className="size-10 shrink-0 rounded-full bg-slate-200" />
          <div className="min-w-0 flex-1 space-y-6 py-1">
            <div className="h-2 rounded bg-slate-200" />
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 h-2 rounded bg-slate-200" />
                <div className="h-2 rounded bg-slate-200" />
              </div>
              <div className="h-2 rounded bg-slate-200" />
            </div>
          </div>
        </div>
      ) : children}
    </Element>
  );
}

export function DataLoadingStatus({ loading }) {
  const { t } = useLocale();
  return <div className="sr-only" role="status">{loading ? t("Loading records…") : ""}</div>;
}

export function DataLoadError({ title }) {
  const { t } = useLocale();
  return (
    <main className="min-h-full bg-slate-50 p-4 text-slate-800 lg:p-6">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p role="alert" className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-800">{t("Unable to load records. Reopen this page to try again.")}</p>
    </main>
  );
}
