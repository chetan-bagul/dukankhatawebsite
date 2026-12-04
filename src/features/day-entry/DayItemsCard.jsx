import { useLocale } from "../../i18n/locale";
import { Link } from "react-router-dom";
import DataCard from "../../components/DataCard";
import { fieldClass } from "../../components/formStyles";

import { editDayEntryPath } from "./dayEntry";

export default function DayItemsCard({ date, duplicate, editing, lines, quantities, expected, loading, onDateChange, onQuantityChange }) {
  const { formatPaise, formatRupees, formatNumber, t } = useLocale();
  return (
    <DataCard as="section" loading={loading} className="rounded-xl border border-slate-200 bg-white p-5" skeletonClassName="min-h-36">
      <label className="grid max-w-xs gap-1.5 text-sm font-medium">
        {t("Entry Date")}
        <input type="date" required value={date} onChange={(event) => onDateChange(event.target.value)} className={fieldClass} />
      </label>
      {duplicate && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <span>{t("An entry already exists for this date.")}</span>
          {!editing && <Link to={editDayEntryPath(duplicate.id)} className="font-semibold text-brand-700 underline">{t("Edit saved entry")}</Link>}
        </div>
      )}
      <h2 className="my-5 font-semibold">{t("Item-wise Sales Entry")}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>{["Item Name", "Unit Price", "Sold Qty", "Amount"].map((heading) => <th scope="col" key={heading} className="p-3">{t(heading)}</th>)}</tr>
          </thead>
          <tbody>
            {lines.map(({ id, name, price, amount }) => (
              <tr key={id} className="border-t border-slate-100">
                <th scope="row" className="p-3 font-normal">{name}</th>
                <td className="p-3">{formatRupees(price)}</td>
                <td className="p-3">
                  <input
                    aria-label={t("{name} sold quantity", { name })}
                    type="number"
                    min="0"
                    step="1"
                    placeholder="0"
                    className={`${fieldClass} max-w-28`}
                    value={quantities[id] ?? ""}
                    onChange={(event) => onQuantityChange(id, event.target.value)}
                  />
                </td>
                <td className="p-3 font-medium tabular-nums">{formatRupees(amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-brand-50 font-semibold">
            <tr>
              <th scope="row" colSpan={2} className="p-3">{t("Total Expected Sales")}</th>
              <td className="p-3">{formatNumber(lines.reduce((total, { quantity }) => total + quantity, 0))}</td>
              <td className="p-3 tabular-nums text-brand-700">{formatPaise(expected)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      {!lines.length && <p className="mt-4 text-sm text-slate-600">{t("No items available.")} <Link className="text-brand-700 underline" to="/items">{t("Add items")}</Link>.</p>}
    </DataCard>
  );
}
