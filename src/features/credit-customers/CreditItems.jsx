import { useLocale } from "../../i18n/locale";
import { Link } from "react-router-dom";
import { fieldClass } from "../../components/formStyles";

export default function CreditItems({ lines, quantities, onChange }) {
  const { formatPaise, t } = useLocale();
  const total = lines.reduce((sum, line) => sum + line.amount, 0);

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{t("Items Sold on Credit")}</legend>
      {lines.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>{["Item", "Unit Price", "Quantity", "Amount"].map((label) => <th key={label} scope="col" className="p-2">{t(label)}</th>)}</tr>
            </thead>
            <tbody>
              {lines.map(({ id, name, unitPrice, amount }) => (
                <tr key={id} className="border-b border-slate-100">
                  <th scope="row" className="p-2 font-normal">{name}</th>
                  <td className="p-2 tabular-nums">{formatPaise(unitPrice)}</td>
                  <td className="p-2">
                    <input
                      aria-label={t("{name} quantity", { name })}
                      type="number"
                      min="0"
                      step="1"
                      placeholder="0"
                      className={`${fieldClass} min-w-16 max-w-20`}
                      value={quantities[id] ?? ""}
                      onChange={(event) => onChange(id, event.target.value)}
                    />
                  </td>
                  <td className="p-2 tabular-nums">{formatPaise(amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="text-sm text-slate-600"><Link to="/items" className="text-brand-700 underline">{t("Add items before recording a credit sale.")}</Link></p>}
      <p className="text-right text-sm font-semibold">{t("Credit Total")} <output className="tabular-nums">{formatPaise(total)}</output></p>
    </fieldset>
  );
}
