// Manage ingredient cost inputs separately from stock quantities.

import { useCallback, useRef, useState } from "react";
import { useLocale } from "../../i18n/locale";
import { operation } from "../operations/operationsApi";
import useResource from "../inventory/useResource";
import { inventoryField, inventoryPrimary } from "../inventory/InventoryUI";

export default function IngredientCosting({ businessId, item, disabled, setBusy, onSaved }) {
  const { t } = useLocale();
  const [retry, reload] = useState(0);
  const path = "ingredient-costs/" + item.id;
  const load = useCallback(
    (signal) => {
      void retry;
      return operation(businessId, path, undefined, "get", signal);
    },
    [businessId, path, retry],
  );
  const { data, error, loading } = useResource(load);
  if (loading)
    return (
      <p role="status" className="mb-4">
        {t("Loading…")}
      </p>
    );
  if (error || !data)
    return (
      <div className="mb-4 text-sm text-amber-800">
        {t("Cost unavailable")}
        <button
          type="button"
          className="ml-2 min-h-11 font-semibold underline"
          onClick={() => reload((n) => n + 1)}
        >
          {t("Retry")}
        </button>
      </div>
    );
  return <CostForm {...{ businessId, path, data, disabled, setBusy, onSaved }} />;
}

function CostForm({ businessId, path, data, disabled, setBusy, onSaved }) {
  const { t, formatRupees, translateError } = useLocale();
  const [record, update] = useState(data);
  const [method, choose] = useState(data.method);
  const [price, change] = useState(data.manualUnitCost ?? "");
  const [message, notify] = useState("");
  const [error, fail] = useState("");
  const lock = useRef(false);
  const unit = { ML: "₹ per litre", GRAM: "₹ per kilogram", PIECE: "₹ per piece" }[record.baseUnit];
  const multiplier = record.baseUnit === "PIECE" ? 1 : 1000;
  const valid = method !== "MANUAL" || (Number(price) > 0 && Number(price) <= 9999999999.99);
  function clear() {
    notify("");
    fail("");
  }
  async function save(event) {
    event.preventDefault();
    event.stopPropagation();
    if (disabled || !valid || lock.current) return;
    lock.current = true;
    setBusy(true);
    clear();
    try {
      const result = await operation(
        businessId,
        path,
        {
          method,
          revision: record.costingRevision,
          manualUnitCost: method === "MANUAL" ? Number(price) : null,
        },
        "put",
      );
      update(result);
      onSaved?.(result);
      choose(result.method);
      notify(t("Costing saved"));
    } catch (e) {
      fail(translateError(e.response?.data?.message || e.message || "Request failed"));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <form onSubmit={save} className="mb-4 rounded-xl border border-slate-200 p-3 text-sm">
      <fieldset disabled={disabled || !record.active} className="min-w-0 space-y-2">
        <legend className="mb-2 font-semibold">{t("Ingredient costing")}</legend>
        {[
          ["AVERAGE", "Inventory average cost"],
          ["MANUAL", "Manual unit cost"],
          ["ZERO", "Zero cost (free)"],
          ["UNKNOWN", "Cost not configured"],
        ].map(([key, label]) => (
          <label
            key={key}
            className={
              "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 " +
              (method === key ? "border-brand-600 bg-brand-50 text-brand-800" : "border-slate-200")
            }
          >
            <input
              type="radio"
              name="costing"
              className="accent-brand-600"
              value={key}
              disabled={key === "AVERAGE" && !record.inventoryTrackingEnabled}
              checked={method === key}
              onChange={() => {
                choose(key);
                clear();
              }}
            />
            <span>{t(label)}</span>
          </label>
        ))}
        {!record.inventoryTrackingEnabled && (
          <p className="text-slate-600">{t("Average cost requires tracking.")}</p>
        )}
        {method === "MANUAL" && (
          <label className="block font-medium">
            {t(unit)}
            <input
              required
              className={inventoryField + " mt-1"}
              type="number"
              min="0.01"
              max="9999999999.99"
              step="0.01"
              inputMode="decimal"
              value={price}
              onChange={(e) => {
                change(e.target.value);
                clear();
              }}
            />
          </label>
        )}
        {method === "AVERAGE" && (
          <p>
            {record.averageUnitCost == null
              ? t("Cost unavailable")
              : t(unit) + " · " + formatRupees(Number(record.averageUnitCost) * multiplier)}
          </p>
        )}
        <p className="text-slate-600">{t("Applies to future batches only.")}</p>
        <button type="submit" disabled={!valid} className={inventoryPrimary + " w-full"}>
          {t("Save costing")}
        </button>
      </fieldset>
      {error && (
        <p role="alert" className="mt-2 text-red-700">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="mt-2 text-green-700">
          {message}
        </p>
      )}
    </form>
  );
}

export function InlineCosting({ businessId, id, name, disabled, setBusy, onSaved }) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  if (!id) return null;
  return (
    <div className="min-w-0 text-sm">
      <button
        type="button"
        aria-expanded={open}
        disabled={disabled}
        className="min-h-11 rounded-lg text-left font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:outline-2"
        onClick={() => setOpen(!open)}
      >
        {t(open ? "Close" : "Ingredient costing")} · {name}
      </button>
      {open && (
        <>
          <p className="mb-2 rounded-lg bg-blue-50 p-3 text-blue-950">
            {t(
              "Saving updates this ingredient across recipes immediately. Recorded batches stay unchanged.",
            )}
          </p>
          <IngredientCosting
            businessId={businessId}
            item={{ id }}
            disabled={disabled}
            setBusy={setBusy}
            onSaved={onSaved}
          />
        </>
      )}
    </div>
  );
}
