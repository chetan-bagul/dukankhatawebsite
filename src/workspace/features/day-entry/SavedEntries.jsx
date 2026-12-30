// Provide the compact history view with date filtering and row actions.

import { ChevronLeft, ChevronRight, Download, Eye, Pencil } from "lucide-react";
import { useLocale } from "../../i18n/locale";
import DayDatePicker from "./DayDatePicker";

// Keep long groups of Tailwind utilities outside the markup.
const dateControlsClasses = [
  "order-last w-full @min-[54rem]:order-none @min-[54rem]:w-auto @min-[54rem]:ml-auto flex min-w-0 flex-wrap items-center gap-2 [&_[data-date-field]]:flex",
  "[&_[data-date-field]]:flex-wrap [&_[data-date-field]]:items-center",
  "[&_[data-date-field]]:gap-2 [&_[data-date-input]]:mt-0 [&_[data-date-input]]:max-w-full",
  "@min-[54rem]:[&_[data-date-input]_button]:size-9!",
  "@min-[54rem]:[&_[data-date-input]_input]:min-h-9!",
].join(" ");

const control =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 @min-[54rem]:min-h-9!";
const columns =
  "items-center gap-x-3 gap-y-2 px-4 text-sm @min-[54rem]:grid-cols-[1.2fr_.8fr_1fr_1fr_1fr_minmax(14rem,1.4fr)]";

export default function SavedEntries({
  history,
  loading,
  date,
  changeDate,
  exportHistory,
  open,
  beginEdit,
  locked,
  page,
  setPage,
}) {
  const { t, formatDate, formatPaise, formatNumber } = useLocale();
  const count = history.totalElements;
  const pages = Math.max(1, Math.ceil(count / 20));
  return (
    <section
      className="@container rounded-xl border border-slate-200 bg-white"
      aria-label={t("Saved entries")}
      aria-busy={loading}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <h2 className="flex items-center gap-2 font-semibold text-slate-950">
          {t("Saved entries")}
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-sm text-brand-700">
            {loading ? "…" : formatNumber(count)}
          </span>
        </h2>
        <div className={dateControlsClasses}>
          <DayDatePicker label={t("Filter date")} clearable value={date} onChange={changeDate} />
          {date && (
            <button type="button" className={control} onClick={() => changeDate("")}>
              {t("Clear filters")}
            </button>
          )}
        </div>
        <button
          type="button"
          disabled={loading || !history.content.length}
          className={control + " shrink-0"}
          aria-label={t("Export page")}
          title={t("Export page")}
          onClick={exportHistory}
        >
          <Download size={16} aria-hidden="true" />
          <span className="hidden @min-[21rem]:inline">{t("Export page")}</span>
        </button>
      </div>
      <div
        aria-hidden="true"
        className={
          columns +
          " hidden border-y border-slate-200 bg-slate-50 py-2.5 font-medium text-slate-600 @min-[54rem]:grid"
        }
      >
        {["Date", "Entry no.", "Status", "Reported sales", "Collection", "Details"].map(
          (key, i) => (
            <span key={key} className={i >= 3 ? "text-right" : ""}>
              {t(key)}
            </span>
          ),
        )}
      </div>
      <ul className="divide-y divide-slate-200 border-t border-slate-100 @min-[54rem]:border-0">
        {history.content.map((row) => (
          <li
            key={row.id}
            className={
              columns + " grid grid-cols-2 py-4 tabular-nums hover:bg-slate-50/60 @min-[54rem]:py-2"
            }
          >
            <time dateTime={row.businessDate} className="font-semibold text-slate-950">
              {formatDate(row.businessDate)}
            </time>
            {/* The ID identifies the saved record. Revision 1 can occur on many dates. */}
            <span className="col-span-2 text-slate-600 @min-[54rem]:col-span-1">
              <span className="@min-[54rem]:sr-only">{t("Entry no.")} </span>
              {row.id}
            </span>
            <span
              className={
                "col-start-2 row-start-1 inline-flex max-w-full items-center gap-1.5 justify-self-end rounded-full px-2.5 py-1 font-medium @min-[54rem]:col-auto @min-[54rem]:row-auto @min-[54rem]:justify-self-start " +
                (row.status === "ACTIVE"
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-slate-100 text-slate-700")
              }
            >
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
              {t(row.status === "ACTIVE" ? "Active" : row.status)}
            </span>
            {[
              ["Reported sales", row.reportedSalesPaise],
              ["Collection", row.collectionPaise],
            ].map(([key, value]) => (
              <span key={key} className="font-semibold text-slate-900 @min-[54rem]:text-right">
                <span className="block font-normal text-slate-500 @min-[54rem]:sr-only">
                  {t(key)}
                </span>
                {value == null ? t("Unknown") : formatPaise(Number(value))}
              </span>
            ))}
            <div className="col-span-2 mt-1 flex flex-wrap justify-end gap-2 @min-[54rem]:col-span-1 @min-[54rem]:mt-0">
              <button
                type="button"
                disabled={locked}
                className={control + " flex-1 @min-[54rem]:flex-none"}
                onClick={() => open(row.id)}
              >
                <Eye size={16} aria-hidden="true" />
                {t("View")}
              </button>
              {row.status === "ACTIVE" && (
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => beginEdit(row.id)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-50 px-3 font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-50 @min-[54rem]:min-h-9! @min-[54rem]:flex-none"
                >
                  <Pencil size={15} aria-hidden="true" />
                  {t("Edit entry")}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {loading && (
        <p role="status" className="p-8 text-center text-sm text-slate-500">
          {t("Loading…")}
        </p>
      )}
      {!loading && !history.content.length && (
        <p className="p-8 text-center text-sm text-slate-500">{t("No records found")}</p>
      )}
      {pages > 1 && (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-600">
          <span>
            {t("Saved entries")} · {formatNumber(count)}
          </span>
          {pages > 1 && (
            <div className="flex flex-wrap items-center gap-3">
              <button className={control} disabled={page === 0} onClick={() => setPage(page - 1)}>
                <ChevronLeft size={16} />
                {t("Previous")}
              </button>
              {formatNumber(page + 1)} / {formatNumber(pages)}
              <button
                className={control}
                disabled={page + 1 >= pages}
                onClick={() => setPage(page + 1)}
              >
                {t("Next")}
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </footer>
      )}
    </section>
  );
}
