// Handle corrections to the selected report data and refresh after changes.

import { useSession } from "../../context/sessionContext";
import { pendingOperationKey, reservePending, shouldClearRejected } from "../../lib/transactionSafety";
import { useRef, useState } from "react";
import { useLocale } from "../../i18n/locale";
import { operation, toPaise } from "../operations/operationsApi";
import { fieldClass, primaryButton, secondaryButton } from "../../components/formStyles";

const kinds = { REFUND: "Refund", DISCOUNT: "Discount", WASTE: "Discarded servings" };
export default function Adjustments({ businessId, data, refresh }) {
  const { t, formatPaise, translateError } = useLocale();
  const [kind, setKind] = useState("REFUND");
  const [issue, setIssue] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const waste = kind === "WASTE";
  const { profile } = useSession();
  const key = pendingOperationKey(profile.id, businessId, "financial-adjustments");
  const [pending, setPending] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(key));
    } catch {
      return null;
    }
  });
  const batches = data.batches.filter(
    (b) => b.dayEntryId && b.remaining != null && !b.discarded && b.produced > b.sold,
  );
  async function send(path, payload) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setIssue("");
    let replaying = true;
    try {
      if (payload.requestId) {
        replaying = reservePending(sessionStorage, key, payload);
        setPending(payload);
      }
      await operation(businessId, path, payload);
      sessionStorage.removeItem(key);
      setPending(null);
      refresh();
    } catch (e) {
      if (shouldClearRejected(e.response?.status, replaying)) {
        sessionStorage.removeItem(key);
        setPending(null);
      }
      setIssue(translateError(e.response?.data?.message || e.message));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function submit(event) {
    event.preventDefault();
    const input = Object.fromEntries(new FormData(event.currentTarget));
    const batch = batches.find((b) => b.id === Number(input.source));
    try {
      send("financial-adjustments", {
        requestId: crypto.randomUUID(),
        kind,
        reason: input.reason.trim(),
        dayEntryId: waste ? batch.dayEntryId : Number(input.source),
        method: waste ? "NONE" : input.method,
        batchId: waste ? batch.id : null,
        servings: waste ? Number(input.amount) : 0,
        amountPaise: waste ? 0 : toPaise(input.amount),
      });
    } catch (e) {
      setIssue(translateError(e.message));
    }
  }
  return (
    <details
      open={!!pending || undefined}
      className="rounded-xl border border-slate-200 bg-white p-4 print:hidden"
    >
      <summary className="cursor-pointer font-semibold">{t("Financial adjustments")}</summary>
      <p className="my-3 text-sm text-slate-600">
        {t(
          "Use only for refunds paid after entry or unsold servings discarded. Original date applies. No restocking.",
        )}
      </p>
      {pending ? (
        <button
          className={primaryButton}
          disabled={busy}
          onClick={() => send("financial-adjustments", pending)}
        >
          {t("Retry pending save")}
        </button>
      ) : (
        <form
          onSubmit={submit}
          className="grid items-end gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3"
        >
          <label>
            {t("Type")}
            <select className={fieldClass} value={kind} onChange={(e) => setKind(e.target.value)}>
              {Object.entries(kinds).map(([k, v]) => (
                <option value={k} key={k}>
                  {t(v)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t(waste ? "Batches" : "Day Entry")}
            <select key={kind} className={fieldClass} name="source" required>
              <option value="">—</option>
              {(waste ? batches : data.entries).map((r) => (
                <option key={r.id} value={r.id}>
                  {r.day} · #{r.id} · {waste ? r.name : formatPaise(r.cash + r.upi)}
                </option>
              ))}
            </select>
          </label>
          {!waste && (
            <label>
              {t("Payment method")}
              <select className={fieldClass} name="method">
                <option value="CASH">{t("Cash")}</option>
                <option>UPI</option>
              </select>
            </label>
          )}
          <label>
            {t(waste ? "Discarded servings" : "Amount (₹)")}
            <input
              key={kind}
              name="amount"
              required
              type="number"
              min={waste ? 1 : 0.01}
              step={waste ? 1 : 0.01}
              className={fieldClass}
            />
          </label>
          <label>
            {t("Correction reason")}
            <input name="reason" className={fieldClass} required maxLength={500} />
          </label>
          <button className={primaryButton} disabled={busy}>
            {t("Save")}
          </button>
        </form>
      )}
      {issue && (
        <p role="alert" className="text-red-700">
          {issue}
        </p>
      )}
      {data.adjustments.map((a) => (
        <div className="mt-3 flex flex-wrap justify-between gap-2 border-t py-2 text-sm" key={a.id}>
          <span>
            {a.day} · #{a.dayEntryId} · {t(kinds[a.kind])} · {formatPaise(a.amountPaise)} ·{" "}
            {a.reason}
          </span>
          <button
            className={secondaryButton}
            disabled={busy || !!pending}
            onClick={() => {
              const reason = window.prompt(t("Correction reason"))?.trim();
              if (reason) send("financial-adjustments/" + a.id + "/reverse", { reason });
            }}
          >
            {t("Reverse entry")}
          </button>
        </div>
      ))}
    </details>
  );
}
