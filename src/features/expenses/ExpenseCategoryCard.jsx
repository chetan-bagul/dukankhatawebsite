import { useLocale } from "../../i18n/locale";
import DataCard from "../../components/DataCard";

import { expenseCategories, expenseTotal } from "./expenseRecords";

export default function ExpenseCategoryCard({ records, total, loading }) {
  const { formatPaise, t } = useLocale();
  return (
    <DataCard as="section" loading={loading} className="mb-5 rounded-xl border border-slate-200 bg-white p-5" skeletonClassName="min-h-36">
      <h2 className="mb-4 font-semibold">{t("Expenses by Category")}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {expenseCategories.map((category) => {
          const value = expenseTotal(records.filter((record) => record.category === category));
          return (
            <div key={category}>
              <div className="mb-2 flex justify-between gap-2 text-sm">
                <span>{t(category)}</span><strong className="tabular-nums">{formatPaise(value)}</strong>
              </div>
              <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-brand-500" style={{ width: `${total ? value / total * 100 : 0}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </DataCard>
  );
}
