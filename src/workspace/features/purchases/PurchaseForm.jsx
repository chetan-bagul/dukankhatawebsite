// Collect supplier details, purchase lines and payment information.

import { useState, useMemo } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import ItemChooser from "./ItemChooser";
import StockEditor from "../inventory/StockEditor";
import { inventoryApi } from "../inventory/inventoryService";
import { Link } from "react-router-dom";
import { useLocale } from "../../i18n/locale";
import { fieldClass, primaryButton, secondaryButton } from "../../components/formStyles";
import {
  normalizedQuantity,
  blankPurchaseLine,
  catalogOptions,
  compatibleUnits,
  packagesFor,
  selectPurchaseItem,
  costPerUnit,
  purchaseTotals,
  paymentLabels,
} from "./purchaseModel";

const unitLabels = {
  ML: "ml",
  GRAM: "g",
  PIECE: "pcs",
  LITRE: "Litre",
  KG: "kg",
  PACKAGE: "Package",
};
function Field({ label, children }) {
  return (
    <label className="block min-w-0 text-sm font-medium text-slate-700">
      {label}
      <div className="mt-1">{children}</div>
    </label>
  );
}
export default function PurchaseForm({
  catalog,
  form,
  setForm,
  submit,
  busy,
  pending,
  error,
  close,
  retry,
  catalogLoading,
  catalogError,
  reloadCatalog,
  business,
}) {
  const { t, formatPaise, formatNumber } = useLocale();
  const [next, setNext] = useState(() => Math.max(...form.lines.map((l) => l.id), 1) + 1);
  const [trackItem, setTrackItem] = useState(null);
  const api = useMemo(() => inventoryApi(business.id), [business.id]);
  const options = catalogOptions(catalog);
  const untrackedKeys = form.lines
    .filter((l) => options.find((o) => o.itemKey === l.itemKey)?.tracked === false)
    .map((l) => l.itemKey)
    .sort()
    .join("|");
  const approved = !untrackedKeys || form.expenseOnlyConfirmed === untrackedKeys;
  const totals = purchaseTotals(form);
  const money = (v) => (v === null ? "—" : formatPaise(v));
  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const patch = (id, patch) =>
    setForm((f) => ({ ...f, lines: f.lines.map((l) => (l.id === id ? { ...l, ...patch } : l)) }));
  const remove = (id) => setForm((f) => ({ ...f, lines: f.lines.filter((l) => l.id !== id) }));
  return (
    <>
      <form onSubmit={submit} className="space-y-4 p-4 sm:p-6 text-sm">
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {pending && (
          <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
            <p>
              {t(
                "A previous purchase save has an unknown result. Retry the same purchase before adding another.",
              )}
            </p>
            <button type="button" className={primaryButton} disabled={busy || pending.invalid} onClick={retry}>
              {t("Retry pending save")}
            </button>
          </div>
        )}
        {catalogError && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm">
            {t("Could not load purchase items.")}{" "}
            <button type="button" className="underline" onClick={reloadCatalog}>
              {t("Retry")}
            </button>
          </p>
        )}
        {catalogLoading && (
          <p role="status" className="text-sm text-slate-500">
            {t("Loading…")}
          </p>
        )}
        <fieldset disabled={busy || !!pending || !catalog} className="min-w-0 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t("Purchase date")}>
              <input
                className={fieldClass}
                required
                type="date"
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
              />
            </Field>
            <Field label={t("Supplier (optional)")}>
              <input
                maxLength={150}
                className={fieldClass}
                value={form.supplierName}
                onChange={(e) => update("supplierName", e.target.value)}
                placeholder={t("Supplier")}
              />
            </Field>
          </div>
          <section className="space-y-2">
            <h3 className="font-semibold">{t("Purchase items")}</h3>
            {!options.length && catalog && (
              <p className="rounded-lg bg-slate-50 p-3 text-sm">
                {t("No items available.")}{" "}
                <Link className="text-brand-700 underline" to="/items">
                  {t("Manage Items")}
                </Link>
              </p>
            )}
            {form.lines.map((line, index) => {
              const item = options.find((x) => x.itemKey === line.itemKey),
                units = compatibleUnits(catalog, item),
                packs = packagesFor(catalog, item);
              return (
                <div key={line.id} className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,1.7fr)_minmax(0,.7fr)_minmax(0,.8fr)_minmax(0,1fr)_2rem]">
                    <div className="min-w-0">
                      <ItemChooser
                        options={options}
                        value={line.itemKey}
                        change={(selected) => {
                          patch(line.id, selectPurchaseItem(line, selected));
                          update("expenseOnlyConfirmed", "");
                        }}
                        disabled={busy || !!pending}
                        t={t}
                        index={index}
                      />
                      {item && (
                        <p
                          className={
                            "mt-1 text-xs " + (item.tracked ? "text-emerald-700" : "text-amber-700")
                          }
                        >
                          {t(item.tracked ? "Stock tracking enabled" : "Untracked — expense only")}
                        </p>
                      )}
                      {item && !item.tracked && (
                        <button
                          type="button"
                          className="mt-1 text-sm font-medium text-brand-700 underline"
                          onClick={() => setTrackItem(item)}
                        >
                          {t("Enable stock tracking")}
                        </button>
                      )}
                    </div>
                    <Field label={t("Quantity")}>
                      <input
                        aria-label={t("Quantity") + " " + (index + 1)}
                        type="number"
                        min={line.unit === "PIECE" ? "1" : ".001"}
                        step={line.unit === "PIECE" ? "1" : ".001"}
                        inputMode="decimal"
                        required
                        className={fieldClass}
                        value={line.quantity}
                        onChange={(e) => patch(line.id, { quantity: e.target.value })}
                        placeholder="0"
                      />
                    </Field>
                    <Field label={t("Unit")}>
                      <select
                        aria-label={t("Unit") + " " + (index + 1)}
                        className={fieldClass}
                        required
                        value={line.unit}
                        onChange={(e) => patch(line.id, { unit: e.target.value, packageId: "" })}
                      >
                        <option value="">{t("Select unit")}</option>
                        {units.map((u) => (
                          <option key={u} value={u}>
                            {t(unitLabels[u] || u)}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label={t("Total cost (₹)")}>
                      <input
                        aria-label={t("Total cost (₹)") + " " + (index + 1)}
                        type="number"
                        min=".01"
                        step=".01"
                        inputMode="decimal"
                        required
                        className={fieldClass}
                        value={line.total}
                        onChange={(e) => patch(line.id, { total: e.target.value })}
                        placeholder="0.00"
                      />
                    </Field>
                    <button
                      type="button"
                      disabled={form.lines.length === 1}
                      onClick={() => remove(line.id)}
                      className="mt-2 rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-40 sm:mt-6"
                      aria-label={t("Remove") + " " + (index + 1)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                  {line.unit === "PACKAGE" && (
                    <div className="mt-2 max-w-sm">
                      <Field label={t("Package")}>
                        <select
                          className={fieldClass}
                          required
                          value={line.packageId}
                          onChange={(e) => patch(line.id, { packageId: e.target.value })}
                        >
                          <option value="">{t("Select package")}</option>
                          {packs.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.packageName} · {p.quantityPerPackage}{" "}
                              {t(unitLabels[item?.baseUnit])}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </div>
                  )}
                  {item && line.unit === "PACKAGE" && line.packageId && line.quantity && (
                    <p className="mt-2 text-sm font-semibold text-brand-700">
                      {(() => {
                        try {
                          return (
                            t("Total quantity") +
                            " · " +
                            formatNumber(Number(normalizedQuantity(line, item, catalog)) / 1000) +
                            " " +
                            t(unitLabels[item.baseUnit])
                          );
                        } catch {
                          return t("Enter a valid purchase quantity.");
                        }
                      })()}
                    </p>
                  )}
                  <p className="mt-2 text-right text-sm text-slate-500">
                    {t("Cost per entered unit")}:{" "}
                    <strong className="text-brand-700">{money(costPerUnit(line))}</strong>
                  </p>
                </div>
              );
            })}
            <button
              type="button"
              disabled={form.lines.length >= 100}
              onClick={() => {
                setForm((f) => ({ ...f, lines: [...f.lines, blankPurchaseLine(next)] }));
                setNext((n) => n + 1);
              }}
              className={secondaryButton}
            >
              <Plus size={16} />
              {t("Add another item")}
            </button>
          </section>
          <section className="space-y-3 rounded-xl border border-slate-200 p-3">
            <h3 className="font-semibold">{t("Payment status")}</h3>
            <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2">
              {[
                ["PAID", "Fully paid"],
                ["PARTIAL", "Partial"],
                ["UNPAID", "Unpaid"],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className={
                    "flex cursor-pointer flex-wrap items-center gap-2 rounded-lg border p-2 text-sm " +
                    (form.paymentStatus === key
                      ? "border-brand-500 bg-brand-50 text-brand-700"
                      : "border-slate-200")
                  }
                >
                  <input
                    type="radio"
                    name="paymentStatus"
                    value={key}
                    checked={form.paymentStatus === key}
                    onChange={() => update("paymentStatus", key)}
                  />
                  {t(label)}
                </label>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {form.paymentStatus === "PARTIAL" && (
                <Field label={t("Amount paid (₹)")}>
                  <input
                    value={form.payment}
                    onChange={(e) => update("payment", e.target.value)}
                    className={fieldClass}
                    type="number"
                    inputMode="decimal"
                    min=".01"
                    step=".01"
                    required
                  />
                </Field>
              )}
              {form.paymentStatus !== "UNPAID" && (
                <Field label={t("Payment method")}>
                  <select
                    className={fieldClass}
                    value={form.method}
                    onChange={(e) => update("method", e.target.value)}
                  >
                    {Object.entries(paymentLabels).map(([k, v]) => (
                      <option key={k} value={k}>
                        {t(v)}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
            </div>
          </section>
          <details className="rounded-lg border border-slate-200 p-3">
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
              {t("Invoice number and notes (optional)")}
              <ChevronDown size={16} />
            </summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label={t("Invoice number")}>
                <input
                  className={fieldClass}
                  maxLength={100}
                  value={form.invoiceNumber}
                  onChange={(e) => update("invoiceNumber", e.target.value)}
                />
              </Field>
              <Field label={t("Notes")}>
                <textarea
                  className={fieldClass}
                  maxLength={1000}
                  rows={2}
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                />
              </Field>
            </div>
          </details>
          {untrackedKeys && (
            <div className="space-y-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              <p>
                {t(
                  "Untracked items create an expense but no stock movement. Enable tracking in Inventory before recording stock purchases.",
                )}
              </p>
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={approved}
                  onChange={(e) =>
                    update("expenseOnlyConfirmed", e.target.checked ? untrackedKeys : "")
                  }
                />
                {t("I confirm expense-only purchase for untracked items.")}
              </label>
            </div>
          )}
          <div className="rounded-xl bg-slate-50 p-4 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium">{t("Total purchase value")}</span>
              <strong className="break-all text-xl text-brand-700" data-testid="purchase-total">
                {money(totals.total)}
              </strong>
            </div>
            <div className="flex justify-between text-sm">
              <span>{t("Paid")}</span>
              <strong data-testid="purchase-paid">{money(totals.paid)}</strong>
            </div>
            <div className="flex justify-between text-sm">
              <span>{t("Outstanding balance")}</span>
              <strong className="text-amber-700" data-testid="purchase-outstanding">
                {money(totals.outstanding)}
              </strong>
            </div>
          </div>
          <div className="sticky bottom-0 grid grid-cols-2 gap-2 border-t border-slate-200 bg-white py-3 sm:flex sm:justify-end">
            <button type="button" className={secondaryButton} onClick={close}>
              {t("Cancel")}
            </button>
            <button
              type="submit"
              disabled={
                busy ||
                !!pending ||
                !options.length ||
                totals.total === null ||
                totals.total <= 0 ||
                !approved
              }
              className={primaryButton}
            >
              {t(busy ? "Saving…" : "Save Purchase")}
            </button>
          </div>
        </fieldset>
      </form>
      {trackItem && (
        <StockEditor
          key={trackItem.id}
          business={business}
          api={api}
          ingredient={trackItem}
          close={() => setTrackItem(null)}
          saved={() => {
            setTrackItem(null);
            update("expenseOnlyConfirmed", "");
            reloadCatalog();
          }}
        />
      )}
    </>
  );
}
