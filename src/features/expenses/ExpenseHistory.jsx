import { useLocale } from "../../i18n/locale";
import { Pencil, Trash2 } from "lucide-react";
import DataCard from "../../components/DataCard";
import Pagination from "../../components/Pagination";
import { fieldClass } from "../../components/formStyles";

import { emptyExpenseFilters, expenseCategories, expenseMethods, expenseTotal } from "./expenseRecords";

const iconButton = "grid size-9 place-items-center rounded-lg hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand-600";

export default function ExpenseHistory({ records, pagination, filters, loading, onFilterChange, onEdit, onDelete }) {
  const { formatPaise, t, formatDate } = useLocale();
  const visible = records.slice(pagination.start, pagination.end);

  function change(key, value) {
    onFilterChange({ ...filters, [key]: value });
  }

  return (
    <DataCard as="section" loading={loading} className="overflow-hidden rounded-xl border border-slate-200 bg-white" skeletonClassName="min-h-36 p-5">
      <header className="border-b border-slate-100 p-5">
        <h2 className="mb-4 font-semibold">{t("Expense History")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <input type="search" aria-label={t("Search expenses")} placeholder={t("Search expenses")} className={fieldClass} value={filters.search} onChange={(event) => change("search", event.target.value)} />
          <select aria-label={t("Filter category")} className={fieldClass} value={filters.category} onChange={(event) => change("category", event.target.value)}>
            <option value="">{t("All Categories")}</option>
            {expenseCategories.map((category) => <option key={category} value={category}>{t(category)}</option>)}
          </select>
          <select aria-label={t("Filter payment method")} className={fieldClass} value={filters.method} onChange={(event) => change("method", event.target.value)}>
            <option value="">{t("All Methods")}</option>
            {expenseMethods.map((method) => <option key={method} value={method}>{t(method)}</option>)}
          </select>
          <input aria-label={t("Filter date")} type="date" className={fieldClass} value={filters.date} onChange={(event) => change("date", event.target.value)} />
        </div>
        <button type="button" className="mt-3 text-sm font-medium text-brand-700 hover:underline" onClick={() => onFilterChange(emptyExpenseFilters)}>{t("Clear filters")}</button>
      </header>
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>{["Date", "Expense", "Category", "Payment", "Amount", "Actions"].map((label) => <th scope="col" key={label} className="p-3 font-medium">{t(label)}</th>)}</tr>
          </thead>
          <tbody>
            {visible.map((record) => (
              <tr key={record.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="p-3">{formatDate(record.date)}</td>
                <th scope="row" className="p-3 font-medium">
                  {record.name}
                  {record.notes && <span className="block max-w-48 truncate text-xs font-normal text-slate-600" title={record.notes}>{record.notes}</span>}
                </th>
                <td className="p-3">{t(record.category)}</td>
                <td className="p-3">{t(record.method)}</td>
                <td className="p-3 font-semibold tabular-nums">{formatPaise(record.amountPaise)}</td>
                <td className="p-3">
                  <div className="flex gap-1">
                    <button type="button" aria-label={t("Edit {name}", { name: record.name })} onClick={() => onEdit(record)} className={`${iconButton} text-brand-700`}><Pencil size={17} aria-hidden="true" /></button>
                    <button type="button" aria-label={t("Delete {name}", { name: record.name })} onClick={() => onDelete(record)} className={`${iconButton} text-red-700`}><Trash2 size={17} aria-hidden="true" /></button>
                  </div>
                </td>
              </tr>
            ))}
            {!records.length && <tr><td colSpan={6} className="p-10 text-center text-slate-600">{t("No expenses found.")}</td></tr>}
          </tbody>
          <tfoot className="bg-slate-50 font-semibold">
            <tr>
              <th scope="row" colSpan={4} className="p-3">{t("Filtered Total ({count} records)", { count: records.length })}</th>
              <td className="p-3 tabular-nums">{formatPaise(expenseTotal(records))}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
      <Pagination pagination={pagination} label={t("Expense history pagination")} />
    </DataCard>
  );
}
