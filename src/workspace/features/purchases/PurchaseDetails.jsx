// Show the selected purchase and the costs of its individual lines.

import { useRef, useState } from "react";
import { useSession } from "../../context/sessionContext";
import PendingReview from "../../components/PendingReview";
import { pendingOperationKey, readPending, reservePending, shouldClearRejected, requireSavedRecord } from "../../lib/transactionSafety";
import { Link } from "react-router-dom";
import { useLocale } from "../../i18n/locale";
import { fieldClass, primaryButton, secondaryButton } from "../../components/formStyles";
import { operation, toPaise } from "../operations/operationsApi";
import { today } from "../../lib/reportDates";
import { PaymentBadge } from "./PurchaseHistory";
import { paymentLabels, purchasePaymentStatus } from "./purchaseModel";
import PurchaseDialog from "./PurchaseDialog";

export default function PurchaseDetails({
  businessId,
  detail,
  loading,
  error,
  reload,
  close,
  refresh,
}) {
  const { t, formatPaise, formatDate, translateError } = useLocale();
  const [busy, setBusy] = useState(false),
    [problem, setProblem] = useState(""),
    [reason, setReason] = useState(""),
    [payment, setPayment] = useState({ amount: "", method: "CASH", date: today() });
  const running = useRef(false);
  const { profile } = useSession();
  const key = pendingOperationKey(profile.id, businessId, "expenses");
  const [pending, setPending] = useState(() => {
    try { return readPending(sessionStorage, key); }
    catch { return { invalid: true }; }
  });
  const money = (v) => (v == null ? "—" : formatPaise(Number(v)));
  const expense = detail?.expense;
  const paymentPath = expense && `expenses/${expense.id}/payments`;
  const ownPending = pending?.kind === "payment" && pending.method === "post" && pending.path === paymentPath;
  async function send(entry) {
    if (!paymentPath || entry.path !== paymentPath || !entry.payload?.requestId)
      throw new Error("Resolve the previous pending save first.");
    const replaying = reservePending(sessionStorage, key, entry);
    setPending(entry);
    try {
      requireSavedRecord(await operation(businessId, paymentPath, entry.payload));
      sessionStorage.removeItem(key);
      setPending(null);
      setPayment({ amount: "", method: "CASH", date: today() });
    } catch (error) {
      if (shouldClearRejected(error.response?.status, replaying)) {
        sessionStorage.removeItem(key);
        setPending(null);
      }
      throw error;
    }
  }
  async function run(fn) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setProblem("");
    try {
      await fn();
      reload();
      refresh();
    } catch (e) {
      setProblem(translateError(e.response?.data?.message || e.message));
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  function paymentSave() {
    run(async () => {
      if (readPending(sessionStorage, key)) throw new Error("Resolve the previous pending save first.");
      const data = {
        amountPaise: toPaise(payment.amount),
        paymentMethod: payment.method,
        paymentDate: payment.date,
      };
      if (
        data.amountPaise <= 0 ||
        data.amountPaise > Number(expense.outstandingPaise) ||
        !data.paymentDate
      )
        throw new Error("Check your entries.");
      await send({ kind: "payment", method: "post", path: paymentPath,
        payload: { ...data, requestId: crypto.randomUUID() } });
    });
  }
  function correct(path, message) {
    if (!reason.trim() || !window.confirm(t(message))) return;
    run(async () => {
      if (readPending(sessionStorage, key)) throw new Error("Resolve the previous pending save first.");
      await operation(businessId, path, { reason: reason.trim() });
      setReason("");
    });
  }
  return (
    <PurchaseDialog
      title={t("Purchase details") + (detail ? " · " + detail.id : "")}
      close={close}
      busy={busy}
    >
      <div className="space-y-4 p-4 sm:p-6">
        {loading && <p role="status">{t("Loading…")}</p>}
        {error && (
          <p role="alert" className="text-red-700">
            {t("Unable to load records.")}{" "}
            <button className="underline" onClick={reload}>
              {t("Retry")}
            </button>
          </p>
        )}
        {problem && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">
            {problem}
          </p>
        )}
        {pending && (
          <div role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
            <p>{t("A previous save has an unknown result.")}</p>
            {ownPending ? <>
              <button type="button" className={primaryButton + " mt-2"} disabled={busy}
                onClick={() => run(() => send(pending))}>{t("Retry pending save")}</button>
              <PendingReview disabled={busy} onConfirmed={() => run(async () => {
                sessionStorage.removeItem(key); setPending(null);
              })} />
            </> : <Link className="font-semibold underline" to="/expenses">{t("Resolve the previous pending save first.")}</Link>}
          </div>
        )}
        {detail && (
          <>
            <div className="flex flex-wrap justify-between gap-3">
              <div className="min-w-0">
                <h3 className="break-words text-lg font-bold">
                  {detail.supplierName || t("Purchase")}
                </h3>
                <p className="text-sm text-slate-600">
                  {formatDate(detail.purchaseDate)}
                  {detail.invoiceNumber && " · " + detail.invoiceNumber}
                </p>
              </div>
              <div className="text-right">
                <PaymentBadge status={purchasePaymentStatus(detail)} />
                <p className="mt-1 text-xs text-slate-500">
                  {t("Status")} · {t(detail.status)}
                </p>
              </div>
            </div>
            {expense && (
              <div className="grid grid-cols-3 gap-3 rounded-xl bg-brand-50 p-4 text-sm tabular-nums sm:text-lg">
                {[
                  ["Total purchase value", expense.amountPaise],
                  ["Paid", expense.paidPaise],
                  ["Outstanding", expense.outstandingPaise],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-sm text-slate-600">{t(label)}</p>
                    <strong>{money(value)}</strong>
                  </div>
                ))}
              </div>
            )}
            {detail.notes && (
              <p className="break-words text-sm">
                {t("Notes")}: {detail.notes}
              </p>
            )}
            <div className="space-y-2">
              <h3 className="font-semibold">{t("Purchase items")}</h3>
              {detail.items?.map((line) => (
                <div
                  key={line.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3"
                >
                  <div className="min-w-0">
                    <p className="break-words font-medium">{line.itemName}</p>
                    <p className="text-xs text-slate-500">
                      {line.enteredQuantity} {t(line.enteredUnit)} · {line.baseQuantity}{" "}
                      {t(line.baseUnit)}
                    </p>
                    <p
                      className={
                        "text-xs " + (line.tracked ? "text-emerald-700" : "text-amber-700")
                      }
                    >
                      {t(line.tracked ? "Stock tracking enabled" : "Untracked — expense only")}
                      {line.tracked && !line.stockMovementId
                        ? " · " + t("Movement reference missing")
                        : ""}
                    </p>
                  </div>
                  <strong>{money(line.lineTotalPaise)}</strong>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to={`/inventory?view=history&purchaseId=${detail.id}`}
                className={secondaryButton}
              >
                {t("View stock movements")}
              </Link>
              <Link to="/expenses" className={secondaryButton}>
                {t("View expenses")}
              </Link>
            </div>
            {expense && (
              <section className="space-y-3 rounded-lg border border-slate-200 p-3">
                <h3 className="font-semibold">{t("Payment history")}</h3>
                {expense.payments?.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-2 text-sm"
                  >
                    <span>
                      {formatDate(p.paymentDate)} ·{" "}
                      {t(paymentLabels[p.paymentMethod] || p.paymentMethod)} ·{" "}
                      {money(p.amountPaise)} · {t(p.status)}
                    </span>
                    {p.status === "POSTED" && expense.status === "ACTIVE" && (
                      <button
                        type="button"
                        className={secondaryButton}
                        disabled={busy || !!pending || !reason.trim()}
                        onClick={() =>
                          correct(
                            `expenses/${expense.id}/payments/${p.id}/void`,
                            "Void mistaken payment? This does not refund money.",
                          )
                        }
                      >
                        {t("Void payment")}
                      </button>
                    )}
                  </div>
                ))}
                {expense.status === "ACTIVE" && Number(expense.outstandingPaise) > 0 && !pending && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      paymentSave();
                    }}
                    className="grid items-end gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-2 lg:grid-cols-4"
                  >
                    <label className="text-xs">
                      {t("Amount paid (₹)")}
                      <input
                        className={fieldClass}
                        required
                        min=".01"
                        step=".01"
                        max={Number(expense.outstandingPaise) / 100}
                        type="number"
                        value={payment.amount}
                        onChange={(e) => setPayment((p) => ({ ...p, amount: e.target.value }))}
                      />
                    </label>
                    <label className="text-xs">
                      {t("Payment method")}
                      <select
                        className={fieldClass}
                        value={payment.method}
                        onChange={(e) => setPayment((p) => ({ ...p, method: e.target.value }))}
                      >
                        {Object.entries(paymentLabels).map(([k, v]) => (
                          <option key={k} value={k}>
                            {t(v)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-xs">
                      {t("Date")}
                      <input
                        className={fieldClass}
                        type="date"
                        required
                        value={payment.date}
                        onChange={(e) => setPayment((p) => ({ ...p, date: e.target.value }))}
                      />
                    </label>
                    <button className={primaryButton} disabled={busy}>
                      {t("Record payment")}
                    </button>
                  </form>
                )}
              </section>
            )}
            {detail.status === "ACTIVE" && (
              <div className="space-y-3 rounded-xl border border-slate-200 p-4">
                <label className="block text-sm">
                  {t("Correction reason")}
                  <input
                    className={fieldClass}
                    maxLength={500}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </label>
                <button
                  disabled={busy || !!pending || !reason.trim()}
                  className={
                    secondaryButton + " min-h-11 border-red-200 text-red-700 hover:bg-red-50"
                  }
                  onClick={() => correct(`purchases/${detail.id}/cancel`, "Cancel mistaken entry?")}
                >
                  {t("Cancel mistaken entry")}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </PurchaseDialog>
  );
}
