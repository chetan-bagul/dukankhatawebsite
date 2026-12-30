// Adapt Part 23 financial fields (paise) to the existing overview components.
// Use the three expense categories once. Payments are not additional expenses.
// Net collection follows dashboardReport.js and is distinct from net cash flow.
export function overviewRow(row) {
  const fields = ["sales", "cash", "upi", "bank", "given", "recovery", "collections", "operating", "purchases", "unclassified"];
  if (!row || fields.some((field) => !Number.isSafeInteger(row[field])))
    throw new Error("Invalid financial response from the server.");
  const expenses = row.operating + row.purchases + row.unclassified;
  if (!Number.isSafeInteger(expenses) || !Number.isSafeInteger(row.collections - expenses))
    throw new Error("Invalid financial response from the server.");
  return {
    date: row.day,
    sales: row.sales,
    cash: row.cash,
    upi: row.upi,
    bank: row.bank,
    credit: row.given,
    recovery: row.recovery,
    collection: row.collections,
    expenses,
    net: row.collections - expenses,
  };
}
