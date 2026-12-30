import test from "node:test";
import assert from "node:assert/strict";
import { pendingOperationKey, reservePending, readPending, shouldClearRejected, clearPending, requireSavedRecord } from "../src/workspace/lib/transactionSafety.js";
import { validateApiResponse, validUser } from "../src/lib/apiResponse.js";
import { overviewRow } from "../src/workspace/features/dashboard/overviewRow.js";
import { outstandingPurchases } from "../src/workspace/features/purchases/purchaseQueries.js";
import { searchInventory } from "../src/workspace/features/inventory/inventorySearch.js";
function memoryStorage() {
  const data = new Map();
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: (key) => data.delete(key) };
}
test("Exact expense payload including expectedVersion and nested ID survives reload", () => {
  const storage = memoryStorage();
  const key = pendingOperationKey(1, 20, "expenses");
  const entry = { path: "expenses/13", method: "put", kind: "save", payload: { requestId: "same", expectedVersion: 3, amountPaise: 200 } };
  assert.equal(reservePending(storage, key, entry), false);
  const restored = readPending(storage, key);
  assert.deepEqual(restored, entry);
  assert.equal(reservePending(storage, key, restored), true);
  assert.throws(() => reservePending(storage, key, { ...entry, payload: { ...entry.payload, amountPaise: 400 } }));
  assert.equal(readPending(storage, pendingOperationKey(2, 20, "expenses")), null);
  assert.equal(readPending(storage, pendingOperationKey(1, 21, "expenses")), null);
  clearPending(storage, key);
  assert.equal(readPending(storage, key), null);
});
test("Unknown results, expirations and throttling never discard an existing request ID", () => {
  for (const status of [undefined, 401, 403, 429, 500, 503]) assert.equal(shouldClearRejected(status, false), false);
  for (const status of [400, 404, 409, 422]) {
    assert.equal(shouldClearRejected(status, false), true);
    assert.equal(shouldClearRejected(status, true), false);
  }
});
test("Invalid or unavailable journal cannot be overwritten", () => {
  const storage = memoryStorage();
  storage.setItem("key", "{invalid");
  assert.throws(() => reservePending(storage, "key", { requestId: "x" }));
  assert.throws(() => reservePending({ getItem: () => null, setItem() { throw new Error("full"); } }, "key", {}));
});
test("API response cannot silently return HTML or a failure envelope", () => {
  assert.equal(validateApiResponse({ success: true, data: null }), null);
  assert.deepEqual(validateApiResponse({ success: true, data: [1] }), [1]);
  for (const bad of ["<html>", {}, null, { success: true }, { success: false, data: null }])
    assert.throws(() => validateApiResponse(bad));
  assert.throws(() => validUser({ id: 1 }));
  assert.equal(validUser({ id: 2, name: "Owner", email: "owner@example.invalid" }).id, 2);
});
test("Unconfirmed writes and missing financial fields fail closed", () => {
  assert.throws(() => requireSavedRecord({}));
  assert.equal(requireSavedRecord({ id: 13 }).id, 13);
  assert.throws(() => overviewRow({ collections: 100, operating: 20, purchases: 10 }));
  const row = { sales: 100, cash: 100, upi: 0, bank: 0, given: 0, recovery: 0, collections: 100, operating: 20, purchases: 10, unclassified: 0 };
  assert.equal(overviewRow(row).net, 70);
  assert.throws(() => overviewRow({ ...row, unclassified: null }));
});
test("Incomplete purchase data is not represented as a zero or partial total", async () => {
  await assert.rejects(() => outstandingPurchases(async () => ({ content: [], totalElements: 1 })));
  await assert.rejects(() => outstandingPurchases(async () => ({ content: [{ id: 1, outstandingPaise: null }], totalElements: 1 })));
  assert.equal(await outstandingPurchases(async () => ({ content: [{ id: 1, outstandingPaise: 300 }], totalElements: 1 })), 300);
});
test("Inventory search does not scan an unbounded number of pages", async () => {
  let requests = 0;
  await assert.rejects(() => searchInventory(async () => { requests++; return { content: [], totalPages: 101 }; }, { page: 0, size: 10 }, "tea"));
  assert.equal(requests, 1);
});
