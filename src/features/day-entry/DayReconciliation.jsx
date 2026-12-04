import { useLocale } from "../../i18n/locale";
import DataCard from "../../components/DataCard";

export default function DayReconciliation({ totals, loading }) {
  const { formatPaise, t } = useLocale();
  const { expected, actual, collection, credit, expenses, net, difference } = totals;
  const amounts = [
    ["Expected Sales", expected],
    ["Actual Recorded Sales", actual],
    ["Cash + UPI", collection],
    ["Credit Sales", credit],
    ["Expenses", expenses],
    ["Net Collection", net],
  ];
  const status = difference < 0 ? "Shortage" : difference > 0 ? "Excess" : "Matched";
  const statusColor = difference < 0 ? "bg-red-50 text-red-700" : difference > 0 ? "bg-amber-50 text-amber-700" : "bg-brand-50 text-brand-700";

  return (
    <DataCard loading={loading} className="rounded-xl border border-slate-200 bg-white p-5" skeletonClassName="min-h-36">
      <h2 className="mb-4 font-semibold">{t("Reconciliation Summary")}</h2>
      <p className="text-sm text-slate-600">{t("Actual sales include cash, UPI, credit sales, and expenses.")}</p>
      <dl>
        {amounts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-2 border-b border-slate-100 py-3 text-sm">
            <dt className="text-slate-600">{t(label)}</dt>
            <dd className="font-semibold tabular-nums">{formatPaise(value)}</dd>
          </div>
        ))}
      </dl>
      <div className={`mt-4 rounded-lg p-4 ${statusColor}`}>
        <p className="text-sm">{t(status)}</p>
        <strong className="text-xl tabular-nums">{formatPaise(Math.abs(difference))}</strong>
      </div>
    </DataCard>
  );
}
