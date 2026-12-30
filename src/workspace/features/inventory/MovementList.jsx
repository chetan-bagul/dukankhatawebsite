// Display stock changes with direction, quantities and their related records.

import { ArrowDownLeft, ArrowUpRight, ChevronRight } from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { movements, units } from "./inventoryService";

import { movementChange } from "./movementChange";

const columns =
  "grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-3 @min-[54rem]:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)_minmax(0,.85fr)_minmax(0,1.15fr)_minmax(5rem,auto)] @min-[54rem]:px-5";

export default function MovementList({ rows, when, onDetails }) {
  const { t, formatNumber: number } = useLocale();
  return (
    <div className="@container">
      <div
        aria-hidden="true"
        className={
          columns + " hidden bg-slate-50 text-sm font-semibold text-slate-600 @min-[54rem]:grid"
        }
      >
        <span>{t("Item")}</span>
        <span>{t("Movement")}</span>
        <span className="text-right">{t("Stock change")}</span>
        <span className="text-right">{t("Before → After")}</span>
        <span className="text-right">{t("Details")}</span>
      </div>
      <ul className="divide-y divide-slate-200">
        {rows.map((row) => {
          const Direction = row.stockIn ? ArrowDownLeft : ArrowUpRight;
          const purchase =
            ["PURCHASE", "PURCHASE_REVERSAL"].includes(row.referenceType) && row.referenceId;
          const unit = t(units[row.baseUnit] ?? row.baseUnit);
          const type = t(movements[row.movementType] ?? row.movementType);
          return (
            <li key={row.id}>
              <button
                type="button"
                onClick={() => onDetails(row.id)}
                className={
                  columns +
                  " grid w-full text-left text-sm tabular-nums [overflow-wrap:anywhere] hover:bg-brand-50/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600"
                }
              >
                <span className="min-w-0">
                  <strong className="block font-semibold text-slate-950">{row.itemName}</strong>
                  <time dateTime={row.createdAt} className="mt-1 block text-slate-600">
                    {when(row.createdAt)}
                  </time>
                </span>
                <span className="col-start-1 row-start-2 min-w-0 @min-[54rem]:col-auto @min-[54rem]:row-auto">
                  <span className="inline-block rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700">
                    {type}
                  </span>
                  {purchase ? (
                    <span className="mt-1 block text-slate-600">
                      {t("Purchase")} {row.referenceId}
                    </span>
                  ) : null}
                </span>
                <span
                  className={
                    "col-start-2 row-start-1 inline-flex max-w-36 items-center justify-end gap-1 justify-self-end rounded-lg px-2 py-1 text-right font-semibold @min-[54rem]:col-auto @min-[54rem]:row-auto " +
                    (row.stockIn ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900")
                  }
                >
                  <Direction size={16} className="shrink-0" aria-hidden="true" />
                  <span>
                    <span className="sr-only">{t("Stock change")} </span>
                    {movementChange(row, t, number)}
                  </span>
                </span>
                <span className="col-span-2 text-slate-600 @min-[54rem]:col-span-1 @min-[54rem]:text-right">
                  <span className="mr-2 @min-[54rem]:sr-only">{t("On hand")}</span>
                  {number(row.quantityBefore)} →{" "}
                  <strong className="font-semibold text-slate-900">
                    {number(row.quantityAfter)} {unit}
                  </strong>
                </span>
                <span className="col-start-2 row-start-2 inline-flex min-h-11 items-center justify-end gap-1 font-semibold text-brand-700 @min-[54rem]:col-auto @min-[54rem]:row-auto">
                  {t("Details")}
                  <ChevronRight size={16} aria-hidden="true" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
