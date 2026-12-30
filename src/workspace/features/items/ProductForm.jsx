// Edit the fields used to sell and track a product.

import CupRecipe from "./CupRecipe";
import RecipeConfigurationDialog from "./RecipeConfigurationDialog";
import { useEffect, useId, useRef, useState } from "react";

import { Coffee, Package, Save, X, LoaderCircle, Info, AlertCircle } from "lucide-react";

import { useLocale } from "../../i18n/locale";

import {
  PRODUCT_TYPES,
  getInitialProductForm,
  validateProductForm,
  prepareProductForm,
  getProductFieldErrors,
} from "./productValidation";

// Common input styles
const inputStyle = `
    mt-2
    block
    w-full
    rounded-lg
    border
    bg-white
    px-3
    py-2.5
    text-sm
    text-slate-800
    outline-none
    transition
    focus:border-brand-600
    focus:ring-2
    focus:ring-brand-100
    disabled:bg-slate-100
    disabled:text-slate-500
`;

function getInputStyle(error) {
  return `${inputStyle} ${error ? "border-red-400" : "border-slate-200"}`;
}

// Reusable field error
function FieldError({ message, id }) {
  const { t } = useLocale();

  if (!message) {
    return null;
  }

  return (
    <p id={id} className="mt-1.5 text-xs text-red-600">
      {t(message)}
    </p>
  );
}

// Product form component
export default function ProductForm({
  product = null,
  businessId,
  saving = false,
  onSubmit,
  onCancel,
}) {
  const { t } = useLocale();

  const formId = useId();

  const isEditing = product !== null;

  const [form, setForm] = useState(() => getInitialProductForm(product));

  const [recipeOpen, setRecipeOpen] = useState(false);
  const [recipe, setRecipe] = useState(null);
  const needsRecipe = !isEditing && form.trackingType === PRODUCT_TYPES.BATCH_BASED;

  const [errors, setErrors] = useState({});

  const [submitError, setSubmitError] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const submitLock = useRef(false);

  const busy = saving || submitting;
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  // Update individual form fields
  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setSubmitError("");
  }

  // Change product tracking type
  function changeTrackingType(trackingType) {
    if (isEditing || busy) {
      return;
    }

    setForm((previous) => ({
      ...previous,

      trackingType,

      sellingUnit: trackingType === PRODUCT_TYPES.BATCH_BASED ? "Glass" : "Piece",
    }));

    setErrors((previous) => ({
      ...previous,
      trackingType: undefined,
      sellingUnit: undefined,
    }));

    setSubmitError("");
  }

  // Submit product form
  async function handleSubmit(event) {
    event.preventDefault();

    if (busy || submitLock.current) {
      return;
    }

    setSubmitError("");

    const validationErrors = validateProductForm(form);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    if (needsRecipe && !recipe) {
      setRecipeOpen(true);
      return;
    }

    submitLock.current = true;

    setSubmitting(true);

    try {
      const productData = prepareProductForm(form, isEditing);

      await onSubmit(productData, needsRecipe ? recipe : null);
    } catch (error) {
      const fieldErrors = getProductFieldErrors(error);

      setErrors(fieldErrors);

      if (Object.keys(fieldErrors).length === 0) {
        setSubmitError(
          error.response?.data?.message || "Unable to save product. Please try again.",
        );
      }
    } finally {
      submitLock.current = false;

      setSubmitting(false);
    }
  }

  const productTypes = [
    {
      value: PRODUCT_TYPES.BATCH_BASED,

      label: "Batch based",

      description: "Tea prepared in jars or batches",

      icon: Coffee,
    },

    {
      value: PRODUCT_TYPES.QUANTITY_BASED,

      label: "Quantity based",

      description: "Coffee by the cup, bottles or cookies",

      icon: Package,
    },
  ];

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy && !recipeOpen) onCancel();
      }}
      className="
                fixed inset-x-0 top-auto bottom-0 mx-auto max-h-[94dvh] w-full max-w-3xl
                overflow-y-auto overscroll-contain rounded-t-2xl p-0 text-slate-900
                backdrop:bg-slate-950/40 sm:inset-0 sm:m-auto sm:w-[94vw] sm:rounded-2xl
                border
                border-slate-200
                bg-white
                shadow-sm
            "
      aria-labelledby={`${formId}-title`}
    >
      {/* Form header */}
      <div
        className="
                    flex
                    items-start
                    justify-between
                    gap-4
                    border-b
                    border-slate-100
                    p-5
                "
      >
        <div>
          <h2
            id={`${formId}-title`}
            className="
                            text-lg
                            font-semibold
                            text-slate-900
                        "
          >
            {t(isEditing ? "Edit Product" : "Add Product")}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {t("Manage product details and selling price")}
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          aria-label={t("Close")}
          className="
                        rounded-lg
                        p-2
                        text-slate-500
                        hover:bg-slate-100
                        disabled:opacity-50
                    "
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate aria-busy={busy} className="space-y-5 p-5">
        {/* General API error */}
        {submitError && (
          <div
            role="alert"
            className="
                            flex
                            items-start
                            gap-2
                            rounded-lg
                            border
                            border-red-200
                            bg-red-50
                            p-3
                            text-sm
                            text-red-700
                        "
          >
            <AlertCircle size={18} className="shrink-0" aria-hidden="true" />

            <span>{t(submitError)}</span>
          </div>
        )}

        {/* Product name */}
        <div>
          <label
            htmlFor={`${formId}-name`}
            className="
                            text-sm
                            font-medium
                            text-slate-700
                        "
          >
            {t("Product name")} *
          </label>

          <input
            id={`${formId}-name`}
            name="name"
            type="text"
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            placeholder={t("Enter product name")}
            maxLength={150}
            required
            disabled={busy}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${formId}-name-error` : undefined}
            className={getInputStyle(errors.name)}
          />

          <FieldError id={`${formId}-name-error`} message={errors.name} />
        </div>

        {/* Tracking type */}
        <fieldset>
          <legend
            className="
                            text-sm
                            font-medium
                            text-slate-700
                        "
          >
            {t("Product tracking type")} *
          </legend>

          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {productTypes.map((type) => {
              const Icon = type.icon;

              const selected = form.trackingType === type.value;

              return (
                <label
                  key={type.value}
                  className={`
                                        flex
                                        items-start
                                        gap-3
                                        rounded-xl
                                        border
                                        p-4
                                        transition
                                        ${
                                          selected
                                            ? "border-brand-600 bg-brand-50"
                                            : "border-slate-200 bg-white"
                                        }
                                        ${
                                          isEditing || busy
                                            ? "cursor-not-allowed"
                                            : "cursor-pointer hover:border-brand-400"
                                        }
                                    `}
                >
                  <input
                    type="radio"
                    name={`${formId}-trackingType`}
                    value={type.value}
                    checked={selected}
                    onChange={() => changeTrackingType(type.value)}
                    disabled={isEditing || busy}
                    className="mt-1 accent-brand-600"
                  />

                  <Icon
                    size={22}
                    className={selected ? "text-brand-600" : "text-slate-500"}
                    aria-hidden="true"
                  />

                  <div>
                    <p className="text-sm font-semibold">{t(type.label)}</p>

                    <p className="mt-1 text-xs text-slate-500">{t(type.description)}</p>
                  </div>
                </label>
              );
            })}
          </div>

          <FieldError message={errors.trackingType} />

          {isEditing && (
            <p className="mt-2 text-xs text-slate-500">
              {t("Tracking type cannot be changed after creation")}
            </p>
          )}
        </fieldset>

        {form.trackingType === "QUANTITY_BASED" && (
          <fieldset
            disabled={busy}
            className="space-y-3 rounded-xl border border-brand-100 bg-brand-50 p-4 text-sm"
          >
            <legend className="px-1 font-semibold">{t("Inventory management")}</legend>
            <label className="block">
              {t("How is this sold?")}
              <select
                className={inputStyle}
                value={form.inventoryPolicy}
                onChange={(e) => updateField("inventoryPolicy", e.target.value)}
              >
                <option value="PRODUCT_STOCK">{t("Stock based")}</option>
                <option value="NO_TRACKING">{t("Made to order")}</option>
                <option value="RECIPE_BASED">{t("Made to order with ingredients")}</option>
              </select>
            </label>
            {form.inventoryPolicy === "NO_TRACKING" && (
              <label className="block">
                {t("Estimated cost per serving (₹, optional)")}
                <input
                  className={inputStyle}
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.estimatedUnitCost}
                  onChange={(e) => updateField("estimatedUnitCost", e.target.value)}
                />
                <span className="text-xs">{t("Leave blank if cost is unknown.")}</span>
              </label>
            )}
            {form.inventoryPolicy === "RECIPE_BASED" && (
              <CupRecipe
                businessId={businessId}
                amounts={form.cupIngredients}
                onChange={(v) => {
                  updateField("cupIngredients", v);
                  setErrors((e) => ({ ...e, inventoryPolicy: undefined }));
                }}
              />
            )}
            {errors.inventoryPolicy && (
              <p role="alert" className="text-red-700">
                {t(errors.inventoryPolicy)}
              </p>
            )}
          </fieldset>
        )}

        {/* Selling unit and price */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${formId}-unit`}
              className="
                                text-sm
                                font-medium
                                text-slate-700
                            "
            >
              {t("Selling unit")} *
            </label>

            <input
              id={`${formId}-unit`}
              name="sellingUnit"
              type="text"
              value={form.sellingUnit}
              onChange={(event) => updateField("sellingUnit", event.target.value)}
              placeholder={t("Glass, Cup, Bottle or Piece")}
              maxLength={50}
              required
              disabled={busy}
              aria-invalid={Boolean(errors.sellingUnit)}
              aria-describedby={errors.sellingUnit ? `${formId}-unit-error` : undefined}
              className={getInputStyle(errors.sellingUnit)}
            />

            <FieldError id={`${formId}-unit-error`} message={errors.sellingUnit} />
          </div>

          <div>
            <label
              htmlFor={`${formId}-price`}
              className="
                                text-sm
                                font-medium
                                text-slate-700
                            "
            >
              {t("Selling price")} (₹) *
            </label>

            <input
              id={`${formId}-price`}
              name="sellingPrice"
              type="text"
              inputMode="decimal"
              value={form.sellingPrice}
              onChange={(event) => updateField("sellingPrice", event.target.value)}
              placeholder="0.00"
              required
              disabled={busy}
              aria-invalid={Boolean(errors.sellingPrice)}
              aria-describedby={errors.sellingPrice ? `${formId}-price-error` : undefined}
              className={getInputStyle(errors.sellingPrice)}
            />

            <FieldError id={`${formId}-price-error`} message={errors.sellingPrice} />
          </div>
        </div>

        {/* Product type information */}
        <div
          className="
                        flex
                        items-start
                        gap-3
                        rounded-lg
                        bg-slate-50
                        p-4
                    "
        >
          <Info size={20} className="shrink-0 text-brand-600" aria-hidden="true" />

          <div>
            <p className="text-sm font-medium text-slate-700">
              {t(
                form.trackingType === PRODUCT_TYPES.BATCH_BASED
                  ? "Batch production"
                  : "Quantity sales",
              )}
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {t(
                form.trackingType === PRODUCT_TYPES.BATCH_BASED
                  ? "Recipe and jar configuration will be available in the recipe module"
                  : form.inventoryPolicy === "PRODUCT_STOCK"
                    ? "Manage stock in Inventory after saving this product."
                    : "Enter sold quantity only. No finished stock required.",
              )}
            </p>
          </div>
        </div>

        {needsRecipe && (
          <div className="rounded-xl border border-brand-100 p-4">
            <button
              type="button"
              disabled={busy}
              onClick={() => setRecipeOpen(true)}
              className="rounded-lg border border-brand-600 px-4 py-2 text-sm text-brand-700"
            >
              {t(recipe ? "Edit recipe" : "Configure Recipe")}
            </button>
            {recipe && (
              <div className="mt-3 grid gap-3 rounded-lg bg-brand-50 p-3 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-500">{t("Recipe configured")}</p>
                  <strong>{recipe.batchUnit}</strong>
                </div>
                <div>
                  <p className="text-xs text-slate-500">{t("Ingredient")}</p>
                  <strong>{recipe.ingredients.length}</strong>
                </div>
                <div>
                  <p className="text-xs text-slate-500">{t("Servings per batch")}</p>
                  <strong>
                    {recipe.servingsPerBatch ??
                      Math.max(
                        0,
                        Math.floor(
                          (recipe.lossMode === "MANUAL_OUTPUT"
                            ? recipe.manualOutputVolumeMl
                            : recipe.estimatedInputVolumeMl -
                              (recipe.lossMode === "FIXED_VOLUME"
                                ? recipe.lossVolumeMl
                                : recipe.lossMode === "PERCENTAGE"
                                  ? (recipe.estimatedInputVolumeMl * recipe.lossPercentage) / 100
                                  : 0)) / recipe.servingSizeMl,
                        ),
                      )}
                  </strong>
                </div>
              </div>
            )}
          </div>
        )}
        {/* Form actions */}
        <div
          className="
                        flex
                        flex-wrap
                        justify-end
                        gap-3
                        border-t
                        border-slate-100
                        pt-5
                    "
        >
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="
                            rounded-lg
                            border
                            border-slate-200
                            px-4
                            py-2.5
                            text-sm
                            font-medium
                            text-slate-700
                            hover:bg-slate-50
                            disabled:opacity-50
                        "
          >
            {t("Cancel")}
          </button>

          <button
            type="submit"
            disabled={busy}
            className="
                            inline-flex
                            items-center
                            justify-center
                            gap-2
                            rounded-lg
                            bg-brand-600
                            px-5
                            py-2.5
                            text-sm
                            font-medium
                            text-white
                            transition
                            hover:bg-brand-700
                            disabled:cursor-not-allowed
                            disabled:opacity-60
                        "
          >
            {busy ? (
              <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
            ) : (
              <Save size={17} aria-hidden="true" />
            )}

            {t(busy ? "Saving..." : isEditing ? "Update Product" : "Save Product")}
          </button>
        </div>
      </form>
      {recipeOpen && needsRecipe && (
        <RecipeConfigurationDialog
          businessId={businessId}
          initialRecipe={recipe}
          sellingPrice={form.sellingPrice}
          onCancel={() => setRecipeOpen(false)}
          onConfirm={(value) => {
            setRecipe(value);
            setRecipeOpen(false);
          }}
        />
      )}
    </dialog>
  );
}
