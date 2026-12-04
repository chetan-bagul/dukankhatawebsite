import { useLocale } from "../../i18n/locale";
import DataCard from "../../components/DataCard";

export default function OverviewSummary({ totals, loading }) {
  const { formatPaise, t } = useLocale();
  const figures = [
    ["Total Collection", totals.collection],
    ["Credit Sales", totals.credit],
    ["Total Expenses", totals.expenses],
    ["Net Collection", totals.net],
  ];

  return (
    <DataCard
      as="section"
      aria-label={t("Sales summary")}
      loading={loading}
      className="mb-6 overflow-hidden rounded-xl border border-slate-200 bg-white"
      skeletonClassName="min-h-28 p-5"
    >
      <dl className="grid grid-cols-2 @4xl:grid-cols-[1.3fr_repeat(4,minmax(0,1fr))]">
        <div className="col-span-2 min-w-0 border-b border-slate-200 bg-brand-50/60 px-5 py-4 @4xl:col-span-1 @4xl:border-r @4xl:border-b-0">
          <dt className="text-sm font-medium text-brand-800">{t("Total Sales")}</dt>
          <dd className="mt-1 text-3xl font-semibold tracking-tight wrap-anywhere tabular-nums text-slate-950">{formatPaise(totals.sales)}</dd>
        </div>
        {figures.map(([label, value], index) => (
          <div key={label} className={`min-w-0 border-slate-100 px-4 py-4 @sm:px-5 ${index < 2 ? "border-b @4xl:border-b-0" : ""} ${index % 2 === 0 ? "border-r" : index < figures.length - 1 ? "@4xl:border-r" : ""}`}>
            <dt className="text-sm font-medium text-slate-600" title={label === "Net Collection" ? t("Cash and UPI collections after expenses") : undefined}>{t(label)}</dt>
            <dd className={`mt-1 text-xl font-semibold tracking-tight wrap-anywhere tabular-nums @sm:text-2xl ${value < 0 ? "text-red-700" : "text-slate-950"}`}>{formatPaise(value)}</dd>
          </div>
        ))}
      </dl>
    </DataCard>
  );
}
