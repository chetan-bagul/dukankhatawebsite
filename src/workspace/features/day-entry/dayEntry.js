// Calculate and store older browser entries. The server-backed form uses quickDay and
// unifiedDay.

import { toPaise } from "../../lib/money";
import { today } from "../../lib/reportDates";

export const collectionFields = [
  ["cash", "Cash Received"],
  ["upi", "UPI Received"],
  ["credit", "Credit Sales"],
  ["expenses", "Expenses"],
];

export function dayEntryForm(entry) {
  return {
    date: entry?.date ?? today(),
    cash: String(entry?.cash ?? ""),
    upi: String(entry?.upi ?? ""),
    credit: String(entry?.credit ?? ""),
    expenses: String(entry?.expenses ?? ""),
    notes: entry?.notes ?? "",
  };
}

export function entryQuantities(entry) {
  return Object.fromEntries(
    (entry?.items ?? []).map(({ id, quantity }) => [id, String(quantity ?? "")]),
  );
}

export function editDayEntryPath(id) {
  return `/day-entry?edit=${encodeURIComponent(id)}`;
}

export function calculateDayEntry(form, quantities, catalog, savedEntry) {
  const savedItems = savedEntry?.items ?? [];
  const savedIds = new Set(savedItems.map(({ id }) => id));
  // Saved lines carry the prices that applied when the entry was created.
  const items = [...savedItems, ...catalog.filter(({ id }) => !savedIds.has(id))];
  const lines = items.map((item) => {
    const quantity = Number(quantities[item.id] || 0);
    return { ...item, quantity, amount: (toPaise(item.price) * quantity) / 100 };
  });
  const expected = lines.reduce((sum, line) => sum + toPaise(line.amount), 0);
  const cash = toPaise(form.cash);
  const upi = toPaise(form.upi);
  const credit = toPaise(form.credit);
  const expenses = toPaise(form.expenses);
  const collection = cash + upi;
  const actual = collection + credit + expenses;

  return {
    lines,
    cash,
    upi,
    credit,
    expenses,
    collection,
    expected,
    actual,
    difference: actual - expected,
    net: collection - expenses,
  };
}

export function buildDayEntry(form, totals, savedEntry) {
  const { lines, cash, upi, credit, expenses, collection, expected, actual, difference, net } =
    totals;
  if (!lines.length && !savedEntry) throw new Error("Add items first.");
  if (
    !form.date ||
    lines.some(({ quantity }) => !Number.isSafeInteger(quantity) || quantity < 0) ||
    [cash, upi, credit, expenses, expected, actual].some(
      (value) => !Number.isSafeInteger(value) || value < 0,
    )
  ) {
    throw new Error("Enter valid quantities and amounts.");
  }

  return {
    ...savedEntry,
    id: savedEntry?.id ?? crypto.randomUUID(),
    date: form.date,
    items: lines,
    cash: cash / 100,
    upi: upi / 100,
    credit: credit / 100,
    expenses: expenses / 100,
    expectedSales: expected / 100,
    actualSales: actual / 100,
    totalSales: actual / 100,
    totalCollection: collection / 100,
    difference: difference / 100,
    netCollection: net / 100,
    notes: form.notes,
  };
}

export function saveDayEntry(records, entry, original) {
  if (
    original &&
    JSON.stringify(records.find(({ id }) => id === original.id)) !== JSON.stringify(original)
  ) {
    throw new Error("This entry changed after you opened it. Reset or reopen it before saving.");
  }
  if (records.some(({ date, id }) => date === entry.date && id !== original?.id)) {
    throw new Error("An entry already exists for this date.");
  }
  return original
    ? records.map((record) => (record.id === entry.id ? entry : record))
    : [...records, entry];
}
