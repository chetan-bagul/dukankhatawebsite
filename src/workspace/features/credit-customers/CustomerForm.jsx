// Collect customer details or a ledger transaction according to the selected mode.

import { useSession } from "../../context/sessionContext";
import { pendingOperationKey, reservePending, shouldClearRejected, requireSavedRecord } from "../../lib/transactionSafety";
import PendingReview from "../../components/PendingReview";
import LocalizedForm from "../../components/LocalizedForm";
import { useLocale } from "../../i18n/locale";
import { useState, useRef } from "react";
import { fieldClass, primaryButton, secondaryButton } from "../../components/formStyles";

import CreditItems from "./CreditItems";
import { creditItemLines, customerBalance, customerForm } from "./creditRecords";
import { creditPayload } from "./creditApiModel";
import { today } from "../../lib/reportDates";

export default function CustomerForm({
  initialDate,
  mode,
  customer,
  items,
  save,
  businessId,
  onCancel,
  onSaved,
}) {
  const { formatPaise, t, translateError } = useLocale();
  const [form, setForm] = useState(() => ({
    ...customerForm(customer),
    date: initialDate || today(),
    customerNotes: customer?.notes || "",
    opening: "",
  }));
  const [error, setError] = useState("");
  const { profile } = useSession();
  const key = pendingOperationKey(profile.id, businessId, `customer.${customer?.id || "new"}.${mode}`);
  const [pending, setPending] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(key) || "null");
    } catch {
      return null;
    }
  });
  const legacyKey = `dukankhata.customer.pending.${businessId}.${customer?.id || "new"}.${mode}`;
  const [legacyPending, setLegacyPending] = useState(() => {
    try { return !!sessionStorage.getItem(legacyKey); } catch { return true; }
  });
  const [busy, setBusy] = useState(false);
  const flight = useRef(false);
  const editingDetails = mode === "add" || mode === "edit";
  const lines = mode === "credit" ? creditItemLines(items, form.quantities) : [];

  function change(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setError("");
  }

  function changeQuantity(id, value) {
    setForm((current) => ({ ...current, quantities: { ...current.quantities, [id]: value } }));
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    if (flight.current || legacyPending || (pending && mode === "edit")) return;
    flight.current = true;
    setBusy(true);
    setError("");
    let replaying = true;
    try {
      const payload = pending || creditPayload(mode, form, lines, crypto.randomUUID());
      replaying = reservePending(sessionStorage, key, payload);
      setPending(payload);
      const result = await save(mode, customer?.id, payload);
      requireSavedRecord(result);
      sessionStorage.removeItem(key);
      setPending(null);
      onSaved(
        editingDetails ? "Customer saved successfully." : "Transaction saved successfully.",
        result,
      );
    } catch (failure) {
      const status = failure.response?.status;
      if (shouldClearRejected(status, replaying)) {
        sessionStorage.removeItem(key);
        setPending(null);
      }
      setError(failure.response?.data?.message || failure.message || "Unable to save records.");
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }

  return (
    <LocalizedForm
      onSubmit={submit}
      className="max-md:[&_:is(input,select,textarea)]:text-base max-md:[&_:is(input,select,textarea)]:min-h-11 space-y-4"
    >
      {(pending || legacyPending) && (
        <div role="status" className="rounded-lg bg-amber-50 p-3 text-sm">
          <p>{t("A previous save has an unknown result.")} {!legacyPending && mode !== "edit" && t("Retry the exact same request safely.")}</p>
          {legacyPending && <p>{t("An older unscoped draft exists. Check the original account records first.")}</p>}
          <PendingReview disabled={busy} onConfirmed={() => {
            try {
              if (legacyPending) { sessionStorage.removeItem(legacyKey); setLegacyPending(false); }
              else { sessionStorage.removeItem(key); setPending(null); onCancel(); }
            } catch (e) { setError(e.message); }
          }} />
        </div>
      )}
      <fieldset disabled={busy || !!pending || legacyPending} className="space-y-4">
        {editingDetails ? (
          <>
            {mode === "add" && (
              <label className="grid gap-1.5 text-sm">
                {t("Opening balance")} (₹)
                <input
                  className={fieldClass}
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.opening}
                  onChange={(e) => change("opening", e.target.value)}
                />
              </label>
            )}
            <label className="grid gap-1.5 text-sm">
              {t("Notes")}
              <input
                maxLength={500}
                className={fieldClass}
                value={form.customerNotes}
                onChange={(e) => change("customerNotes", e.target.value)}
              />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              {t("Customer Name")}
              <input
                required
                className={fieldClass}
                value={form.name}
                onChange={(event) => change("name", event.target.value)}
              />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              {t("Mobile Number")}
              <input
                required
                type="tel"
                pattern="[0-9]{10}"
                className={fieldClass}
                value={form.phone}
                onChange={(event) => change("phone", event.target.value)}
              />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              {t("Address")}
              <textarea
                className={fieldClass}
                value={form.address}
                onChange={(event) => change("address", event.target.value)}
              />
            </label>
          </>
        ) : (
          <>
            <p className="text-sm text-slate-600">
              {t("{name} · Outstanding {amount}", {
                name: customer.name,
                amount: formatPaise(customerBalance(customer)),
              })}
            </p>
            <label className="grid gap-1.5 text-sm font-medium">
              {t("Date")}
              <input
                required
                type="date"
                max={today()}
                className={fieldClass}
                value={form.date}
                onChange={(event) => change("date", event.target.value)}
              />
            </label>
            {mode === "credit" ? (
              <CreditItems
                lines={lines}
                quantities={form.quantities}
                onChange={changeQuantity}
                cashAdvance={form.cashAdvance}
                onCashChange={(value) => change("cashAdvance", value)}
              />
            ) : (
              <>
                <label className="grid gap-1.5 text-sm font-medium">
                  {t("Amount (₹)")}
                  <input
                    required
                    type="number"
                    min="0.01"
                    max={customerBalance(customer) / 100}
                    step="0.01"
                    className={fieldClass}
                    value={form.amount}
                    onChange={(event) => change("amount", event.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className={`${secondaryButton} md:hidden! max-md:flex max-md:w-full`}
                  onClick={() => change("amount", String(customerBalance(customer) / 100))}
                >
                  {t("Outstanding Balance")} · {formatPaise(customerBalance(customer))}
                </button>
                <label className="grid gap-1.5 text-sm font-medium">
                  {t("Payment Method")}
                  <select
                    className={fieldClass}
                    value={form.method}
                    onChange={(event) => change("method", event.target.value)}
                  >
                    <option value="Cash">{t("Cash")}</option>
                    <option value="UPI">{t("UPI")}</option>
                    <option value="Bank Transfer">{t("Bank Transfer")}</option>
                  </select>
                </label>
              </>
            )}
            <label className="grid gap-1.5 text-sm font-medium">
              {t("Notes")}
              <textarea
                className={fieldClass}
                value={form.notes}
                onChange={(event) => change("notes", event.target.value)}
              />
            </label>
          </>
        )}
      </fieldset>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {translateError(error)}
        </p>
      )}
      <div className="max-md:sticky max-md:-bottom-4 max-md:bg-white max-md:pt-3 max-md:pb-[max(12px,env(safe-area-inset-bottom))] max-md:z-1 max-md:[&_button]:flex-1 max-md:[&_button]:min-h-11 flex justify-end gap-2">
        <button type="button" className={secondaryButton} disabled={busy} onClick={onCancel}>
          {t("Cancel")}
        </button>
        <button type="submit" className={primaryButton} disabled={busy || legacyPending || (!!pending && mode === "edit")}>
          {t(pending ? "Retry pending save" : "Save")}
        </button>
      </div>
    </LocalizedForm>
  );
}
