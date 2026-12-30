// Prepare purchase lines and amounts for the purchase workflow.

import { toPaise } from "../operations/money.js";
const LIMIT = 99999999999999;
export const paymentLabels = {
  CASH: "Cash",
  UPI: "UPI",
  CARD: "Card",
  BANK_TRANSFER: "Bank transfer",
};
const methods = ["CASH", "UPI", "CARD", "BANK_TRANSFER"];
export const blankPurchaseLine = (id) => ({
  id,
  itemKey: "",
  quantity: "",
  unit: "",
  packageId: "",
  total: "",
});
export const newPurchase = (date) => ({
  date,
  supplierName: "",
  invoiceNumber: "",
  notes: "",
  paymentStatus: "PAID",
  payment: "",
  method: "CASH",
  lines: [blankPurchaseLine(1)],
});
export function catalogOptions(catalog) {
  return [
    ...(catalog?.ingredients || []).map((x) => ({
      ...x,
      itemKey: "INGREDIENT:" + x.id,
      itemType: "INGREDIENT",
      tracked: x.inventoryTrackingEnabled === true,
    })),
    ...(catalog?.products || [])
      .filter((x) => x.trackingType === "QUANTITY_BASED")
      .map((x) => ({
        ...x,
        itemKey: "PRODUCT:" + x.id,
        itemType: "PRODUCT",
        baseUnit: "PIECE",
        tracked: true,
      })),
  ];
}
export const preferredUnit = (base) => ({ ML: "LITRE", GRAM: "KG", PIECE: "PIECE" })[base] || "";
export const packagesFor = (catalog, item) =>
  (catalog?.packages || []).filter(
    (p) =>
      item?.itemType === "INGREDIENT" &&
      String(p.ingredientId) === String(item.id) &&
      p.baseUnit === item.baseUnit,
  );
export function compatibleUnits(catalog, item) {
  if (!item) return [];
  const units =
    item.baseUnit === "ML"
      ? ["LITRE", "ML"]
      : item.baseUnit === "GRAM"
        ? ["KG", "GRAM"]
        : item.baseUnit === "PIECE"
          ? ["PIECE"]
          : [];
  return packagesFor(catalog, item).length ? [...units, "PACKAGE"] : units;
}
export function selectPurchaseItem(line, item) {
  return {
    ...line,
    itemKey: item?.itemKey || "",
    unit: preferredUnit(item?.baseUnit),
    packageId: "",
    quantity: "",
    total: "",
  };
}
export function amount(value, emptyZero = false) {
  if (emptyZero && String(value ?? "").trim() === "") return 0;
  try {
    return toPaise(value);
  } catch {
    return null;
  }
}
export function purchaseTotals(form) {
  const costs = form.lines.map((l) => amount(l.total, true));
  const sum = costs.reduce((s, v) => s + (v ?? 0), 0);
  const total =
    costs.some((v) => v === null) || !Number.isSafeInteger(sum) || sum > LIMIT ? null : sum;
  const paid =
    form.paymentStatus === "PAID"
      ? total
      : form.paymentStatus === "UNPAID"
        ? 0
        : amount(form.payment, true);
  const outstanding = total === null || paid === null || paid > total ? null : total - paid;
  return { total, paid, outstanding };
}
export function costPerUnit(line) {
  const q = Number(line.quantity),
    cost = amount(line.total);
  return Number.isFinite(q) && q > 0 && cost !== null ? Math.round(cost / q) : null;
}
// Use thousandths for fractional purchase quantities. Monetary amounts use paise separately.
export function quantityMilli(raw) {
  const value = String(raw ?? "").trim();
  if (!/^\d{1,12}(?:\.\d{1,3})?$/.test(value)) throw new Error("Enter a valid purchase quantity.");
  const [whole, fraction = ""] = value.split(".");
  const result = BigInt(whole) * 1000n + BigInt(fraction.padEnd(3, "0"));
  if (result <= 0n) throw new Error("Enter a valid purchase quantity.");
  return result;
}
export function normalizedQuantity(line, item, catalog) {
  let milli = quantityMilli(line.quantity);
  if (!compatibleUnits(catalog, item).includes(line.unit))
    throw new Error("Select a compatible unit.");
  if (line.unit === "PACKAGE") {
    const pack = packagesFor(catalog, item).find((p) => String(p.id) === String(line.packageId));
    if (!pack) throw new Error("Select package");
    const product = milli * quantityMilli(pack.quantityPerPackage);
    if (product % 1000n !== 0n) throw new Error("Quantity cannot be stored exactly in base units");
    milli = product / 1000n;
  } else if (line.unit === "LITRE" || line.unit === "KG") milli *= 1000n;
  if (item.baseUnit === "PIECE" && milli % 1000n !== 0n)
    throw new Error("Sold quantity must be a whole number.");
  if (milli > 999999999999999999n) throw new Error("Quantity out of range");
  return milli;
}
// Validate the selected items and prepare the purchase and payment identifiers together.
export function buildPurchase(form, catalog, requestId, paymentId) {
  if (!form.date) throw new Error("Choose the business date.");
  if (!form.lines.length || form.lines.length > 100) throw new Error("Add items first.");
  const options = catalogOptions(catalog),
    seen = new Set();
  const untrackedKeys = form.lines
    .filter((l) => options.find((o) => o.itemKey === l.itemKey)?.tracked === false)
    .map((l) => l.itemKey)
    .sort()
    .join("|");
  if (untrackedKeys && form.expenseOnlyConfirmed !== untrackedKeys)
    throw new Error("I confirm expense-only purchase for untracked items.");
  const items = form.lines.map((line) => {
    const option = options.find((o) => o.itemKey === line.itemKey);
    if (!option) throw new Error("Select item");
    if (seen.has(line.itemKey)) throw new Error("Combine duplicate items into one purchase line");
    seen.add(line.itemKey);
    normalizedQuantity(line, option, catalog);
    const lineTotalPaise = amount(line.total);
    if (lineTotalPaise === null || lineTotalPaise <= 0)
      throw new Error("Enter a valid purchase cost.");
    return {
      itemType: option.itemType,
      itemId: Number(option.id),
      quantity: Number(line.quantity),
      unit: line.unit,
      packageId: line.unit === "PACKAGE" ? Number(line.packageId) : null,
      lineTotalPaise,
    };
  });
  const { total, paid } = purchaseTotals(form);
  if (total === null || total <= 0) throw new Error("Enter a valid purchase cost.");
  if (
    !["PAID", "PARTIAL", "UNPAID"].includes(form.paymentStatus) ||
    paid === null ||
    paid < 0 ||
    paid > total ||
    (form.paymentStatus === "PARTIAL" && (paid === 0 || paid === total))
  )
    throw new Error("Partial payment must be greater than zero and less than the total.");
  if (paid > 0 && !methods.includes(form.method)) throw new Error("Select a payment method.");
  return {
    requestId,
    purchaseDate: form.date,
    supplierName: form.supplierName.trim(),
    invoiceNumber: form.invoiceNumber.trim(),
    notes: form.notes.trim(),
    items,
    initialPayment:
      paid > 0
        ? {
            requestId: paymentId,
            amountPaise: paid,
            paymentMethod: form.method,
            paymentDate: form.date,
          }
        : null,
  };
}
export function purchasePaymentStatus(row) {
  if (row?.status === "CANCELLED") return "CANCELLED";
  const total = Number(row.totalPaise ?? row.expense?.amountPaise),
    paid = Number(row.expense?.paidPaise ?? row.paidPaise ?? 0);
  return paid >= total ? "PAID" : paid > 0 ? "PARTIAL" : "UNPAID";
}
export const purchasePendingKey = (owner, business) =>
  `dukankhata.owner.${owner}.business.${business}.pendingPurchase.v1`;
export function outstandingSum(expenses) {
  const unique = new Map(expenses.map((x) => [String(x.id), x]));
  return [...unique.values()].reduce((sum, x) => {
    const due = Number(x.outstandingPaise);
    if (x.outstandingPaise == null || !Number.isSafeInteger(due) || due < 0) throw new Error("Invalid outstanding total.");
    const next = sum + due;
    if (!Number.isSafeInteger(next)) throw new Error("Amount out of range");
    return next;
  }, 0);
}
export const definitiveFailure = (status) => [400, 404, 409, 422].includes(status);
