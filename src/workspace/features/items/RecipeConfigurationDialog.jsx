// Edit one batch at a time so ingredient costs and serving estimates share the same basis.

import { InlineCosting } from "../ingredients/IngredientCosting";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "../../i18n/locale";
import { getActiveIngredients } from "../ingredients/api/ingredientService";

import { operation } from "../operations/operationsApi";

import RecipeIngredients from "./RecipeIngredients";
import {
  totalLiquidVolume,
  calculateVolumeOutput,
  normalizedQuantity,
} from "./recipeVolumeCalculator";

const input =
  "mt-1 min-h-11 min-w-0 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm";
const blank = () => ({
  ingredientId: "",
  name: "",
  baseUnit: "ML",
  quantity: "",
  measurementUnit: "LITRE",
  quantityPerPackage: "",
});
const positive = (value) => Number.isFinite(Number(value)) && Number(value) > 0;

export default function RecipeConfigurationDialog({
  businessId,
  initialRecipe,
  sellingPrice,
  onCancel,
  onConfirm,
  busy: parentBusy = false,
  editMode = false,
  productName = "",
  serverError = "",
}) {
  const { t, formatRupees, formatNumber } = useLocale();
  const [savingCost, setSavingCost] = useState(false);
  const busy = parentBusy || savingCost;
  const dialog = useRef(null);
  const [costSnapshot, setCostSnapshot] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [error, setError] = useState("");
  const [ingredientEditorOpen, setIngredientEditorOpen] = useState(false);
  const [batchUnit, setBatchUnit] = useState(initialRecipe?.batchUnit ?? "Jar");
  const [servings, setServings] = useState(initialRecipe?.servingsPerBatch ?? 80);
  const [mode, setMode] = useState(initialRecipe?.outputMode ?? "FIXED_YIELD");
  const [loss, setLoss] = useState(initialRecipe?.lossMode ?? "NONE");
  const [size, setSize] = useState(initialRecipe?.servingSizeMl ?? 65);
  const [lossValue, setLossValue] = useState(
    initialRecipe?.lossVolumeMl ??
      initialRecipe?.lossPercentage ??
      initialRecipe?.manualOutputVolumeMl ??
      0,
  );
  const [calculation, setCalculation] = useState(
    initialRecipe?.batchCalculationMode ?? "INDIVIDUAL_BATCH",
  );
  const [rows, setRows] = useState(
    () =>
      initialRecipe?.ingredients.map((row) => ({
        ...blank(),
        ...row,
        name: row.newIngredient?.name ?? "",
        baseUnit: row.newIngredient?.baseUnit ?? row.baseUnit ?? "ML",
      })) ?? [],
  );
  const volume = totalLiquidVolume(rows, ingredients);
  const {
    usable,
    count: volumeCount,
    remaining,
  } = calculateVolumeOutput(volume, size, loss, lossValue);
  const count = mode === "FIXED_YIELD" ? Number(servings) : volumeCount;
  const rate = Number(sellingPrice) || 0;
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    getActiveIngredients(businessId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          if (!Array.isArray(data)) throw new Error("Invalid ingredient list");
          setIngredients(data.filter((item) => item.active !== false));
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [businessId]);
  // Sort unique ingredient IDs to reuse the same cost lookup when only quantities change.
  const ids = [
    ...new Set(
      rows
        .map((row) => row.ingredientId)
        .filter(Boolean)
        .map(String),
    ),
  ]
    .sort()
    .join(",");
  const costKey = `${businessId}:${ids}`;
  useEffect(() => {
    const controller = new AbortController();

    Promise.all(
      ids
        .split(",")
        .filter(Boolean)
        .map(async (id) => {
          try {
            return [
              id,
              await operation(
                businessId,
                "ingredient-costs/" + id,
                undefined,
                "get",
                controller.signal,
              ),
            ];
          } catch {
            return [id, null];
          }
        }),
    ).then((entries) => {
      if (!controller.signal.aborted)
        setCostSnapshot({ key: costKey, records: Object.fromEntries(entries) });
    });
    return () => controller.abort();
  }, [businessId, ids, costKey]);
  const costsLoading = costSnapshot?.key !== costKey;
  const costs = rows.map((row) => {
    const ingredient = ingredients.find((item) => String(item.id) === String(row.ingredientId));
    const record = costsLoading ? null : costSnapshot.records[String(row.ingredientId)];
    const quantity = normalizedQuantity(row);
    const raw = record?.ratePerBaseUnit;
    const rate = Number(raw);
    const valid =
      ingredient &&
      record?.active &&
      record.baseUnit === ingredient.baseUnit &&
      raw != null &&
      raw !== "" &&
      Number.isFinite(rate) &&
      rate >= 0 &&
      quantity > 0;
    return {
      id: row.ingredientId,
      missingRate: !!record && raw == null,
      name: ingredient?.name || row.ingredientName || row.name || t("Ingredients"),
      amount: valid ? Math.round((quantity * rate + 1e-9) * 100) / 100 : null,
    };
  });
  const costKnown =
    !loading &&
    !loadError &&
    !costsLoading &&
    costs.length > 0 &&
    costs.every((item) => item.amount !== null);
  const cost = costKnown ? costs.reduce((sum, item) => sum + item.amount, 0) : null;
  function confirm() {
    if (
      !batchUnit.trim() ||
      batchUnit.trim().length > 50 ||
      !Number.isInteger(count) ||
      !positive(count) ||
      count > 2147483647 ||
      (mode === "VOLUME_BASED" &&
        (!positive(volume) ||
          !positive(size) ||
          !positive(usable) ||
          (loss !== "NONE" && (!Number.isFinite(Number(lossValue)) || Number(lossValue) < 0)))) ||
      !rows.length ||
      (mode === "VOLUME_BASED" && loss === "PERCENTAGE" && Number(lossValue) >= 100) ||
      rows.some(
        (row) =>
          !positive(row.quantity) ||
          (!row.ingredientId && !row.name.trim()) ||
          (row.measurementUnit === "PACKAGE" && !positive(row.quantityPerPackage)),
      )
    ) {
      setError("Complete all recipe fields with valid quantities");
      return;
    }
    onConfirm({
      batchUnit: batchUnit.trim(),
      outputMode: mode,
      lossMode: mode === "FIXED_YIELD" ? "NONE" : loss,
      ...(mode === "FIXED_YIELD"
        ? { servingsPerBatch: Number(servings) }
        : {
            estimatedInputVolumeMl: Number(volume),
            servingSizeMl: Number(size),
            batchCalculationMode: calculation,
            ...(loss === "FIXED_VOLUME"
              ? { lossVolumeMl: Number(lossValue) }
              : loss === "PERCENTAGE"
                ? { lossPercentage: Number(lossValue) }
                : loss === "MANUAL_OUTPUT"
                  ? { manualOutputVolumeMl: Number(lossValue) }
                  : {}),
          }),
      ingredients: rows.map((row) => ({
        ...(row.ingredientId
          ? { ingredientId: Number(row.ingredientId) }
          : { newIngredient: { name: row.name.trim(), baseUnit: row.baseUnit } }),
        quantity: Number(row.quantity),
        measurementUnit: row.measurementUnit,
        ...(row.measurementUnit === "PACKAGE"
          ? { quantityPerPackage: Number(row.quantityPerPackage) }
          : {}),
      })),
    });
  }
  const output = Number.isInteger(count) && count > 0 ? count : 0;
  const revenue = output * rate;
  const profit = costKnown && output > 0 ? revenue - cost : null;
  const unavailable = t("Cost unavailable");
  const costText = (value) => (value == null ? unavailable : formatRupees(value));
  const panel = "min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5";
  const metric = (label, value) => (
    <div className="flex items-center justify-between gap-2 border-b border-current/10 [overflow-wrap:anywhere] py-2 last:border-0">
      <span>{t(label)}</span>
      <strong className="text-right">{value}</strong>
    </div>
  );
  return (
    <dialog
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
      aria-label={t("Configure Recipe")}
      className="fixed inset-0 m-auto max-h-dvh w-full max-w-none overflow-y-auto overscroll-contain bg-slate-50 p-0 text-sm text-slate-900 backdrop:bg-slate-950/40 sm:max-h-[94dvh] sm:w-[min(94vw,1100px)] sm:rounded-2xl"
    >
      <header className="flex items-start justify-between border-b border-slate-200 bg-white p-5">
        <div>
          <p className="text-sm text-slate-500">{t(editMode ? "Recipes" : "Items List")}</p>
          <h2 className="text-xl font-bold [overflow-wrap:anywhere]">
            {productName && productName + " · "}
            {t(editMode ? "Edit recipe" : "Configure Recipe")}
          </h2>
          <p className="text-sm text-slate-500">
            {t("Set ingredients and production output for one batch.")}
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          aria-label={t("Close")}
          className="size-11 shrink-0 rounded-xl text-xl hover:bg-slate-100"
        >
          ×
        </button>
      </header>
      <div className="grid gap-4 p-3 sm:p-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4">
          <section className={panel}>
            <h3 className="mb-3 font-semibold">01 &nbsp; {t("Batch details")}</h3>
            <div className="grid grid-cols-2 gap-3">
              <label>
                {t("Batch unit")}
                <input
                  className={input}
                  value={batchUnit}
                  onChange={(e) => setBatchUnit(e.target.value)}
                />
              </label>
              <label>
                {t("Selling price (₹)")}
                <input className={input} value={rate} readOnly />
              </label>
            </div>
          </section>
          <section className={panel}>
            <div className="flex justify-between">
              <h3 className="text-base font-semibold">02 &nbsp; {t("Ingredients")}</h3>
              <span className="text-sm text-slate-500">{rows.length}</span>
            </div>
            <p className="my-2 text-sm text-slate-500">
              {t("Ingredients required for one batch.")}
            </p>
            <RecipeIngredients
              rows={rows}
              setRows={setRows}
              ingredients={ingredients}
              loading={loading}
              loadError={loadError}
              busy={busy}
              volume={volume}
              onChange={() => setError("")}
              onEditorChange={setIngredientEditorOpen}
            />
          </section>
          <section className={panel}>
            <h3 className="text-base font-semibold">03 &nbsp; {t("Production output")}</h3>
            <p className="my-2 text-sm text-slate-500">{t("Output mode")}</p>
            <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
              {["FIXED_YIELD", "VOLUME_BASED"].map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={mode === v}
                  onClick={() => setMode(v)}
                  className={`min-h-11 rounded-md p-2 text-sm ${mode === v ? "bg-white font-semibold text-brand-700 shadow-sm" : "text-slate-600"}`}
                >
                  {t(v === "FIXED_YIELD" ? "Fixed servings" : "Calculate from volume")}
                </button>
              ))}
            </div>
            {mode === "FIXED_YIELD" ? (
              <label>
                {t("Servings per batch")}
                <input
                  className={input}
                  type="number"
                  min="1"
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                />
              </label>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <label>
                    {t("Total liquid volume")} ({t("ML")})
                    <input
                      className={input + " bg-slate-50"}
                      readOnly
                      value={formatNumber(volume)}
                    />
                  </label>
                  <label>
                    {t("Serving size (ml)")}
                    <input
                      className={input}
                      type="number"
                      min="0.001"
                      step="any"
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                    />
                  </label>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {t("Automatically calculated from ingredients")}
                </p>
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-slate-600">
                    {t("Advanced settings")}
                  </summary>
                  <div className="mt-3 space-y-3">
                    <label>
                      {t("Production loss")}
                      <select
                        className={input}
                        value={loss}
                        onChange={(e) => {
                          setLoss(e.target.value);
                          setLossValue(0);
                        }}
                      >
                        {["NONE", "FIXED_VOLUME", "PERCENTAGE", "MANUAL_OUTPUT"].map((v) => (
                          <option key={v} value={v}>
                            {t(v)}
                          </option>
                        ))}
                      </select>
                    </label>
                    {loss !== "NONE" && (
                      <label>
                        {t(loss)} ({loss === "PERCENTAGE" ? "%" : t("ML")})
                        <input
                          className={input}
                          type="number"
                          min="0"
                          step="any"
                          value={lossValue}
                          onChange={(e) => setLossValue(e.target.value)}
                        />
                      </label>
                    )}
                    <fieldset>
                      <legend>{t("Batch calculation")}</legend>
                      {["INDIVIDUAL_BATCH", "COMBINED_VOLUME"].map((v) => (
                        <label key={v} className="mt-2 flex items-center gap-2">
                          <input
                            type="radio"
                            name="recipe-batch-mode"
                            checked={calculation === v}
                            onChange={() => setCalculation(v)}
                          />
                          {t(v)}
                        </label>
                      ))}
                    </fieldset>
                  </div>
                </details>
              </>
            )}
          </section>
        </div>
        <aside className="min-w-0 space-y-4">
          <section className="rounded-2xl bg-brand-600 p-5 text-white">
            <p className="text-sm text-white/80">{t("Estimated revenue per batch")}</p>
            <strong className="my-2 block text-3xl">{formatRupees(output * rate)}</strong>
            {metric("Servings per batch", formatNumber(output))}
            {metric("Selling price", formatRupees(rate))}
            {metric("Batch unit", batchUnit)}
          </section>
          <section className={panel}>
            <h3 className="mb-2 font-semibold">{t("Recipe summary")}</h3>
            {metric("Ingredients", rows.length)}
            {metric("Total liquid volume", `${formatNumber(volume / 1000)} ${t("LITRE")}`)}
            {metric(
              "Output mode",
              t(mode === "FIXED_YIELD" ? "Fixed servings" : "Calculate from volume"),
            )}
            {mode === "VOLUME_BASED" && (
              <>
                {metric("Usable volume (ml)", formatNumber(Math.max(0, usable) || 0))}
                {metric("Remaining volume", `${formatNumber(remaining)} ${t("ML")}`)}
              </>
            )}
          </section>
          <section className={panel}>
            <h3 className="font-semibold">{t("Ingredient expenses")}</h3>
            {costsLoading && <p className="py-2 text-slate-500">{t("Loading…")}</p>}
            {costs.map((item, index) => (
              <div
                key={index + ":" + item.id}
                className="border-b border-slate-100 py-2 [overflow-wrap:anywhere]"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <span>{item.name}</span>
                  <strong className={item.amount == null ? "text-amber-800" : ""}>
                    {costsLoading
                      ? "…"
                      : item.missingRate
                        ? t("Rate needed")
                        : costText(item.amount)}
                  </strong>
                </div>
                {!costsLoading && item.id && (
                  <InlineCosting
                    businessId={businessId}
                    id={item.id}
                    name={item.name}
                    disabled={busy}
                    setBusy={setSavingCost}
                    onSaved={(record) =>
                      setCostSnapshot((prev) =>
                        prev?.key === costKey
                          ? { ...prev, records: { ...prev.records, [item.id]: record } }
                          : prev,
                      )
                    }
                  />
                )}
              </div>
            ))}
            {!costKnown &&
              !costsLoading &&
              costs.some((item) => item.amount != null) &&
              metric(
                "Known ingredient cost",
                costText(costs.reduce((sum, item) => sum + (item.amount ?? 0), 0)),
              )}
            {metric("Total production cost", costText(cost))}
            {metric("Cost per serving", costText(costKnown && output > 0 ? cost / output : null))}
          </section>
          <section className={panel}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold">{t("Production preview")}</h3>
              <span className="rounded-lg bg-blue-50 px-3 py-1 font-medium text-blue-700">
                {t("One batch")}
              </span>
            </div>
            {metric("Total servings", formatNumber(output))}
            {metric("Estimated sales", formatRupees(revenue))}
            {metric("Total production cost", costText(cost))}
            <div
              className={`mt-3 rounded-xl p-3 ${profit === null ? "bg-slate-100 text-slate-600" : profit >= 0 ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}
            >
              {metric(
                profit !== null && profit < 0 ? "Estimated loss" : "Estimated profit",
                costText(profit === null ? null : Math.abs(profit)),
              )}
              {metric("Profit per serving", costText(profit === null ? null : profit / output))}
              {metric(
                "Profit margin",
                profit !== null && revenue > 0 ? `${formatNumber((profit / revenue) * 100)}%` : "—",
              )}
            </div>
            <p className="mt-3 text-xs text-slate-500">
              {t("Estimate assumes all servings are sold and excludes other business expenses.")}
            </p>
          </section>
          {editMode && (
            <section className={panel}>
              {t("Version")} {initialRecipe.version} → {initialRecipe.version + 1}
            </section>
          )}
          <p className="text-sm text-slate-500">
            {t("Estimated revenue represents potential sales, not actual collections or profit.")}
          </p>
        </aside>
      </div>
      <footer className="border-t border-slate-200 bg-white p-4">
        {(serverError || error) && (
          <p role="alert" className="mb-2 text-red-600">
            {t(serverError || error)}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-500">{t("Changes are staged until confirmation.")}</p>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <button
              type="button"
              disabled={busy}
              onClick={onCancel}
              className="min-h-11 flex-auto rounded-lg border border-slate-200 px-4 py-2"
            >
              {t("Cancel")}
            </button>
            <button
              type="button"
              disabled={loading || loadError || busy || ingredientEditorOpen}
              onClick={confirm}
              className="min-h-11 flex-auto rounded-lg bg-brand-600 px-4 py-2 font-medium text-white disabled:opacity-50"
            >
              {t(editMode ? "Save new version" : "Confirm recipe")}
            </button>
          </div>
        </div>
      </footer>
    </dialog>
  );
}
