// Build the day request from form fields and product quantities. Keep request identifiers
// stable during retries.

import { toPaise } from "../operations/money.js";

export const blankEntry = (date) => ({
  date,
  cash: "",
  upi: "",
  creditGiven: "",
  creditReceived: "",
  notes: "",
  quantities: {},
});
const decimal = (value) => {
  const text = String(value ?? "").trim();
  if (!text) return 0;
  if (!/^\d+(?:\.\d{1,3})?$/.test(text))
    throw new Error("Use a positive quantity with up to three decimals.");
  const n = Number(text);
  if (!Number.isFinite(n) || n > 1000000) throw new Error("Quantity out of range");
  return n;
};
const optionalWhole = (value) => {
  if (value === undefined || value === null || String(value).trim() === "") return null;
  const text = String(value).trim();
  if (!/^\d+$/.test(text) || !Number.isSafeInteger(Number(text)) || Number(text) > 1000000000)
    throw new Error("Enter valid whole servings.");
  return Number(text);
};
export function entryPayload(form, products, requestId, revision = 0, creditLedger = null) {
  if (!form.date) throw new Error("Choose the business date.");
  const production = [],
    sales = [];
  for (const p of products) {
    const item = form.quantities[p.id] || {};
    const quantity = decimal(item.quantity);
    if (!quantity) {
      if (item.actualServings || item.actualSoldServings)
        throw new Error("Enter batch count before servings.");
      continue;
    }
    if (p.trackingType === "BATCH_BASED") {
      if (p.recipeVersion == null) throw new Error("Configure a recipe first.");
      const actualServings = optionalWhole(item.actualServings),
        actualSoldServings = optionalWhole(item.actualSoldServings);
      if (
        actualSoldServings !== null &&
        (actualServings === null || actualSoldServings > actualServings)
      )
        throw new Error("Sold servings require actual yield and cannot exceed it.");
      production.push({
        productId: p.id,
        batchCount: quantity,
        actualServings,
        actualSoldServings,
        expectedRecipeVersion: p.recipeVersion,
      });
    } else {
      if (!Number.isSafeInteger(quantity)) throw new Error("Sold quantity must be a whole number.");
      sales.push({ productId: p.id, quantity });
    }
  }
  const money = (v) => (String(v ?? "").trim() ? toPaise(v) : 0);
  const result = {
    requestId,
    businessDate: form.date,
    expectedDailyRevision: revision,
    production,
    sales,
    cashPaise: money(form.cash),
    upiPaise: money(form.upi),
    creditGivenPaise: creditLedger
      ? Number(creditLedger.creditGivenPaise)
      : money(form.creditGiven),
    creditReceivedPaise: creditLedger
      ? Number(creditLedger.creditReceivedPaise)
      : money(form.creditReceived),
    notes: form.notes,
  };
  if (creditLedger) {
    if (
      !/^[a-f0-9]{64}$/.test(creditLedger.token || "") ||
      ![
        result.creditGivenPaise,
        result.creditReceivedPaise,
        Number(creditLedger.cashAdvancePaise),
      ].every((n) => Number.isSafeInteger(n) && n >= 0)
    )
      throw new Error("Refresh Day Entry to load customer credit.");
    result.creditLedgerToken = creditLedger.token;
  }
  if (
    !production.length &&
    !sales.length &&
    !result.cashPaise &&
    !result.upiPaise &&
    !result.creditGivenPaise &&
    !result.creditReceivedPaise &&
    !Number(creditLedger?.cashAdvancePaise || 0)
  )
    throw new Error("Add production, sales or collections.");
  return result;
}
export function confirmedPayload(payload, preview) {
  if (!preview?.sufficientStock) throw new Error("Insufficient stock");
  return {
    ...payload,
    expectedDailyRevision: preview.revision,
    production: payload.production.map((line) => {
      const match = preview.production.find((p) => p.productId === line.productId);
      if (!match) throw new Error("Preview production before confirming.");
      return { ...line, expectedRecipeVersion: match.recipeVersion };
    }),
  };
}
export function estimatedServings(product, quantity) {
  if (!product.recipeVersion) return 0;
  const q = Number(quantity);
  if (!Number.isFinite(q) || q <= 0) return 0;
  // Quantities and recipe volume measurements are limited to three decimal
  // places; integer arithmetic matches PostgreSQL/Java flooring exactly.
  const milli = (value) => Math.round(Number(value) * 1000);
  const qMilli = milli(q);
  if (!Number.isSafeInteger(qMilli) || qMilli <= 0) return 0;
  if (product.batchCalculationMode === "COMBINED_VOLUME") {
    const usable = milli(product.usableOutputVolumeMl),
      serving = milli(product.servingSizeMl);
    if (
      !Number.isSafeInteger(usable) ||
      !Number.isSafeInteger(serving) ||
      usable <= 0 ||
      serving <= 0
    )
      return NaN;
    return Number((BigInt(usable) * BigInt(qMilli)) / (BigInt(serving) * 1000n));
  }
  const servings = Number(product.servingsPerBatch);
  if (!Number.isSafeInteger(servings) || servings <= 0) return NaN;
  return Number((BigInt(servings) * BigInt(qMilli)) / 1000n);
}
export function salesRevenue(cash, upi, creditGiven) {
  return cash + upi + creditGiven;
}
export function collections(cash, upi, creditReceived) {
  return cash + upi + creditReceived;
}
export function pendingKey(owner, business) {
  return `dukankhata.owner.${owner}.business.${business}.pendingDayEntry.v1`;
}
