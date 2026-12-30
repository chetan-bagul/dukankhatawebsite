// Describe the direction and size of a stock movement.

import { units } from "./inventoryService";

// The API can send negative outflows. Apply the direction exactly once.
export function movementChange(row, t, number) {
  if (row.quantity == null || !Number.isFinite(Number(row.quantity))) return "—";
  const amount = Math.abs(Number(row.quantity));
  const sign = amount === 0 ? "" : row.stockIn ? "+" : "−";
  return sign + number(amount) + " " + t(units[row.baseUnit] ?? row.baseUnit);
}
