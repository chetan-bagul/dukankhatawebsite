// Keep the workspace visible and reserve room for the page while it loads.
import { useLocale } from "../i18n/locale";
import { LoaderCircle } from "lucide-react";
import Skeleton from "../../components/ui/Skeleton";

export default function PageLoader() {
  const { t } = useLocale();
  return (
    <div role="status" className="space-y-4 p-4 lg:p-6">
      <div className="flex items-center gap-2 text-sm font-medium text-brand-700">
        <LoaderCircle size={19} aria-hidden="true" className="motion-safe:animate-spin" />
        {t("Loading page…")}
      </div>
      <Skeleton className="h-7 w-2/5 max-w-xs" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((id) => (
          <div key={id} aria-hidden="true" className="space-y-4 rounded-card border border-border bg-white p-4">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-3 w-4/5" />
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="space-y-4 rounded-card border border-border bg-white p-5">
        <Skeleton className="h-5 w-1/3" />
        {[1, 2, 3].map((id) => <Skeleton key={id} className="h-12 w-full" />)}
      </div>
    </div>
  );
}
