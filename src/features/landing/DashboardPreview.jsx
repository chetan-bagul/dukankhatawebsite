import { useLocale } from "../../i18n/locale";
import { lazy, Suspense } from "react";
import { BarChart3, CalendarDays } from "lucide-react";
import DataCard from "../../components/DataCard";
import OverviewSummary from "../dashboard/OverviewSummary";
import PaymentBreakdown from "../dashboard/PaymentBreakdown";
import { buildDashboardReport } from "../dashboard/dashboardReport";

const CollectionAnalytics = lazy(() => import("../dashboard/CollectionAnalytics"));

const entries = [
  { date: "2026-05-04", cash: 3600, upi: 2800, credit: 850, expenses: 1450 },
  { date: "2026-05-05", cash: 4100, upi: 3700, credit: 450, expenses: 500 },
  { date: "2026-05-06", cash: 4200, upi: 2900, credit: 1250, expenses: 2600 },
  { date: "2026-05-07", cash: 4500, upi: 3700, credit: 700, expenses: 900 },
  { date: "2026-05-08", cash: 3600, upi: 3300, credit: 600, expenses: 1800 },
  { date: "2026-05-09", cash: 4800, upi: 3700, credit: 550, expenses: 1200 },
];

const { records, totals } = buildDashboardReport(entries, [], null);

export default function DashboardPreview() {
  const { t, formatDateRange } = useLocale();
  return (
    <section id="dashboard-preview" aria-labelledby="preview-title" tabIndex={-1} className="@container relative min-w-0 scroll-mt-5 overflow-hidden rounded-2xl border border-brand-200 bg-slate-50 text-slate-950 shadow-[0_24px_80px_-28px_var(--color-brand-950)] sm:rounded-3xl">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-100 text-brand-700"><BarChart3 size={17} aria-hidden="true" /></span>
          <h2 id="preview-title" className="text-sm font-semibold tracking-tight sm:text-base">{t("Dashboard preview")}</h2>
        </div>
        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800">{t("Sample data")}</span>
      </header>
      <div className="min-w-0 p-3 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{t("Overview")}</h3>
          <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 sm:text-sm">
            <CalendarDays size={15} aria-hidden="true" /> {formatDateRange(entries[0].date, entries.at(-1).date)}
          </span>
        </div>
        <OverviewSummary totals={totals} />
        <div className="grid min-w-0 gap-3 @3xl:grid-cols-[minmax(0,2.25fr)_minmax(14rem,1fr)] sm:gap-4">
          <Suspense fallback={<DataCard loading aria-label={t("Loading collection analytics")} className="rounded-xl border border-slate-200 bg-white p-4 @lg:p-5" skeletonClassName="min-h-72" />}>
            <CollectionAnalytics records={records} />
          </Suspense>
          <PaymentBreakdown totals={totals} />
        </div>
      </div>
    </section>
  );
}
