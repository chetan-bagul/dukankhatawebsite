// Prepare ingredient values for display and editing.

// Use the ingredient catalog as the source of truth for tracking flags;
// the ordinary ingredient DTO intentionally does not expose this property.
export function mergeIngredients(ingredients, catalog, stock) {
  const flags = new Map(catalog.ingredients.map((x) => [String(x.id), x.inventoryTrackingEnabled]));
  const stocks = new Map(stock.map((x) => [String(x.ingredientId), x]));
  return ingredients.map((x) => ({
    ...x,
    tracked: x.active ? flags.get(String(x.id)) === true : false,
    trackingKnown: !x.active || flags.has(String(x.id)),
    stock: stocks.get(String(x.id)) ?? null,
    packages: catalog.packages.filter((p) => String(p.ingredientId) === String(x.id)),
  }));
}
export function filterIngredients(rows, query, filter) {
  const needle = query.trim().toLocaleLowerCase();
  return rows.filter(
    (x) =>
      x.name.toLocaleLowerCase().includes(needle) &&
      (filter === "archived"
        ? !x.active
        : x.active &&
          (filter === "all" || (filter === "tracked" ? x.tracked : x.trackingKnown && !x.tracked))),
  );
}
export function displayStock(quantity, unit) {
  if (quantity == null || !Number.isFinite(Number(quantity))) return null;
  const useLarge = (unit === "ML" || unit === "GRAM") && Math.abs(Number(quantity)) >= 1000;
  return {
    quantity: Number(quantity) / (useLarge ? 1000 : 1),
    unit: useLarge
      ? unit === "ML"
        ? "Litre"
        : "kg"
      : unit === "ML"
        ? "ml"
        : unit === "GRAM"
          ? "g"
          : "pcs",
  };
}
export function packagePayload(name, quantity, base) {
  const value = String(quantity).trim();
  if (
    !name.trim() ||
    !/^\d{1,11}(?:\.\d{1,3})?$/.test(value) ||
    Number(value) <= 0 ||
    (base === "PIECE" && Number(value) % 1 !== 0)
  )
    throw new Error("Enter a valid package name and quantity.");
  return { packageName: name.trim(), quantityPerPackage: Number(value) };
}
export async function loadIngredientInventory(get, items, signal) {
  const [ingredients, catalog, first] = await Promise.all([
    get("ingredients", signal),
    get("purchases/catalog", signal),
    items({ itemType: "INGREDIENT", page: 0, size: 100 }, signal),
  ]);
  if (
    !Array.isArray(ingredients) ||
    !Array.isArray(catalog.ingredients) ||
    !Array.isArray(catalog.packages) ||
    !Array.isArray(first.content)
  )
    throw new Error("Unable to load ingredients");
  const stock = [...first.content];
  for (let page = 1; page < first.totalPages; page++) {
    signal?.throwIfAborted();
    const next = await items({ itemType: "INGREDIENT", page, size: 100 }, signal);
    stock.push(...next.content);
  }
  return mergeIngredients(ingredients, catalog, stock);
}
