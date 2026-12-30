// Present the difference between the expected sale and the reported amounts.

import { ChevronDown, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { useLocale } from "../../i18n/locale";

function Amount({ label, value, tone = "text-slate-950" }) {
  return (
    <div className="flex min-h-9 items-center justify-between gap-3 py-1 text-sm">
      <span className="min-w-0 text-slate-600">{label}</span>
      <strong className={"min-w-0 text-right tabular-nums " + tone}>{value}</strong>
    </div>
  );
}

function Breakdown({ label, value, children }) {
  return (
    <details className="group">
      <summary className="flex min-h-11 cursor-pointer list-none justify-between gap-2 text-sm font-semibold">
        <span className="inline-flex min-w-0 items-center gap-1 text-brand-700">
          <ChevronDown size={16} className="shrink-0 group-open:rotate-180" aria-hidden="true" />
          {label}
        </span>
        <span className="min-w-0 text-right tabular-nums">{value}</span>
      </summary>
      <div className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">{children}</div>
    </details>
  );
}

export default function DayReconciliation({
  totals,
  ledger,
  expenses,
  ready,
  money,
  editing,
  refresh,
  children,
}) {
  const { t } = useLocale();
  const amount = (value) => (ready ? money(value) : "—");
  const balanced = totals.difference === 0;
  const link =
    "inline-flex min-h-11 items-center gap-2 font-semibold text-brand-700 hover:underline";
  return (
    <section
      aria-labelledby="day-reconciliation-title"
      className="min-w-0 self-start rounded-2xl border border-slate-200 bg-white p-4 @min-[58rem]:sticky @min-[58rem]:top-4"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="day-reconciliation-title" className="font-semibold">
          {t("Reconciliation Summary")}
        </h2>
        {ready && totals.difference != null && (
          <span
            className={
              "rounded-full px-2.5 py-1 text-sm font-semibold " +
              (balanced ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900")
            }
          >
            {t(balanced ? "Balanced" : "Check totals")}
          </span>
        )}
      </div>
      <div aria-live="polite" className="mb-3 rounded-xl bg-brand-600 p-4 text-sm text-white">
        {t("Total Collection")}
        <strong className="mt-1 block text-3xl tabular-nums">{amount(totals.collected)}</strong>
        <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-white/30 pt-3">
          {t("Net collection after cash given")}
          <strong>{amount(totals.netCollection)}</strong>
        </div>
      </div>
      <Amount label={t("Expected Sales")} value={amount(totals.expected)} />
      <Amount label={t("Actual Recorded Sales")} value={amount(totals.reported)} />
      <Amount
        label={t("Difference")}
        value={amount(totals.difference)}
        tone={
          !ready || totals.difference == null
            ? "text-slate-700"
            : balanced
              ? "text-emerald-700"
              : "text-amber-800"
        }
      />
      <p className="mb-2 text-sm text-slate-500">
        {t("Expected sales are an estimate, not profit or confirmed sales.")}
      </p>
      <div className="border-y border-slate-200 py-2">
        <Amount label={t("Cash Received")} value={money(totals.cash)} />
        <Amount label={t("UPI Received")} value={money(totals.upi)} />
        <Amount label={t("Credit Sales")} value={amount(totals.creditGiven)} />
        <Breakdown label={t("Credit Received")} value={amount(totals.creditReceived)}>
          <strong>{t("Customer credit for selected date")}</strong>
          {ledger &&
            [
              ["Cash", ledger.creditReceivedCashPaise],
              ["UPI", ledger.creditReceivedUpiPaise],
              ["Bank Transfer", ledger.creditReceivedBankPaise],
            ].map(([label, value]) => <Amount key={label} label={t(label)} value={money(value)} />)}
          {!editing && (
            <p>
              {t(
                "Pending credit and payments automatically appear here. Include credit product quantities in sold quantities once.",
              )}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link className={link} to="/credit-customers">
              {t("Credit Customers")}
            </Link>
            <button type="button" className={link} onClick={refresh}>
              <RefreshCw size={15} aria-hidden="true" />
              {t("Refresh")}
            </button>
          </div>
        </Breakdown>
        <Amount label={t("Cash given")} value={amount(totals.cashAdvance)} />
        {ledger?.manualCreditConflict && (
          <p className="rounded-lg bg-amber-50 p-2 text-sm text-amber-900">
            {t("This date has existing manual credit totals. Historical totals are preserved.")}
          </p>
        )}
      </div>
      {[
        ["Operating expenses", expenses?.operatingPaise],
        ["Inventory Purchase", expenses?.inventoryPurchasePaise],
      ].map(([label, value]) => (
        <Breakdown key={label} label={t(label)} value={expenses ? money(value) : "—"}>
          <p>
            {t("Expenses recorded for this date")} · {t(label)}
          </p>
          <Link to="/expenses" className={link}>
            {t("View expenses")}
          </Link>
        </Breakdown>
      ))}
      <p className="text-sm text-slate-500">{t("Expenses are separate from collections.")}</p>
      {children}
    </section>
  );
}
