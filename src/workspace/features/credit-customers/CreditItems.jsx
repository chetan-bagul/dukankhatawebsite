// Track product quantities and cash advances separately so a loan does not count as a sale.

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { cashAmount } from "./creditApiModel";
import { fieldClass } from "../../components/formStyles";

// Keep long groups of Tailwind utilities outside the markup.
const itemTableClasses = [
  "max-md:overflow-visible max-md:[&_:is(table,tbody)]:block",
  "max-md:[&_:is(table,tbody)]:w-full max-md:[&_:is(table,tbody)]:whitespace-normal",
  "max-md:[&_thead]:sr-only max-md:[&_tr]:grid max-md:[&_:is(th,td)]:min-w-0",
  "max-md:[&_:is(th,td)]:wrap-anywhere max-md:[&_:is(th,td)]:p-0",
  "max-md:[&_tr]:grid-cols-[minmax(0,1fr)_auto] max-md:[&_tr]:gap-x-2 max-md:[&_tr]:gap-y-1",
  "max-md:[&_tr]:py-2.5 max-md:[&_tr]:items-center max-md:[&_tr>:first-child]:col-start-1",
  "max-md:[&_tr>:first-child]:row-start-1 max-md:[&_tr>:first-child]:font-medium",
  "max-md:[&_tr>:nth-child(2)]:col-start-1 max-md:[&_tr>:nth-child(2)]:row-start-2",
  "max-md:[&_tr>:nth-child(2)]:text-slate-500 max-md:[&_tr>:nth-child(2)]:text-xs",
  "max-md:[&_tr>:nth-child(3)]:col-start-2 max-md:[&_tr>:nth-child(3)]:row-[1/3]",
  "max-md:[&_tr>:nth-child(4)]:col-start-2 max-md:[&_tr>:nth-child(4)]:row-start-3",
  "max-md:[&_tr>:nth-child(4)]:text-right max-md:[&_tr>:nth-child(4)]:text-brand-600",
  "max-md:[&_tr>:nth-child(4)]:font-semibold overflow-x-auto",
].join(" ");

const quantityControlsClasses = [
  "max-md:flex max-md:items-center max-md:gap-1 max-md:[&_input]:w-11",
  "max-md:[&_input]:min-w-0 max-md:[&_input]:p-1 max-md:[&_input]:text-center",
  "max-md:[&_input]:[appearance:textfield]",
  "max-md:[&_input::-webkit-inner-spin-button]:appearance-none",
  "max-md:[&_input::-webkit-outer-spin-button]:appearance-none p-2",
].join(" ");

export default function CreditItems({ lines, quantities, onChange, cashAdvance, onCashChange }) {
  const { formatPaise, t } = useLocale();
  const [search, setSearch] = useState("");
  // Add product lines first. The separate cash input can still contain an unfinished decimal.
  const total = lines.reduce((sum, line) => sum + line.amount, 0);

  let cash = 0;
  try {
    cash = cashAmount(cashAdvance);
  } catch {
    /* invalid input handled on save */
  }
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{t("Items Sold on Credit")}</legend>
      <input
        className={`${fieldClass} block w-full md:hidden`}
        type="search"
        aria-label={t("Search")}
        placeholder={t("Search")}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {
        <div className={itemTableClasses}>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                {["Item", "Unit Price", "Quantity", "Amount"].map((label) => (
                  <th key={label} scope="col" className="p-2">
                    {t(label)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lines.map(({ id, name, unitPrice, amount }) => (
                <tr
                  key={id}
                  className={`border-b border-slate-100 ${name.toLowerCase().includes(search.toLowerCase()) ? "" : "max-md:[&:not(:focus-within):not(:has(input:invalid))]:hidden!"}`}
                >
                  <th scope="row" className="p-2 font-normal">
                    {name}
                  </th>
                  <td className="p-2 tabular-nums">{formatPaise(unitPrice)}</td>
                  <td className={quantityControlsClasses}>
                    <button
                      type="button"
                      className="md:hidden max-md:inline-grid max-md:place-items-center max-md:size-11 max-md:border max-md:border-slate-300 max-md:rounded-lg disabled:opacity-40"
                      aria-label={`${t("Quantity")} − ${name}`}
                      disabled={!(Number(quantities[id]) > 0)}
                      onClick={() =>
                        onChange(
                          id,
                          String(Math.max(0, Math.floor(Number(quantities[id]) || 0) - 1)),
                        )
                      }
                    >
                      <Minus size={16} />
                    </button>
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
                    <button
                      type="button"
                      className="md:hidden max-md:inline-grid max-md:place-items-center max-md:size-11 max-md:border max-md:border-slate-300 max-md:rounded-lg disabled:opacity-40 bg-brand-600 text-white"
                      aria-label={`${t("Quantity")} + ${name}`}
                      onClick={() =>
                        onChange(
                          id,
                          String(Math.max(0, Math.floor(Number(quantities[id]) || 0) + 1)),
                        )
                      }
                    >
                      <Plus size={16} />
                    </button>
                  </td>
                  <td className="p-2 tabular-nums">{formatPaise(amount)}</td>
                </tr>
              ))}
              <tr className="max-md:mt-3 max-md:p-3! max-md:rounded-[10px] max-md:grid-cols-1! max-md:[&>*]:col-start-1! max-md:[&>*]:row-auto! max-md:[&>:nth-child(2)]:hidden max-md:[&_input]:w-full max-md:[&_input]:max-w-none border-b border-slate-100 bg-brand-50/50">
                <th className="p-2 font-medium">{t("Cash given")} (₹)</th>
                <td className="p-2 text-slate-500">—</td>
                <td className="p-2">
                  <input
                    aria-label={t("Cash given")}
                    type="number"
                    min="0"
                    step=".01"
                    inputMode="decimal"
                    placeholder="0.00"
                    className={`${fieldClass} min-w-20 max-w-28`}
                    value={cashAdvance}
                    onChange={(e) => onCashChange(e.target.value)}
                  />
                </td>
                <td className="p-2 tabular-nums">{formatPaise(cash)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      }
      <p className="text-xs text-slate-600">
        {t(
          "Cash given is a loan, not a product sale. Product quantities must be included in Day Entry.",
        )}
      </p>
      <p className="max-md:bg-[#172f78] max-md:text-white max-md:p-3 max-md:rounded-[10px] text-right text-sm font-semibold">
        {t("Credit Total")} <output className="tabular-nums">{formatPaise(total + cash)}</output>
      </p>
    </fieldset>
  );
}
