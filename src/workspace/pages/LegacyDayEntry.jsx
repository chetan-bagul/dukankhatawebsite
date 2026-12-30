// Keep the older browser-based entry workflow available for previously stored records.

import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Save, RotateCcw } from "lucide-react";

import { useWorkspace } from "../context/workspaceContext";
import { useLocale } from "../i18n/locale";
import {
  dayEntryForm,
  entryQuantities,
  calculateDayEntry,
  buildDayEntry,
  saveDayEntry,
} from "../features/day-entry/dayEntry";

// Common input styling
const field =
  "w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-brand-500";

// ==================== MAIN COMPONENT ====================

export default function DayEntry() {
  const { dayEntries, items } = useWorkspace();
  const [params] = useSearchParams();
  const editId = params.get("edit");
  const original = editId
    ? dayEntries.records.find((record) => String(record.id) === editId)
    : null;
  return (
    <DayEntryForm
      key={editId ?? "new"}
      catalog={items}
      dayEntries={dayEntries}
      original={original}
      editId={editId}
    />
  );
}

function DayEntryForm({ catalog, dayEntries, original, editId }) {
  const { t, formatRupees: money, translateError } = useLocale();
  const navigate = useNavigate();
  const [savedEntry] = useState(original);
  const [qty, setQty] = useState(() => entryQuantities(savedEntry));
  const [form, setForm] = useState(() => dayEntryForm(savedEntry));
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const items = catalog.records;
  const totals = calculateDayEntry(form, qty, items, savedEntry);
  const { lines, expected, actual, collection, credit, expenses, difference, net } = totals;
  function update(key, value) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setMessage("");
    setError("");
  }
  function reset() {
    setForm(dayEntryForm(savedEntry));
    setQty(entryQuantities(savedEntry));
    setError("");
    setMessage("");
  }
  function save(event) {
    event.preventDefault();
    if (catalog.isLoading || catalog.error || (editId && !savedEntry)) return;
    try {
      const entry = buildDayEntry(form, totals, savedEntry);
      dayEntries.commit((records) => saveDayEntry(records, entry, savedEntry));
      if (savedEntry) {
        navigate("/dashboard");
        return;
      }
      reset();
      setMessage("Day entry saved successfully.");
    } catch (failure) {
      setError(failure.message || "Unable to save entry.");
    }
  }
  if (catalog.isLoading)
    return (
      <main className="p-6" role="status">
        {t("Loading page…")}
      </main>
    );
  if (catalog.error)
    return (
      <main className="p-6" role="alert">
        {t("Unable to load records.")}
      </main>
    );
  if (editId && !savedEntry)
    return (
      <main className="p-6" role="alert">
        {t("Entry not found.")}{" "}
        <Link to="/dashboard" className="text-brand-700 underline">
          {t("Dashboard")}
        </Link>
      </main>
    );

  // ==================== PAGE UI ====================

  return (
    <main className="min-h-screen bg-slate-50 p-4 lg:p-6 text-slate-800">
      {/* ==================== HEADER ==================== */}

      <header className="mb-6 flex flex-wrap justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{t("Add Day Entry")}</h1>

          <p className="text-sm text-slate-500">
            {t("Enter sold quantities and reconcile actual collections.")}
          </p>
        </div>

        <Link
          to="/items"
          className="rounded-lg border border-slate-200 bg-white px-4 py-4 font-medium text-brand-600 "
        >
          {t("Manage Items")}
        </Link>
      </header>

      {/* ==================== SUMMARY CARDS ==================== */}

      <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          ["Expected Sales", expected],
          ["Actual Sales", actual],
          ["Difference", difference],
          ["Net Collection", net],
          ["Credit Sales", credit],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">{t(label)}</p>

            <h2
              className={`mt-2 text-xl font-semibold ${
                value < 0 ? "text-red-600" : "text-slate-900"
              }`}
            >
              {money(value / 100)}
            </h2>
          </div>
        ))}
      </div>

      {/* ==================== DAY ENTRY FORM ==================== */}

      <form onSubmit={save} className="space-y-5">
        {/* ==================== ITEM SALES SECTION ==================== */}

        <section className="rounded-lg border border-slate-200 bg-white p-5">
          {/* Entry Date */}

          <label className="block max-w-xs text-sm font-medium">
            {t("Entry Date")}

            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => update("date", e.target.value)}
              className={field}
            />
          </label>

          <h2 className="my-5 font-semibold">{t("Item-wise Sales Entry")}</h2>

          {/* ==================== ITEMS TABLE ==================== */}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              {/* Table Header */}

              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  {["Item Name", "Unit Price", "Sold Qty", "Amount"].map((heading) => (
                    <th key={heading} className="p-3">
                      {t(heading)}
                    </th>
                  ))}
                </tr>
              </thead>

              {/* Table Body */}

              <tbody>
                {lines.map((i) => (
                  <tr key={i.id} className="border-t border-slate-100">
                    {/* Item Name */}

                    <td className="p-3">{i.name}</td>

                    {/* Unit Price */}

                    <td className="p-3">{money(i.price)}</td>

                    {/* Selling Quantity */}

                    <td className="p-3">
                      <input
                        aria-label={t("{name} sold quantity", { name: i.name })}
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        className={field + " max-w-28"}
                        value={qty[i.id] ?? ""}
                        onChange={(e) => {
                          setQty((q) => ({
                            ...q,
                            [i.id]: e.target.value,
                          }));

                          setMessage("");
                          setError("");
                        }}
                      />
                    </td>

                    {/* Automatically Calculated Amount */}

                    <td className="p-3 font-medium">{money(i.amount)}</td>
                  </tr>
                ))}
              </tbody>

              {/* Table Footer - Total Sales */}

              <tfoot className="bg-brand-50 font-semibold">
                <tr>
                  <td colSpan={2} className="p-3">
                    {t("Total Expected Sales")}
                  </td>

                  <td className="p-3">{lines.reduce((s, i) => s + i.quantity, 0)}</td>

                  <td className="p-3 text-brand-700">{money(expected / 100)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Empty Items Message */}

          {!lines.length && (
            <p className="mt-4 text-sm text-slate-500">
              {t("No items available.")}{" "}
              <Link className="text-brand-600 underline" to="/items">
                {t("Add items")}
              </Link>
            </p>
          )}
        </section>

        {/* ==================== ACTUAL COLLECTION SECTION ==================== */}

        <section className="grid gap-5 xl:grid-cols-3">
          {/* Left Side - Actual Collection Form */}

          <div className="rounded-lg border border-slate-200 bg-white p-5 xl:col-span-2">
            <h2 className="mb-4 font-semibold">{t("Actual Collection Details")}</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["cash", "Cash Received"],
                ["upi", "UPI Received"],
                ["credit", "Credit Sales"],
                ["expenses", "Expenses"],
              ].map(([key, label]) => (
                <label key={key} className="text-sm font-medium">
                  {t(label)} (₹)
                  <input
                    className={field}
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={form[key]}
                    onChange={(e) => update(key, e.target.value)}
                  />
                </label>
              ))}
            </div>

            {/* Additional Notes */}

            <label className="mt-4 block text-sm">
              {t("Notes")}

              <textarea
                className={field}
                rows={3}
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
              />
            </label>
          </div>

          {/* ==================== RECONCILIATION SUMMARY ==================== */}

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="mb-4 font-semibold">{t("Reconciliation Summary")}</h2>

            <p className="text-sm text-slate-500">
              {t("Actual sales include cash, UPI, credit sales, and expenses.")}
            </p>

            {[
              ["Expected Sales", expected],
              ["Actual Recorded Sales", actual],
              ["Cash + UPI", collection],
              ["Credit Sales", credit],
              ["Expenses", expenses],
              ["Net Collection", net],
            ].map(([label, v]) => (
              <div
                key={label}
                className="flex justify-between gap-2 border-b border-slate-100 py-3 text-sm"
              >
                <span className="text-slate-500">{t(label)}</span>

                <strong>{money(v / 100)}</strong>
              </div>
            ))}

            {/* Shortage / Excess / Matched Status */}

            <div
              className={`mt-4 rounded-lg p-4 ${
                difference < 0
                  ? "bg-red-50 text-red-700"
                  : difference > 0
                    ? "bg-amber-50 text-amber-700"
                    : "bg-emerald-50 text-emerald-700"
              }`}
            >
              <p className="text-sm">
                {t(difference < 0 ? "Shortage" : difference > 0 ? "Excess" : "Matched")}
              </p>

              <strong className="text-xl">{money(Math.abs(difference) / 100)}</strong>
            </div>
          </div>
        </section>

        {/* ==================== ERROR MESSAGE ==================== */}

        {error && (
          <p role="alert" className="text-red-600">
            {translateError(error)}
          </p>
        )}

        {/* ==================== SUCCESS MESSAGE ==================== */}

        {message && (
          <p role="status" className="text-emerald-600">
            {t(message)}
          </p>
        )}

        {/* ==================== FORM BUTTONS ==================== */}

        <div className="flex justify-end gap-3">
          {/* Reset Button */}

          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2"
          >
            <RotateCcw size={16} />

            {t("Reset")}
          </button>

          {/* Save Button */}

          <button
            disabled={!lines.length}
            className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-white disabled:opacity-50"
          >
            <Save size={16} />

            {t("Save Day Entry")}
          </button>
        </div>
      </form>
    </main>
  );
}
