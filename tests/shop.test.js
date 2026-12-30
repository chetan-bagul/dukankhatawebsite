// Run these small examples with node --test. They need no shop account or server.
import test from "node:test";
import assert from "node:assert/strict";
import { toPaise } from "../src/workspace/features/operations/money.js";
import { salesRevenue, collections } from "../src/workspace/features/day-entry/unifiedDay.js";
import { totalLiquidVolume } from "../src/workspace/features/items/recipeVolumeCalculator.js";
import { productionTotals } from "../src/workspace/features/production/productionModel.js";
import { overviewRow } from "../src/workspace/features/dashboard/overviewRow.js";

test("Convert typed rupees to integer paise and reject fractional paise", () => {
  assert.equal(toPaise("15.50"), 1550);
  assert.throws(() => toPaise("15.501"));
});

test("A credit sale and a debt repayment affect different totals", () => {
  const cash = toPaise("100");
  const upi = toPaise("200");
  assert.equal(salesRevenue(cash, upi, toPaise("50")), 35000);
  assert.equal(collections(cash, upi, toPaise("20")), 32000);
});

test("Count milk and water in millilitres and leave dry ingredients out", () => {
  const ingredients = [
    { quantity: "1.5", measurementUnit: "LITRE", baseUnit: "ML" },
    { quantity: "750", measurementUnit: "ML", baseUnit: "ML" },
    { quantity: "10", measurementUnit: "GRAM", baseUnit: "GRAM" },
  ];
  assert.equal(totalLiquidVolume(ingredients, []), 2250);
});

test("An unknown cost stays unknown and cancelled batches stay out of totals", () => {
  const totals = productionTotals([
    { status: "ACTIVE", batchCount: 1, totalCostPaise: 1000, estimatedServings: 36 },
    { status: "ACTIVE", batchCount: 2, totalCostPaise: null, actualServings: 70 },
    { status: "CANCELLED", batchCount: 4, totalCostPaise: 5000 },
  ]);
  assert.equal(totals.batches, 3);
  assert.equal(totals.servings, 106);
  assert.equal(totals.cost, null);
});

test("Overview subtracts each group of expenses once", () => {
  const row = overviewRow({
    sales: 20000, cash: 20000, upi: 0, bank: 0, given: 0, recovery: 0,
    collections: 20000,
    operating: 800,
    purchases: 2000,
    unclassified: 100,
  });
  assert.equal(row.expenses, 2900);
  assert.equal(row.net, 17100);
});
