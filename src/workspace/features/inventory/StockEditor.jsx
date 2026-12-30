// Choose the stock operation and collect its inputs before calling the inventory service.

import { useCallback, useMemo, useRef, useState } from "react";
import { useLocale } from "../../i18n/locale";
import { useSession } from "../../context/sessionContext";
import { pendingOperationKey, definitiveRejection } from "../../lib/transactionSafety";
import PendingReview from "../../components/PendingReview";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CircleAlert,
  PackageOpen,
  SlidersHorizontal,
  Settings2,
} from "lucide-react";
import {
  inventoryPrimary,
  inventorySecondary,
  inventoryDanger,
  inventorySoft,
  ActionButton,
  Metric,
  Feedback,
  LoadingState,
} from "./InventoryUI";
import {
  getActiveIngredients,
  getActiveIngredientPackages,
} from "../ingredients/api/ingredientService";
import { getAllProducts } from "../items/api/productService";
import { units, movements, errorText } from "./inventoryService";
import { Modal, Select, Input } from "./Controls";
import useResource from "./useResource";

export default function StockEditor({
  api,
  business,
  id,
  ingredient: fixedIngredient,
  mode = "manage",
  close,
  saved,
}) {
  const { t } = useLocale();
  const [type, setType] = useState("INGREDIENT");
  const [selected, select] = useState(() => (fixedIngredient ? String(fixedIngredient.id) : ""));
  const [busy, setBusy] = useState(false);
  const options = useResource(
    useMemo(
      () =>
        id || fixedIngredient
          ? null
          : (signal) =>
              type === "INGREDIENT"
                ? getActiveIngredients(business.id, signal)
                : getAllProducts(
                    business.id,
                    { active: true, trackingType: "QUANTITY_BASED" },
                    signal,
                  ).then((rows) =>
                    rows.filter((p) => !p.inventoryPolicy || p.inventoryPolicy === "PRODUCT_STOCK"),
                  ),
      [business.id, type, id, fixedIngredient],
    ),
  );
  const lookup = useResource(
    useMemo(
      () =>
        id
          ? (signal) => api.item(id, signal)
          : selected
            ? (signal) => api.lookup(type, selected, signal)
            : null,
      [api, id, selected, type],
    ),
  );
  const master = fixedIngredient || options.data?.find((x) => String(x.id) === selected);
  const record = lookup.data;
  const trackingMode = mode === "pause-tracking" || mode === "enable-tracking";
  const trackingMismatch =
    trackingMode &&
    !lookup.loading &&
    !lookup.error &&
    record !== undefined &&
    (mode === "pause-tracking"
      ? !record?.inventoryTrackingEnabled
      : Boolean(record?.inventoryTrackingEnabled));
  return (
    <Modal
      inventory
      title={t(
        mode === "pause-tracking"
          ? "Pause tracking"
          : mode === "enable-tracking"
            ? record && !record.inventoryTrackingEnabled
              ? "Resume tracking"
              : "Enable stock tracking"
            : fixedIngredient
              ? record?.inventoryTrackingEnabled
                ? "Manage stock"
                : record
                  ? "Resume tracking"
                  : "Enable stock tracking"
              : id
                ? "Manage stock"
                : mode === "adjust"
                  ? "Stock adjustments"
                  : "Set up stock",
      )}
      subtitle={business.name}
      close={close}
      busy={busy}
    >
      {!id && !fixedIngredient && (
        <fieldset
          disabled={busy}
          className="mb-4 grid gap-3 rounded-xl border border-slate-200 p-3"
        >
          <Select
            label="Item type"
            value={type}
            change={(next) => {
              setType(next);
              select("");
            }}
            options={[
              ["INGREDIENT", t("Ingredient")],
              ["PRODUCT", t("Quantity based")],
            ]}
          />
          <Select
            label="Item"
            value={selected}
            disabled={!options.data?.length}
            change={select}
            options={[
              ["", t("Select an item")],
              ...(options.data || []).map((item) => [item.id, item.name]),
            ]}
          />
          {options.data?.length === 0 && <p className="text-sm">{t("No eligible items found.")}</p>}
          {type === "INGREDIENT" && (
            <p className="text-xs leading-5 text-slate-500">
              {t("Tracking is optional. Leave water untracked by closing this form.")}
            </p>
          )}
        </fieldset>
      )}
      {(options.loading || lookup.loading) && <LoadingState label={t("Loading…")} rows={2} />}
      {(options.error || lookup.error) && <Feedback error>{t("Could not load stock.")}</Feedback>}
      {record && !record.active && <p>{t("Archived")}</p>}
      {mode === "adjust" && master && record === null && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          {t("Set up opening stock before making adjustments.")}
        </p>
      )}
      {trackingMismatch && (
        <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          {t("Tracking status changed. Close and refresh before trying again.")}
        </p>
      )}
      {!trackingMismatch &&
        (record?.active || (mode !== "adjust" && master && record === null)) && (
          <StockForm
            key={id || type + selected}
            {...{ api, record, master, business, type, close, saved, busy, setBusy, mode }}
          />
        )}
    </Modal>
  );
}

function StockForm({ api, record, master, business, type, close, saved, busy, setBusy, mode }) {
  const { t, formatNumber: number, formatRupees: money } = useLocale();
  const ingredient = (record?.itemType ?? type) === "INGREDIENT";
  const ingredientId = ingredient ? (record?.ingredientId ?? master?.id) : null;
  const unit = record?.baseUnit ?? master?.baseUnit ?? "PIECE";
  const label = t(units[unit]);
  const current = record?.currentQuantity ?? 0;
  const paused = record && !record.inventoryTrackingEnabled;
  const [action, setAction] = useState(
    !record ? "open" : paused ? "resume" : mode === "pause-tracking" ? "pause" : "ADJUSTMENT_IN",
  );
  const [showActionForm, setShowActionForm] = useState(
    !record || Boolean(paused) || mode !== "manage",
  );
  const [quantity, setQuantity] = useState(paused ? String(current) : "");
  const [minimum, setMinimum] = useState(String(record?.minimumStockLevel ?? 0));
  const [cost, setCost] = useState("");
  const [pack, setPack] = useState("");
  const [scale, setScale] = useState("1");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const { profile } = useSession();
  const stockKey = pendingOperationKey(profile.id, business.id, "stock-review");
  const [uncertain, setUncertain] = useState(() => {
    try { return !!sessionStorage.getItem(stockKey); } catch { return true; }
  });
  const locked = useRef(false);
  const loadPackages = useCallback(
    (signal) => getActiveIngredientPackages(business.id, ingredientId, signal),
    [business.id, ingredientId],
  );
  const packages = useResource(ingredient ? loadPackages : null);
  const chosen = packages.data?.find((p) => String(p.id) === pack);
  const converted = Number(quantity) * (chosen?.quantityPerPackage ?? Number(scale));
  const opening = action === "open" || action === "resume";
  const movement = Boolean(movements[action]);
  const loss = action === "WASTAGE" || action === "DAMAGE";
  const exceeds = (loss || action === "ADJUSTMENT_OUT") && converted > current + 1e-8;
  const fixedCost = paused && current > 0;
  const amount = fixedCost
    ? Math.round((converted * record.averageUnitCost + 1e-9) * 100) / 100
    : Number(cost);
  const step = unit === "PIECE" || pack ? 1 : 0.001;
  const choices = ["ADJUSTMENT_IN", "ADJUSTMENT_OUT", "WASTAGE", "DAMAGE"].map((k) => [
    k,
    t(movements[k]),
  ]);
  choices.push(["minimum", t("Set minimum")]);
  if (ingredient) choices.push(["pause", t("Pause tracking")]);

  async function submit(event) {
    event.preventDefault();
    if (locked.current || exceeds || uncertain) return;
    if ((movement || paused) && !reason.trim()) return setError(t("Enter a reason."));
    if (opening && !converted && amount)
      return setError(t("Zero opening stock must have zero cost"));
    locked.current = true;
    setBusy(true);
    setError("");
    const count = {
      quantity: chosen ? Number(quantity) : Math.round(converted * 1000) / 1000,
      ingredientPackageId: chosen?.id ?? null,
    };
    const minimumStockLevel = Number(minimum);
    let reserved = false;
    try {
      if (sessionStorage.getItem(stockKey)) {
        setUncertain(true);
        throw new Error("Resolve the previous pending save first.");
      }
      sessionStorage.setItem(stockKey, "review-required");
      reserved = true;
      if (opening) {
        const openingStock = { ...count, totalCost: amount };
        if (paused) {
          await api.tracking(ingredientId, {
            inventoryTrackingEnabled: true,
            openingStock,
            minimumStockLevel,
            reason: reason.trim(),
          });
        } else {
          await api.initialize({
            itemType: type,
            ingredientId,
            productId: ingredient ? null : master.id,
            openingStock,
            minimumStockLevel,
          });
        }
      } else if (action === "pause") {
        await api.tracking(ingredientId, {
          inventoryTrackingEnabled: false,
          reason: reason.trim() || null,
        });
      } else if (action === "minimum") {
        await api.minimum(record.id, minimumStockLevel);
      } else {
        const payload = { ...count, movementType: action, reason: reason.trim() };
        await (loss ? api.loss : api.adjustment)(record.id, payload);
      }
      sessionStorage.removeItem(stockKey);
      saved();
    } catch (err) {
      setError(errorText(err, t));
      if (reserved && definitiveRejection(err.response?.status)) {
        try { sessionStorage.removeItem(stockKey); } catch { setUncertain(true); }
      } else if (reserved) setUncertain(true);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  const actionIcons = {
    ADJUSTMENT_IN: ArrowDownLeft,
    ADJUSTMENT_OUT: ArrowUpRight,
    WASTAGE: CircleAlert,
    DAMAGE: PackageOpen,
    minimum: SlidersHorizontal,
    pause: Settings2,
  };

  // Switch the form to the selected operation before asking for quantities or reasons.
  function chooseAction(key) {
    setAction(key);
    setError("");
    setQuantity("");
    setPack("");
    setReason("");
    setShowActionForm(true);
  }

  const canChoose = !opening && mode !== "pause-tracking" && mode !== "enable-tracking";
  const showPicker = canChoose && !showActionForm;
  const movementChoices = loss ? ["WASTAGE", "DAMAGE"] : ["ADJUSTMENT_IN", "ADJUSTMENT_OUT"];

  return (
    <form
      onSubmit={(event) => {
        if (showPicker) event.preventDefault();
        else return submit(event);
      }}
    >
      <fieldset className="grid min-w-0 gap-4" disabled={busy || uncertain}>
        <div className="rounded-xl bg-brand-50 p-4">
          <p className="break-words text-sm font-medium text-brand-700">
            {record?.itemName || master?.name}
          </p>
          {record && (
            <dl className="mt-2 grid grid-cols-2 gap-3">
              <Metric
                label={t("On hand")}
                value={number(current) + " " + label}
                valueClass="text-xl text-brand-800"
              />
              <Metric
                label={t("Value")}
                value={money(record.inventoryValue)}
                valueClass="text-lg"
              />
            </dl>
          )}
          {opening && (
            <h3 className="mt-1 font-semibold text-brand-800">
              {t(paused ? "Resume tracking" : "Opening stock")}
            </h3>
          )}
        </div>

        {showPicker ? (
          <div>
            <h3 className="mb-3 font-semibold text-slate-950">{t("Choose an action")}</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {choices.map(([key, label]) => (
                <ActionButton
                  key={key}
                  icon={actionIcons[key]}
                  danger={key === "WASTAGE" || key === "DAMAGE"}
                  onClick={() => chooseAction(key)}
                >
                  {label}
                </ActionButton>
              ))}
            </div>
          </div>
        ) : (
          <>
            {canChoose && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-slate-950">
                  {t(
                    movements[action] || (action === "minimum" ? "Set minimum" : "Pause tracking"),
                  )}
                </h3>
                <button
                  type="button"
                  className={inventorySecondary}
                  onClick={() => setShowActionForm(false)}
                >
                  {t("Change action")}
                </button>
              </div>
            )}
            {movement && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  {movementChoices.map((key) => {
                    const Icon = actionIcons[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={action === key}
                        className={
                          action === key
                            ? loss
                              ? inventoryDanger + " ring-1 ring-red-300 bg-red-50"
                              : inventorySoft
                            : inventorySecondary
                        }
                        onClick={() => chooseAction(key)}
                      >
                        <Icon size={17} aria-hidden="true" className="shrink-0" />
                        {t(movements[key])}
                      </button>
                    );
                  })}
                </div>
                <p className="rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-600">
                  {t(
                    "Use adjustments to correct physical stock. They do not record purchases or expenses.",
                  )}
                </p>
              </>
            )}
            {action === "pause" && (
              <div className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-sm leading-6 text-amber-900">
                {t("The balance stays in history and leaves active totals.")}
              </div>
            )}
            {(opening || movement) && (
              <>
                {packages.error && (
                  <p className="text-sm text-amber-800">
                    {t("Packages unavailable. Use the base unit.")}
                  </p>
                )}
                {packages.data?.length > 0 && (
                  <Select
                    label="Package"
                    value={pack}
                    change={(next) => {
                      setPack(next);
                      setScale("1");
                      setQuantity("");
                    }}
                    options={[
                      ["", t("Base unit")],
                      ...packages.data.map((p) => [
                        p.id,
                        p.packageName + " · " + number(p.quantityPerPackage) + " " + label,
                      ]),
                    ]}
                  />
                )}
                <div
                  className={
                    "grid gap-3 " +
                    (!pack && (unit === "ML" || unit === "GRAM") ? "grid-cols-2" : "grid-cols-1")
                  }
                >
                  {!pack && (unit === "ML" || unit === "GRAM") && (
                    <Select
                      label="Unit"
                      value={scale}
                      change={(value) => {
                        setScale(value);
                        setQuantity("");
                      }}
                      options={[
                        ["1", label],
                        ["1000", t(unit === "ML" ? "Litre" : "kg")],
                      ]}
                    />
                  )}
                  <Input
                    label={
                      t("Quantity") +
                      " (" +
                      (pack
                        ? t("Packages")
                        : scale === "1000"
                          ? t(unit === "ML" ? "Litre" : "kg")
                          : label) +
                      ")"
                    }
                    type="number"
                    min={opening ? 0 : step}
                    step={step}
                    value={quantity}
                    change={setQuantity}
                    required
                  />
                </div>
                {(chosen || scale === "1000") && (
                  <p className="text-sm font-medium text-slate-600">
                    {number(converted)} {label}
                  </p>
                )}
                {exceeds && <Feedback error>{t("Insufficient stock")}</Feedback>}
              </>
            )}
            {opening &&
              (fixedCost ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                  <p className="font-semibold">
                    {t("Total cost")} · {money(amount)}
                  </p>
                  <p className="mt-1 text-slate-500">
                    {t("Calculated at the stored average cost.")}
                  </p>
                </div>
              ) : (
                <Input
                  label={t("Total cost") + " (₹)"}
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={cost}
                  change={setCost}
                />
              ))}
            {(opening || action === "minimum") && (
              <Input
                label={t("Minimum") + " (" + label + ")"}
                type="number"
                min="0"
                step={unit === "PIECE" ? 1 : 0.001}
                value={minimum}
                change={setMinimum}
                required
              />
            )}
            {(movement || paused || action === "pause") && (
              <Input
                label={t(movement || paused ? "Reason (required)" : "Reason (optional)")}
                maxLength={500}
                required={movement || Boolean(paused)}
                value={reason}
                change={setReason}
              />
            )}
            {(opening || movement) && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="mb-3 font-semibold">
                  {t(opening ? "Opening stock summary" : "Stock preview")}
                </h3>
                <dl className="grid grid-cols-2 gap-3">
                  <Metric
                    label={t(opening ? "On hand" : "New balance")}
                    value={
                      number(
                        opening
                          ? converted
                          : current + (action === "ADJUSTMENT_IN" ? converted : -converted),
                      ) +
                      " " +
                      label
                    }
                    valueClass={"text-lg " + (exceeds ? "text-red-700" : "text-slate-950")}
                  />
                  {opening && (
                    <Metric label={t("Total cost")} value={money(amount)} valueClass="text-lg" />
                  )}
                  {loss && (
                    <Metric
                      label={t("Loss value")}
                      value={money(converted * Number(record?.averageUnitCost || 0))}
                      valueClass="text-lg text-red-700"
                    />
                  )}
                  {movement && !loss && (
                    <Metric
                      label={t("On hand")}
                      value={number(current) + " " + label}
                      valueClass="text-lg"
                    />
                  )}
                </dl>
              </div>
            )}
          </>
        )}
      </fieldset>
      {uncertain && (
        <div role="alert" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
          <p>{t("Stock save outcome is unknown. Close this form and check movement history before making another adjustment.")}</p>
          <PendingReview disabled={busy} onConfirmed={() => {
            try { sessionStorage.removeItem(stockKey); close(); }
            catch (e) { setError(errorText(e, t)); }
          }} />
        </div>
      )}
      {error && (
        <div className="mt-4">
          <Feedback error>{error}</Feedback>
        </div>
      )}
      <div
        className={
          "mt-5 grid gap-2 border-t border-slate-100 pt-4 " +
          (showPicker ? "grid-cols-1" : "grid-cols-2")
        }
      >
        <button type="button" disabled={busy} onClick={close} className={inventorySecondary}>
          {t("Cancel")}
        </button>
        {!showPicker && (
          <button
            type="submit"
            className={loss || action === "pause" ? inventoryDanger : inventoryPrimary}
            disabled={busy || exceeds || uncertain}
          >
            {t(
              busy
                ? "Saving…"
                : paused
                  ? "Resume tracking"
                  : action === "pause"
                    ? "Pause tracking"
                    : action === "open"
                      ? "Save opening stock"
                      : loss
                        ? "Record loss"
                        : movement
                          ? "Save adjustment"
                          : "Save",
            )}
          </button>
        )}
      </div>
    </form>
  );
}
