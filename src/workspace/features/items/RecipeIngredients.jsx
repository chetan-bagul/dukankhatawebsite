// Edit ingredient choices and amounts before the full recipe is submitted.

import { useState } from "react";
import { useLocale } from "../../i18n/locale";
import { normalizedQuantity } from "./recipeVolumeCalculator";

const units = {
  ML: ["ML", "LITRE", "PACKAGE"],
  GRAM: ["GRAM", "KILOGRAM", "PACKAGE"],
  PIECE: ["PIECE", "PACKAGE"],
};
const increments = { ML: 100, LITRE: 0.5, GRAM: 50, KILOGRAM: 0.5, PIECE: 1, PACKAGE: 1 };
const blank = () => ({
  ingredientId: "",
  name: "",
  baseUnit: "ML",
  quantity: 1,
  measurementUnit: "LITRE",
  quantityPerPackage: "",
});
const field =
  "mt-1 min-h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-white p-2 text-sm";
const button =
  "min-h-11 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-40";
const positive = (v) => Number.isFinite(Number(v)) && Number(v) > 0;
const canonical = (v) =>
  String(v ?? "")
    .trim()
    .toLowerCase();
const adjusted = (value, unit, direction) =>
  Math.round((Number(value || 0) + direction * increments[unit]) * 1000) / 1000;

export default function RecipeIngredients({
  rows,
  setRows,
  ingredients,
  loading,
  loadError,
  busy,
  volume,
  onChange,
  onEditorChange,
}) {
  const { t, formatNumber } = useLocale();
  const [draft, setDraft] = useState(null);
  const [index, setIndex] = useState(-1);
  const [source, setSource] = useState("existing");
  const [error, setError] = useState("");
  const locked = busy || loading || loadError;
  const lookup = (row) => ingredients.find((item) => String(item.id) === String(row.ingredientId));
  const nameOf = (row) => lookup(row)?.name || row.ingredientName || row.name || "";
  const baseOf = (row) => lookup(row)?.baseUnit ?? row.baseUnit;
  const duplicate = (row) =>
    rows.some(
      (other, i) =>
        i !== index &&
        ((row.ingredientId && String(row.ingredientId) === String(other.ingredientId)) ||
          (canonical(nameOf(row)) && canonical(nameOf(row)) === canonical(nameOf(other)))),
    );
  const available = ingredients.filter(
    (item) =>
      !rows.some(
        (row, i) =>
          i !== index &&
          (String(row.ingredientId) === String(item.id) ||
            canonical(nameOf(row)) === canonical(item.name)),
      ),
  );
  function update(values) {
    setDraft((old) => ({ ...old, ...values }));
    setError("");
  }
  function commit(next) {
    setRows(next);
    onChange();
  }
  function openEditor(i = -1) {
    setIndex(i);
    setError("");
    setSource(
      i >= 0 ? (rows[i].ingredientId ? "existing" : "new") : available.length ? "existing" : "new",
    );
    setDraft(i >= 0 ? { ...rows[i], baseUnit: baseOf(rows[i]) } : blank());
    onEditorChange(true);
  }
  function close() {
    setDraft(null);
    setError("");
    onEditorChange(false);
  }
  function save() {
    if (
      !draft ||
      !nameOf(draft).trim() ||
      !positive(draft.quantity) ||
      !units[baseOf(draft)]?.includes(draft.measurementUnit) ||
      (draft.measurementUnit === "PACKAGE" && !positive(draft.quantityPerPackage))
    ) {
      setError("Complete all recipe fields with valid quantities");
      return;
    }
    if (duplicate(draft)) {
      setError("Ingredient already added");
      return;
    }
    if (index < 0 && rows.length >= 100) return;
    commit((old) =>
      index < 0 ? [...old, draft] : old.map((row, i) => (i === index ? draft : row)),
    );
    close();
  }
  function stepper(row, change, disabled) {
    const next = adjusted(row.quantity, row.measurementUnit, -1);
    return (
      <div className="flex min-w-0 items-center rounded-lg border border-slate-200 bg-white">
        <button
          type="button"
          className="min-h-11 min-w-10 px-2 text-brand-600 disabled:opacity-30"
          aria-label={t("Decrease quantity")}
          disabled={disabled || !(next > 0)}
          onClick={() => change(next)}
        >
          −
        </button>
        <input
          type="number"
          min="0.001"
          step="any"
          aria-label={t("Quantity")}
          disabled={disabled}
          className="w-16 min-w-0 flex-1 bg-transparent p-1 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          value={row.quantity}
          onChange={(e) => change(e.target.value)}
        />
        <button
          type="button"
          className="min-h-11 min-w-10 px-2 text-brand-600 disabled:opacity-30"
          aria-label={t("Increase quantity")}
          disabled={disabled}
          onClick={() => change(adjusted(row.quantity, row.measurementUnit, 1))}
        >
          +
        </button>
      </div>
    );
  }
  return (
    <>
      {loading && <p>{t("Loading ingredients")}</p>}
      {loadError && (
        <p role="alert" className="text-red-600">
          {t("Unable to load ingredients")}
        </p>
      )}
      {rows.map((row, i) => (
        <div key={i} className="space-y-2 border-b border-slate-100 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-0 basis-full sm:min-w-[90px] sm:flex-1">
              <p className="break-words font-medium">{nameOf(row) || t("Ingredient")}</p>
              <p className="text-sm text-slate-500">
                {formatNumber(normalizedQuantity(row))} {t(baseOf(row))}
              </p>
            </div>
            <div className="w-36 max-w-full">
              {stepper(
                row,
                (quantity) =>
                  commit((old) => old.map((r, j) => (j === i ? { ...r, quantity } : r))),
                locked || !!draft,
              )}
            </div>
            <span className="rounded-md border border-slate-200 px-2 py-2 text-sm">
              {t(row.measurementUnit)}
            </span>
            <button
              type="button"
              className={button}
              disabled={locked || !!draft}
              onClick={() => openEditor(i)}
              aria-label={t("Edit ingredient")}
            >
              {t("Edit")}
            </button>
          </div>
          {row.measurementUnit === "PACKAGE" && (
            <p className="rounded-md bg-slate-50 p-2 text-sm text-slate-600">
              1 {t("PACKAGE")} = {formatNumber(Number(row.quantityPerPackage))} {t(baseOf(row))}
            </p>
          )}
        </div>
      ))}
      {!draft ? (
        <button
          type="button"
          className={button + " mt-3 w-full font-medium text-brand-700"}
          disabled={locked || rows.length >= 100}
          onClick={() => openEditor()}
        >
          + {t("Add ingredient")}
        </button>
      ) : (
        <div className="mt-3 space-y-3 rounded-lg border border-brand-600/40 bg-blue-50/50 p-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold">{t(index < 0 ? "Add ingredient" : "Edit ingredient")}</h4>
            <button type="button" disabled={busy} onClick={close} aria-label={t("Close")}>
              ×
            </button>
          </div>
          {index < 0 ? (
            <>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                {["existing", "new"].map((v) => (
                  <button
                    type="button"
                    key={v}
                    aria-pressed={source === v}
                    disabled={busy}
                    className={`rounded-md p-2 text-sm ${source === v ? "bg-white font-semibold text-brand-700 shadow-sm" : "text-slate-600"}`}
                    onClick={() => {
                      setSource(v);
                      setDraft(blank());
                      setError("");
                    }}
                  >
                    {t(v === "existing" ? "Existing ingredient" : "New ingredient")}
                  </button>
                ))}
              </div>
              {source === "existing" ? (
                <label className="block">
                  {t("Select ingredient")}
                  <select
                    className={field}
                    value={draft.ingredientId}
                    onChange={(e) => {
                      const item = ingredients.find((r) => String(r.id) === e.target.value);
                      update({
                        ingredientId: e.target.value,
                        name: "",
                        ingredientName: item?.name ?? "",
                        baseUnit: item?.baseUnit ?? "ML",
                        measurementUnit: units[item?.baseUnit ?? "ML"][0],
                        quantityPerPackage: "",
                      });
                    }}
                  >
                    <option value="">{t("Select ingredient")}</option>
                    {available.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <>
                  <label className="block">
                    {t("Ingredient name")}
                    <input
                      className={field}
                      value={draft.name}
                      onChange={(e) => update({ name: e.target.value })}
                    />
                  </label>
                  <label className="block">
                    {t("Base unit")}
                    <select
                      className={field}
                      value={draft.baseUnit}
                      onChange={(e) =>
                        update({
                          baseUnit: e.target.value,
                          measurementUnit: units[e.target.value][0],
                          quantityPerPackage: "",
                        })
                      }
                    >
                      {Object.keys(units).map((v) => (
                        <option key={v} value={v}>
                          {t(v)}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              )}
            </>
          ) : (
            <p className="font-medium">
              {nameOf(draft)} · {t(baseOf(draft))}
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1">{t("Quantity")}</p>
              {stepper(draft, (quantity) => update({ quantity }), busy)}
            </div>
            <label>
              {t("Measurement unit")}
              <select
                className={field}
                value={draft.measurementUnit}
                onChange={(e) => update({ measurementUnit: e.target.value })}
              >
                {units[baseOf(draft)].map((v) => (
                  <option key={v} value={v}>
                    {t(v)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {draft.measurementUnit === "PACKAGE" && (
            <label className="block rounded-md bg-white p-2">
              {t("Quantity per package")} ({t(baseOf(draft))})
              <input
                className={field}
                type="number"
                min="0.001"
                step="any"
                value={draft.quantityPerPackage}
                onChange={(e) => update({ quantityPerPackage: e.target.value })}
              />
              <span className="mt-1 block text-sm text-slate-500">
                {t("Matching packages are reused on final save.")}
              </span>
            </label>
          )}
          <div className="rounded-md bg-white p-3">
            <p className="text-sm">{t("Required ingredient quantity")}</p>
            <strong className="text-xl text-brand-700">
              {formatNumber(normalizedQuantity(draft))} {t(baseOf(draft))}
            </strong>
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {t(error)}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-end gap-2">
            {index >= 0 && (
              <button
                type="button"
                disabled={busy}
                className="mr-auto text-red-700"
                onClick={() => {
                  commit((old) => old.filter((_, i) => i !== index));
                  close();
                }}
              >
                {t("Remove")}
              </button>
            )}
            <button type="button" disabled={busy} className={button} onClick={close}>
              {t("Cancel")}
            </button>
            <button
              type="button"
              disabled={busy}
              className="rounded-lg bg-brand-600 px-3 py-2 font-medium text-white"
              onClick={save}
            >
              {t(index < 0 ? "Add ingredient" : "Save")}
            </button>
          </div>
        </div>
      )}
      <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-brand-50 p-3">
        <div>
          <p className="font-medium">{t("Total liquid volume")}</p>
          <p className="text-sm text-slate-500">{t("Automatically calculated from ingredients")}</p>
        </div>
        <div className="text-right">
          <strong className="text-lg text-brand-700">
            {formatNumber(volume)} {t("ML")}
          </strong>
          <p className="text-sm">
            {formatNumber(volume / 1000)} {t("LITRE")}
          </p>
        </div>
      </div>
    </>
  );
}
