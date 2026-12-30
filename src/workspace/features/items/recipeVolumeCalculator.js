// Convert liquid quantities to a common unit before calculating recipe output.

// Convert ingredient quantities into their base measurement before summing liquids.
export function normalizedQuantity(row) {
  const quantity = Number(row.quantity);
  const factor =
    row.measurementUnit === "PACKAGE"
      ? Number(row.quantityPerPackage)
      : ["LITRE", "KILOGRAM"].includes(row.measurementUnit)
        ? 1000
        : 1;
  return Number.isFinite(quantity * factor) && quantity > 0 && factor > 0 ? quantity * factor : 0;
}

export function totalLiquidVolume(rows, ingredients) {
  return (
    Math.round(
      rows.reduce((total, row) => {
        const baseUnit =
          ingredients.find((item) => String(item.id) === String(row.ingredientId))?.baseUnit ??
          row.baseUnit;
        return total + (baseUnit === "ML" ? normalizedQuantity(row) : 0);
      }, 0) * 1000,
    ) / 1000
  );
}

export function calculateVolumeOutput(volume, size, loss, lossValue) {
  const value = Number(lossValue);
  const usable =
    loss === "FIXED_VOLUME"
      ? volume - value
      : loss === "PERCENTAGE"
        ? volume * (1 - value / 100)
        : loss === "MANUAL_OUTPUT"
          ? value
          : volume;
  const valid =
    Number.isFinite(usable) &&
    usable > 0 &&
    volume > 0 &&
    Number(size) > 0 &&
    Number.isFinite(Number(size));
  const count = valid ? Math.floor(usable / Number(size)) : 0;
  return { usable, count, remaining: valid ? Math.max(0, usable - count * Number(size)) : 0 };
}
