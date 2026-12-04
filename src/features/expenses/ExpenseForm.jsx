import LocalizedForm from "../../components/LocalizedForm";
import { useLocale } from "../../i18n/locale";
import { useState } from "react";
import { X } from "lucide-react";
import { fieldClass, primaryButton, secondaryButton } from "../../components/formStyles";
import { expenseCategories, expenseForm, expenseMethods, saveExpense } from "./expenseRecords";

export default function ExpenseForm({ expense, commit, onCancel, onSaved }) {
  const { t, translateError } = useLocale();
  const [form, setForm] = useState(() => expenseForm(expense));
  const [error, setError] = useState("");

  function change(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setError("");
  }

  function submit(event) {
    event.preventDefault();
    try {
      commit((records) => saveExpense(records, expense.id, form));
      onSaved();
    } catch (failure) {
      setError(failure.message || "Unable to save expenses.");
    }
  }

  return (
    <section className="mb-5 rounded-xl border border-slate-200 bg-white p-5">
      <header className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-semibold">{expense.id === undefined ? t("Add New Expense") : t("Edit Expense")}</h2>
        <button type="button" aria-label={t("Close form")} onClick={onCancel} className="grid size-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand-600">
          <X size={19} aria-hidden="true" />
        </button>
      </header>
      <LocalizedForm onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Expense Name")}
            <input required className={fieldClass} value={form.name} onChange={(event) => change("name", event.target.value)} />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Date")}
            <input required type="date" className={fieldClass} value={form.date} onChange={(event) => change("date", event.target.value)} />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Category")}
            <select className={fieldClass} value={form.category} onChange={(event) => change("category", event.target.value)}>
              {expenseCategories.map((category) => <option key={category} value={category}>{t(category)}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Amount (₹)")}
            <input required type="number" min="0.01" step="0.01" className={fieldClass} value={form.amount} onChange={(event) => change("amount", event.target.value)} />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Payment Method")}
            <select className={fieldClass} value={form.method} onChange={(event) => change("method", event.target.value)}>
              {expenseMethods.map((method) => <option key={method} value={method}>{t(method)}</option>)}
            </select>
          </label>
        </div>
        <label className="grid gap-1.5 text-sm font-medium">
          {t("Notes")}
          <textarea rows={3} className={fieldClass} value={form.notes} onChange={(event) => change("notes", event.target.value)} />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{translateError(error)}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onCancel} className={secondaryButton}>{t("Cancel")}</button>
          <button type="submit" className={primaryButton}>{t("Save Expense")}</button>
        </div>
      </LocalizedForm>
    </section>
  );
}
