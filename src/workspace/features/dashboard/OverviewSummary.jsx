// Display period totals using the same currency formatting across cards.

import { useLocale } from "../../i18n/locale";
import DataCard from "../../components/DataCard";

export default function OverviewSummary({ totals, loading }) {
  const { formatPaise, t } = useLocale();
  const figures = [
    ["Total Sales", totals.sales],
    ["Total Collection", totals.collection],
    ["Credit Sales", totals.credit],
    ["Credit Received", totals.recovery],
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
      <dl className="grid grid-cols-2 gap-px bg-slate-100 @min-[38rem]:grid-cols-3 @min-[64rem]:grid-cols-6">
        {figures.map(([label, value], index) => (
          <div key={label} className={"min-w-0 p-4 " + (index === 0 ? "bg-brand-50" : "bg-white")}>
            <dt
              className={
                "text-sm font-medium " + (index === 0 ? "text-brand-800" : "text-slate-600")
              }
              title={
                label === "Net Collection"
                  ? t("Net collection is total collection less recorded expenses.")
                  : undefined
              }
            >
              {t(label)}
            </dt>
            <dd
              className={
                "mt-1 text-xl font-semibold tracking-tight wrap-anywhere tabular-nums @min-[72rem]:text-2xl " +
                (value < 0
                  ? "text-red-700"
                  : label === "Credit Received"
                    ? "text-emerald-700"
                    : "text-slate-950")
              }
            >
              {value == null ? "—" : formatPaise(value)}
            </dd>
          </div>
        ))}
      </dl>
    </DataCard>
  );
}
