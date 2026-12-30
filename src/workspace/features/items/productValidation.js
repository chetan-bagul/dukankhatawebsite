// Check product inputs before sending a create or update request.

export const PRODUCT_TYPES = {
  BATCH_BASED: "BATCH_BASED",
  QUANTITY_BASED: "QUANTITY_BASED",
};

// Prepare initial form values
export function getInitialProductForm(product) {
  return {
    inventoryPolicy:
      product?.trackingType === "QUANTITY_BASED"
        ? (product.inventoryPolicy ?? "PRODUCT_STOCK")
        : "PRODUCT_STOCK",
    estimatedUnitCost: product?.estimatedUnitCost ?? "",
    cupIngredients: product?.cupIngredients ?? {},
    name: product?.name ?? "",

    trackingType: product?.trackingType ?? PRODUCT_TYPES.BATCH_BASED,

    sellingUnit: product?.sellingUnit ?? "Glass",

    sellingPrice: product?.sellingPrice == null ? "" : String(product.sellingPrice),
  };
}

// Validate product form
export function validateProductForm(form) {
  const errors = {};

  const name = form.name.trim();

  const sellingUnit = form.sellingUnit.trim();

  const sellingPrice = String(form.sellingPrice).trim();

  // Product name validation
  if (!name) {
    errors.name = "Product name is required";
  } else if (name.length > 150) {
    errors.name = "Product name must not exceed 150 characters";
  }

  // Tracking type validation
  if (!Object.values(PRODUCT_TYPES).includes(form.trackingType)) {
    errors.trackingType = "Product tracking type is required";
  }

  // Selling unit validation
  if (!sellingUnit) {
    errors.sellingUnit = "Selling unit is required";
  } else if (sellingUnit.length > 50) {
    errors.sellingUnit = "Selling unit must not exceed 50 characters";
  }

  // Selling price validation
  if (!sellingPrice) {
    errors.sellingPrice = "Selling price is required";
  } else if (!/^\d{1,10}(\.\d{1,2})?$/.test(sellingPrice)) {
    errors.sellingPrice = "Selling price must have up to 10 integer digits and 2 decimal places";
  } else if (Number(sellingPrice) < 0.01) {
    errors.sellingPrice = "Selling price must be at least 0.01";
  }

  if (form.trackingType === "QUANTITY_BASED") {
    if (
      form.inventoryPolicy === "RECIPE_BASED" &&
      !Object.values(form.cupIngredients).some((v) => Number(v) > 0)
    )
      errors.inventoryPolicy = "Enter at least one ingredient amount";
    if (
      form.inventoryPolicy === "NO_TRACKING" &&
      form.estimatedUnitCost !== "" &&
      (!/^\d{1,10}(\.\d{1,2})?$/.test(form.estimatedUnitCost) ||
        Number(form.estimatedUnitCost) <= 0)
    )
      errors.inventoryPolicy = "Enter a positive cost or leave blank";
  }
  return errors;
}

// Prepare API request data
export function prepareProductForm(form, isEditing) {
  const product = {
    name: form.name.trim(),

    sellingUnit: form.sellingUnit.trim(),

    sellingPrice: Number(form.sellingPrice),
  };

  if (!isEditing) {
    product.trackingType = form.trackingType;
  }

  if (form.trackingType === "QUANTITY_BASED" && form.inventoryPolicy) {
    product.inventoryPolicy = form.inventoryPolicy;
    if (form.inventoryPolicy === "NO_TRACKING" && form.estimatedUnitCost !== "")
      product.estimatedUnitCost = Number(form.estimatedUnitCost);
    if (form.inventoryPolicy === "RECIPE_BASED")
      product.cupIngredients = Object.fromEntries(
        Object.entries(form.cupIngredients)
          .filter(([, v]) => v !== "")
          .map(([id, v]) => [id, Number(v)]),
      );
  }
  return product;
}

// Extract backend field validation errors
export function getProductFieldErrors(error) {
  const response = error.response?.data;

  if (
    error.response?.status !== 400 ||
    response?.message !== "Validation failed" ||
    !response.data ||
    typeof response.data !== "object"
  ) {
    return {};
  }

  const errors = {};

  const fields = ["name", "trackingType", "sellingUnit", "sellingPrice"];

  fields.forEach((field) => {
    if (typeof response.data[field] === "string") {
      errors[field] = response.data[field];
    }
  });

  return errors;
}
