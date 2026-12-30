// Collect expense and payment values before handing the validated entry to the caller.

import { useLocale } from "../../i18n/locale";
import { Modal } from "../inventory/Controls";
import { fieldClass, secondaryButton } from "../../components/formStyles";
import { expenseAmounts } from "./simpleExpenseModel";
import { paymentLabels } from "../purchases/purchaseModel";
import { Link } from "react-router-dom";
function Field({ label, children }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <span className="block mt-1">{children}</span>
    </label>
  );
}
export default function SimpleExpenseForm({
  form,
  update,
  editing,
  categories,
  busy,
  loading,
  error,
  close,
  save,
}) {
  const { t, formatPaise } = useLocale(),
    { total, paid, due } = expenseAmounts(form);
  const available = categories.filter((c) => c.active && c.categoryType !== "INVENTORY_PURCHASE");
  const money = (value) => (value == null ? "—" : formatPaise(value));
  return (
    <Modal title={t(editing ? "Edit expense" : "Add Expense")} close={close} busy={busy}>
      <form onSubmit={save} className="space-y-4">
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700 text-sm">
            {error}
          </p>
        )}
        {loading && <p role="status">{t("Loading…")}</p>}
        <fieldset disabled={busy || loading} className="space-y-4">
          <Field label={t("Amount (₹)")}>
            <input
              autoFocus
              required
              min=".01"
              step=".01"
              type="number"
              inputMode="decimal"
              placeholder="0.00"
              className={
                fieldClass +
                " !text-2xl font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              }
              value={form.amount}
              onChange={(e) => update("amount", e.target.value)}
            />
          </Field>
          <Field label={t("Expense name")}>
            <input
              required
              maxLength={150}
              placeholder={t("e.g. Electricity bill")}
              className={fieldClass}
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t("Category")}>
              <select
                aria-label={t("Category")}
                required
                className={fieldClass}
                value={form.categoryId}
                onChange={(e) => update("categoryId", e.target.value)}
              >
                <option value="">{t("Select category")}</option>
                {available.map((c) => (
                  <option key={c.id} value={c.id}>
                    {t(c.name)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t("Date")}>
              <input
                required
                type="date"
                className={fieldClass}
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
              />
            </Field>
          </div>
          {!editing && (
            <div className="space-y-3">
              <p className="text-sm font-medium">{t("Payment status")}</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  ["PAID", "Fully paid"],
                  ["PARTIAL", "Partial"],
                  ["UNPAID", "Unpaid"],
                ].map(([id, label]) => (
                  <label
                    key={id}
                    className={
                      "flex flex-wrap items-center gap-1 rounded-lg border p-2 text-sm cursor-pointer " +
                      (form.paymentStatus === id
                        ? "bg-brand-50 border-brand-500 text-brand-700"
                        : "border-slate-200")
                    }
                  >
                    <input
                      type="radio"
                      name="expensePaymentStatus"
                      checked={form.paymentStatus === id}
                      onChange={() => update("paymentStatus", id)}
                    />
                    {t(label)}
                  </label>
                ))}
              </div>
              {form.paymentStatus === "PARTIAL" && (
                <Field label={t("Amount paid (₹)")}>
                  <input
                    required
                    min=".01"
                    step=".01"
                    type="number"
                    inputMode="decimal"
                    className={fieldClass}
                    value={form.payment}
                    onChange={(e) => update("payment", e.target.value)}
                  />
                </Field>
              )}
              {form.paymentStatus !== "UNPAID" && (
                <Field label={t("Payment method")}>
                  <select
                    aria-label={t("Payment method")}
                    className={fieldClass}
                    value={form.method}
                    onChange={(e) => update("method", e.target.value)}
                  >
                    {Object.entries(paymentLabels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {t(label)}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
              {form.paymentStatus !== "PAID" && (
                <div className="flex justify-between rounded-lg bg-slate-50 p-3 text-sm">
                  <span>{t("Outstanding balance")}</span>
                  <strong className="text-amber-700">{money(due)}</strong>
                </div>
              )}
            </div>
          )}
          <details className="rounded-lg border border-slate-200 p-3">
            <summary className="cursor-pointer text-sm font-medium">
              {t("Notes and due date (optional)")}
            </summary>
            <div className="mt-3 space-y-3">
              <Field label={t("Notes")}>
                <textarea
                  maxLength={1000}
                  rows={2}
                  className={fieldClass}
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                />
              </Field>
              <Field label={t("Due date")}>
                <input
                  type="date"
                  min={form.date}
                  className={fieldClass}
                  value={form.dueDate}
                  onChange={(e) => update("dueDate", e.target.value)}
                />
              </Field>
            </div>
          </details>
          {!editing && (
            <p className="text-xs text-slate-500">
              {t("Buying inventory?")}{" "}
              <Link
                to="/inventory?view=purchases&add=1"
                className="font-medium text-brand-700 underline"
              >
                {t("Add Purchase")}
              </Link>
            </p>
          )}
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-800">{t("Total Expenses")}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-red-700">
              {money(total ?? 0)}
            </p>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" className={secondaryButton + " min-h-11"} onClick={close}>
              {t("Cancel")}
            </button>
            <button
              className="min-h-11 rounded-lg bg-[#E8C468] px-4 py-2 font-semibold text-slate-900 hover:bg-amber-300 disabled:opacity-50"
              disabled={
                !(total > 0) ||
                (!editing &&
                  (paid === null ||
                    due === null ||
                    (form.paymentStatus === "PARTIAL" && (paid === 0 || due === 0))))
              }
            >
              {t(busy ? "Saving…" : editing ? "Save" : "Save Expense")}
            </button>
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}
