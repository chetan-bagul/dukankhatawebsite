import LocalizedForm from "../../components/LocalizedForm";
import { useLocale } from "../../i18n/locale";
import { useState } from "react";
import { fieldClass, primaryButton, secondaryButton } from "../../components/formStyles";

import CreditItems from "./CreditItems";
import { creditItemLines, customerBalance, customerForm, saveCreditTransaction, saveCustomerDetails } from "./creditRecords";

export default function CustomerForm({ mode, customer, items, commit, onCancel, onSaved }) {
  const { formatPaise, t, translateError } = useLocale();
  const [form, setForm] = useState(() => customerForm(customer));
  const [error, setError] = useState("");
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

  function submit(event) {
    event.preventDefault();
    try {
      commit((records) => editingDetails
        ? saveCustomerDetails(records, customer?.id, form)
        : saveCreditTransaction(records, customer.id, mode, form, lines));
      onSaved(editingDetails ? "Customer saved successfully." : "Transaction saved successfully.");
    } catch (failure) {
      setError(failure.message || "Unable to save records.");
    }
  }

  return (
    <LocalizedForm onSubmit={submit} className="space-y-4">
      {editingDetails ? (
        <>
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Customer Name")}
            <input required className={fieldClass} value={form.name} onChange={(event) => change("name", event.target.value)} />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Mobile Number")}
            <input required type="tel" pattern="[0-9]{10}" className={fieldClass} value={form.phone} onChange={(event) => change("phone", event.target.value)} />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Address")}
            <textarea className={fieldClass} value={form.address} onChange={(event) => change("address", event.target.value)} />
          </label>
        </>
      ) : (
        <>
          <p className="text-sm text-slate-600">{t("{name} · Outstanding {amount}", { name: customer.name, amount: formatPaise(customerBalance(customer)) })}</p>
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Date")}
            <input required type="date" className={fieldClass} value={form.date} onChange={(event) => change("date", event.target.value)} />
          </label>
          {mode === "credit" ? <CreditItems lines={lines} quantities={form.quantities} onChange={changeQuantity} /> : (
            <>
              <label className="grid gap-1.5 text-sm font-medium">
                {t("Amount (₹)")}
                <input required type="number" min="0.01" step="0.01" className={fieldClass} value={form.amount} onChange={(event) => change("amount", event.target.value)} />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">
                {t("Payment Method")}
                <select className={fieldClass} value={form.method} onChange={(event) => change("method", event.target.value)}>
                  <option value="Cash">{t("Cash")}</option><option value="UPI">{t("UPI")}</option><option value="Bank Transfer">{t("Bank Transfer")}</option>
                </select>
              </label>
            </>
          )}
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Notes")}
            <textarea className={fieldClass} value={form.notes} onChange={(event) => change("notes", event.target.value)} />
          </label>
        </>
      )}
      {error && <p role="alert" className="text-sm text-red-700">{translateError(error)}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className={secondaryButton} onClick={onCancel}>{t("Cancel")}</button>
        <button type="submit" className={primaryButton} disabled={mode === "credit" && !lines.length}>{t("Save")}</button>
      </div>
    </LocalizedForm>
  );
}
