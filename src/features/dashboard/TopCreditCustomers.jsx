import { useLocale } from "../../i18n/locale";
import DataCard from "../../components/DataCard";

const panel = "min-w-0 rounded-xl border border-slate-200 bg-white";

export default function TopCreditCustomers({ ranked, total, loading }) {
  const { formatPaise, t } = useLocale();
  return (
    <DataCard loading={loading} className={`${panel} p-4 @lg:p-5`} skeletonClassName="min-h-36">
      <h2 className="text-base font-semibold tracking-tight text-slate-950">{t("Top Credit Customers")}</h2>
      <p className="mt-1 text-xs text-slate-600">{t("Ranked by credit sales in this period")}</p>
      {ranked.length ? (
        <ul className="mt-3 divide-y divide-slate-100">
          {ranked.slice(0, 5).map(({ id, name, credit }) => (
            <li key={id} className="flex items-center justify-between gap-2 py-3 text-sm">
              <span className="min-w-0 break-words font-medium">{name}</span>
              <span className="shrink-0 font-semibold tabular-nums text-brand-700">{formatPaise(credit)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-8 text-center text-sm text-slate-600">{t("No customer credit recorded in this period.")}</p>
      )}
      <div className="mt-3 flex justify-between gap-2 border-t border-slate-200 pt-4 text-sm font-semibold">
        <span>{t("Total Ledger Credit")}</span><span className="tabular-nums">{formatPaise(total)}</span>
      </div>
    </DataCard>
  );
}
