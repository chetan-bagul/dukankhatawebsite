// Calculate a live preview while the owner types. The server checks the entry before saving.

// Display-only calculations. The ledger always revalidates stock and prices.
import { toPaise } from "../operations/money.js";
import { estimatedServings, salesRevenue, collections, confirmedPayload } from "./unifiedDay.js";

const MAX_MONEY = 99999999999999;
const safeMoney = (amount) =>
  Number.isSafeInteger(amount) && amount >= 0 && amount <= MAX_MONEY ? amount : null;
const parseAmount = (value) => {
  try {
    return String(value ?? "").trim() ? toPaise(value) : 0;
  } catch {
    return null;
  }
};
const addAmounts = (...amounts) =>
  amounts.some((n) => n === null) ? null : safeMoney(amounts.reduce((sum, n) => sum + n, 0));
// Batch products convert jars to servings. For individual items the quantity itself is the serving count.
export function quickLine(product, item = {}) {
  const raw = String(item.quantity ?? "").trim();
  const batch = product.trackingType === "BATCH_BASED";
  const quantity = raw === "" ? 0 : Number(raw);
  const validQuantity =
    (!raw || (batch ? /^\d+(?:\.\d{1,3})?$/ : /^\d+$/).test(raw)) &&
    Number.isFinite(quantity) &&
    quantity >= 0 &&
    quantity <= 1000000;
  const price = parseAmount(product.sellingPrice);
  const hasRecipe = !batch || product.recipeVersion != null;
  if (!validQuantity || price === null || (!hasRecipe && quantity > 0))
    return { quantity, servings: null, amount: null, price };
  let servings = batch ? estimatedServings(product, quantity) : quantity;
  if (batch && quantity > 0 && String(item.actualServings ?? "").trim() !== "") {
    const actual = String(item.actualServings).trim();
    if (!/^\d+$/.test(actual) || Number(actual) > 1000000000)
      return { quantity, servings: null, amount: null, price };
    servings = Number(actual);
  }
  return {
    quantity,
    servings: Number.isSafeInteger(servings) && servings >= 0 ? servings : null,
    amount: safeMoney(price * servings),
    price,
  };
}
// Credit given belongs to sales. Collecting a previous debt changes collections without creating a second sale.
export function quickSummary(form, products, creditLedger = null) {
  const lines = Object.fromEntries(
    products.map((p) => [p.id, quickLine(p, form.quantities[p.id])]),
  );
  const expected = addAmounts(...Object.values(lines).map((line) => line.amount));
  const cash = parseAmount(form.cash),
    upi = parseAmount(form.upi),
    creditGiven = creditLedger
      ? safeMoney(Number(creditLedger.creditGivenPaise))
      : parseAmount(form.creditGiven),
    creditReceived = creditLedger
      ? safeMoney(Number(creditLedger.creditReceivedPaise))
      : parseAmount(form.creditReceived);
  const cashAdvance = creditLedger ? safeMoney(Number(creditLedger.cashAdvancePaise)) : 0;
  const validSales = [cash, upi, creditGiven].every((v) => v !== null);
  const validCollection = [cash, upi, creditReceived].every((v) => v !== null);
  const reported = validSales ? safeMoney(salesRevenue(cash, upi, creditGiven)) : null;
  const collected = validCollection ? safeMoney(collections(cash, upi, creditReceived)) : null;
  return {
    lines,
    expected,
    reported,
    collected,
    cash,
    upi,
    creditGiven,
    creditReceived,
    cashAdvance,
    netCollection: collected === null || cashAdvance === null ? null : collected - cashAdvance,
    difference: expected === null || reported === null ? null : reported - expected,
  };
}
export function stepQuantity(value, delta, fractional) {
  const numeric = Number(value || 0);
  const safe = Number.isFinite(numeric) ? numeric : 0;
  const next = Math.min(1000000, Math.max(0, safe + delta));
  return String(fractional ? Math.round(next * 1000) / 1000 : Math.round(next));
}
// Never silently accept a preview for a newer revision or recipe than the user reviewed.
export function quickSavePayload(request, preview) {
  if (preview?.revision !== request.expectedDailyRevision)
    throw new Error("Day has changed. Preview again; enter only additional quantities.");
  if (
    request.production.some(
      (line) =>
        !preview.production?.some(
          (p) => p.productId === line.productId && p.recipeVersion === line.expectedRecipeVersion,
        ),
    )
  ) {
    throw new Error("Recipe changed. Refresh and review your entry.");
  }
  return confirmedPayload(request, preview);
}
