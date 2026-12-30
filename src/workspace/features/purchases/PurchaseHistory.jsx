// Browse purchases and open a record without losing the current list context.

import { useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  Download,
  Package,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Wallet,
} from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { fieldClass, primaryButton, secondaryButton } from "../../components/formStyles";
import { purchasePaymentStatus } from "./purchaseModel";

const outline = secondaryButton + " min-h-11";
const card = "min-w-0 rounded-2xl border border-slate-200 bg-white";
const labels = { PAID: "Paid", PARTIAL: "Partial", UNPAID: "Unpaid", CANCELLED: "Cancelled" };
const colors = {
  PAID: "bg-green-50 text-green-700",
  PARTIAL: "bg-amber-50 text-amber-800",
  UNPAID: "bg-red-50 text-red-700",
  CANCELLED: "bg-slate-100 text-slate-600",
};

export function PaymentBadge({ status }) {
  const { t } = useLocale();
  return (
    <span
      className={
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold " +
        colors[status]
      }
    >
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      {t(labels[status])}
    </span>
  );
}

export function PurchaseSummary({ metrics, money, refresh }) {
  const { t } = useLocale();
  const stats = [
    ["Today's purchases", CalendarDays, "bg-brand-50 text-brand-700"],
    ["This month", ShoppingBag, "bg-green-50 text-green-700"],
    ["Outstanding", Wallet, "bg-amber-50 text-amber-800"],
  ];
  return (
    <>
      <dl aria-busy={!!metrics.loading} className="grid grid-cols-2 gap-3 @min-[40rem]:grid-cols-3">
        {stats.map(([name, Icon, tone], index) => (
          <div
            key={name}
            className={
              card +
              " flex flex-wrap items-center gap-3 p-4 " +
              (index === 2 ? "col-span-2 @min-[40rem]:col-span-1" : "")
            }
          >
            <span className={"rounded-xl p-3 " + tone}>
              <Icon aria-hidden="true" size={21} />
            </span>
            <div className="min-w-0">
              <dt className="text-sm text-slate-600">{t(name)}</dt>
              <dd className="mt-1 text-xl font-bold tabular-nums @min-[55rem]:text-2xl">
                {metrics.loading ? (
                  <span className="block h-6 w-20 rounded bg-slate-100 motion-safe:animate-pulse">
                    <span className="sr-only">{t("Loading…")}</span>
                  </span>
                ) : (
                  money(metrics.data?.[index])
                )}
              </dd>
            </div>
          </div>
        ))}
      </dl>
      {(metrics.error || metrics.data?.some((x) => x == null)) && (
        <p role="alert" className="text-sm text-amber-800">
          {t("Some purchase totals could not be loaded.")}{" "}
          <button className="underline" onClick={refresh}>
            {t("Retry")}
          </button>
        </p>
      )}
    </>
  );
}

const columns =
  "@min-[56rem]:grid-cols-[minmax(0,2fr)_minmax(0,1.45fr)_repeat(3,minmax(0,1fr))_minmax(0,1fr)_4.75rem]";
const amounts = ["Total", "Paid", "Due"];

function PurchaseRow({ row, money, openDetail }) {
  const { t, formatDate } = useLocale();
  const expense = row.detail?.expense ?? row.expense;
  const status = purchasePaymentStatus({ ...row, expense });
  const total = row.totalPaise ?? expense?.amountPaise;
  const paid = expense?.paidPaise ?? row.paidPaise;
  const due =
    status === "CANCELLED"
      ? 0
      : (expense?.outstandingPaise ??
        row.outstandingPaise ??
        (total != null && paid != null ? Math.max(0, total - paid) : null));
  const names = (row.detail?.items ?? row.items ?? [])
    .map((x) => x.itemName)
    .filter(Boolean)
    .join(", ");
  const invoice = row.detail?.invoiceNumber || row.invoiceNumber;
  return (
    <button
      type="button"
      onClick={() => openDetail(row.id)}
      className={
        columns +
        " grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-slate-200 p-4 text-left text-sm hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600 @min-[56rem]:rounded-none @min-[56rem]:border-0 @min-[56rem]:border-b @min-[56rem]:border-slate-100 @min-[56rem]:px-5"
      }
    >
      <span className="flex min-w-0 items-center gap-3">
        <span className="hidden shrink-0 rounded-lg bg-slate-100 p-2 text-slate-600 @min-[32rem]:block">
          <Package size={19} aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <strong className="block font-semibold">{names || t("Purchase")}</strong>
          <span className="mt-1 block text-sm text-slate-500">{formatDate(row.purchaseDate)}</span>
        </span>
      </span>
      <span className="col-span-2 min-w-0 font-medium @min-[56rem]:col-span-1">
        {row.supplierName || row.detail?.supplierName || "—"}
        {invoice && <span className="mt-0.5 block text-xs text-slate-500">{invoice}</span>}
      </span>
      <span className="col-span-2 grid grid-cols-3 gap-2 border-y border-slate-100 py-3 @min-[56rem]:contents">
        {[total, paid, due].map((value, i) => (
          <span key={amounts[i]} className="min-w-0 tabular-nums @min-[56rem]:text-right">
            <span className="block text-xs text-slate-500 @min-[56rem]:hidden">
              {t(amounts[i])}
            </span>
            <strong className={i === 2 && due > 0 ? "text-amber-800" : ""}>{money(value)}</strong>
          </span>
        ))}
      </span>
      <span className="col-start-2 row-start-1 @min-[56rem]:col-auto @min-[56rem]:row-auto">
        <PaymentBadge status={status} />
      </span>
      <span className="col-span-2 flex min-h-11 items-center justify-center gap-1 rounded-lg bg-brand-50 font-semibold text-brand-700 @min-[56rem]:col-span-1 @min-[56rem]:bg-transparent">
        <span className="@min-[56rem]:hidden">{t("View details")}</span>
        <span className="hidden @min-[56rem]:inline">{t("View")}</span>
        <ChevronRight size={16} aria-hidden="true" />
      </span>
    </button>
  );
}

export default function PurchaseHistory({
  history,
  filters,
  changeFilter,
  resetFilters,
  invalid,
  refresh,
  open,
  openDetail,
  exportPage,
  money,
  page,
  setPage,
}) {
  const { t, formatNumber } = useLocale();
  const [dates, showDates] = useState(false);
  const rows = history.data?.content || [];
  const count = history.data?.totalElements || 0;
  const filtered = filters.from || filters.to || filters.search || filters.status;
  return (
    <section className={card + " overflow-hidden"}>
      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">{t("Purchase history")}</h2>
          <button
            className={outline}
            onClick={exportPage}
            disabled={history.loading || !rows.length}
          >
            <Download size={16} aria-hidden="true" />
            {t("Export page")}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-0 flex-[1_1_10rem]">
            <Search
              size={18}
              aria-hidden="true"
              className="absolute left-3 top-3.5 text-slate-400"
            />
            <input
              type="search"
              aria-label={t("Search purchases")}
              className={fieldClass + " min-h-11 pl-10"}
              placeholder={t("Supplier, item or invoice")}
              value={filters.search || ""}
              onChange={(e) => changeFilter("search", e.target.value)}
            />
          </label>
          <button className={outline} aria-expanded={dates} onClick={() => showDates(!dates)}>
            <SlidersHorizontal size={16} aria-hidden="true" />
            {t("Dates")}
            {(filters.from || filters.to) && " •"}
          </button>
        </div>
        {dates && (
          <div className="grid items-end gap-3 text-sm @min-[36rem]:grid-cols-[1fr_1fr_auto]">
            {[
              ["from", "From"],
              ["to", "To"],
            ].map(([key, label]) => (
              <label className="min-w-0" key={key}>
                {t(label)}
                <input
                  type="date"
                  className={fieldClass + " mt-1 min-h-11"}
                  value={filters[key]}
                  onChange={(e) => changeFilter(key, e.target.value)}
                />
              </label>
            ))}
            <button
              className={outline}
              onClick={() => {
                changeFilter("from", "");
                changeFilter("to", "");
              }}
            >
              {t("All dates")}
            </button>
          </div>
        )}
        <div className="flex flex-wrap gap-1">
          {Object.entries({ "": "All", ...labels }).map(([key, label]) => (
            <button
              key={key}
              aria-pressed={(filters.status || "") === key}
              className={
                "min-h-11 rounded-lg px-3 text-sm font-medium " +
                ((filters.status || "") === key
                  ? "bg-brand-50 text-brand-700"
                  : "text-slate-600 hover:bg-slate-50")
              }
              onClick={() => changeFilter("status", key)}
            >
              {t(label)}
            </button>
          ))}
          {filtered && (
            <button
              className="ml-auto min-h-11 px-2 text-sm font-medium text-brand-700"
              onClick={resetFilters}
            >
              {t("Clear filters")}
            </button>
          )}
        </div>
        {invalid && (
          <p role="alert" className="text-sm text-red-700">
            {t("Check the date range.")}
          </p>
        )}
        {history.error && (
          <p role="alert" className="text-sm text-red-700">
            {t("Unable to load records.")}{" "}
            <button className="underline" onClick={refresh}>
              {t("Retry")}
            </button>
          </p>
        )}
        {history.data?.incomplete && (
          <p role="status" className="text-sm text-amber-800">
            {t("Some item details are unavailable.")}{" "}
            <button className="underline" onClick={refresh}>
              {t("Retry")}
            </button>
          </p>
        )}
      </div>
      {history.loading && (
        <div role="status" className="space-y-3 p-4">
          <span className="sr-only">{t("Loading…")}</span>
          {[1, 2, 3].map((x) => (
            <div key={x} className="h-14 rounded-lg bg-slate-100 motion-safe:animate-pulse" />
          ))}
        </div>
      )}
      {!!rows.length && (
        <>
          <div
            aria-hidden="true"
            className={
              columns +
              " hidden items-center gap-3 border-y border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold text-slate-600 @min-[56rem]:grid"
            }
          >
            {["Purchase", "Supplier", ...amounts, "Status"].map((key, i) => (
              <span key={key} className={i >= 2 && i <= 4 ? "text-right" : ""}>
                {t(key)}
              </span>
            ))}
          </div>
          <div className="space-y-3 px-3 pb-3 @min-[56rem]:space-y-0 @min-[56rem]:px-0 @min-[56rem]:pb-0">
            {rows.map((row) => (
              <PurchaseRow key={row.id} row={row} openDetail={openDetail} money={money} />
            ))}
          </div>
        </>
      )}
      {history.data && !rows.length && (
        <div className="space-y-3 p-5 text-center text-sm text-slate-500">
          <p>{t("No records found")}</p>
          <button className={primaryButton} onClick={open}>
            {t("Add Purchase")}
          </button>
        </div>
      )}
      {history.data && (
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 p-3 text-sm">
          <button className={outline} disabled={!page} onClick={() => setPage((p) => p - 1)}>
            {t("Previous")}
          </button>
          <span>
            {formatNumber(page + 1)} / {formatNumber(Math.max(1, Math.ceil(count / 10)))}
          </span>
          <button
            className={outline}
            disabled={(page + 1) * 10 >= count}
            onClick={() => setPage((p) => p + 1)}
          >
            {t("Next")}
          </button>
        </div>
      )}
    </section>
  );
}
