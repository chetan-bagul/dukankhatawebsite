// Load purchase data using the selected shop and query parameters.

import { outstandingSum, purchasePaymentStatus } from "./purchaseModel.js";
export async function outstandingPurchases(get) {
  const all = [],
    size = 100;
  for (let page = 0; page < 100; page++) {
    const result = await get(
      `expenses?categoryType=INVENTORY_PURCHASE&paymentStatus=OUTSTANDING&status=ACTIVE&page=${page}&size=${size}`,
    );
    if (!Array.isArray(result.content) || !Number.isSafeInteger(Number(result.totalElements)))
      throw new Error("Invalid outstanding total.");
    all.push(...result.content);
    if ((page + 1) * size >= Number(result.totalElements)) {
      if (all.length < Number(result.totalElements)) throw new Error("Invalid outstanding total.");
      return outstandingSum(all);
    }
    if (!result.content.length) throw new Error("Invalid outstanding total.");
  }
  throw new Error("Invalid outstanding total.");
}
export async function purchasePage(get, page, filters) {
  const query = new URLSearchParams({ page: String(page), size: "10" });
  if (filters.from) query.set("from", filters.from);
  if (filters.to) query.set("to", filters.to);
  const data = await get("purchases?" + query);
  const details = await Promise.allSettled(data.content.map((row) => get("purchases/" + row.id)));
  return {
    ...data,
    content: data.content.map((row, i) =>
      details[i].status === "fulfilled" ? { ...row, detail: details[i].value } : row,
    ),
  };
}
export async function purchaseMetrics(get, date) {
  const month = date.slice(0, 7) + "-01";
  const outcomes = await Promise.allSettled([
    get(`expenses/summary?from=${date}&to=${date}`).then((x) => x.purchasePaise == null ? NaN : Number(x.purchasePaise)),
    get(`expenses/summary?from=${month}&to=${date}`).then((x) => x.purchasePaise == null ? NaN : Number(x.purchasePaise)),
    outstandingPurchases(get),
  ]);
  return outcomes.map((x) =>
    x.status === "fulfilled" && Number.isSafeInteger(x.value) && x.value >= 0 ? x.value : null,
  );
}

// The existing list API only supports dates. Fetch additional pages only
// while a local search or payment filter is active, once per date range.
export async function loadPurchaseRange(get, filters, signal) {
  const query = new URLSearchParams({ page: "0", size: "10" });
  if (filters.from) query.set("from", filters.from);
  if (filters.to) query.set("to", filters.to);
  const content = [];
  let incomplete = false;
  for (let page = 0; ; page++) {
    if (page >= 100) throw new Error("Choose a shorter date range.");
    signal.throwIfAborted();
    query.set("page", String(page));
    const batch = await get("purchases?" + query);
    for (let index = 0; index < batch.content.length; index += 8) {
      signal.throwIfAborted();
      const group = batch.content.slice(index, index + 8);
      const details = await Promise.allSettled(group.map((row) => get("purchases/" + row.id)));
      signal.throwIfAborted();
      group.forEach((row, i) => {
        if (details[i].status === "fulfilled") content.push({ ...row, detail: details[i].value });
        else {
          incomplete = true;
          content.push(row);
        }
      });
    }
    if (
      !batch.content.length ||
      content.length >= Number(batch.totalElements) ||
      page + 1 >= Number(batch.totalPages) ||
      batch.last === true
    )
      break;
    if (batch.totalElements == null && batch.totalPages == null && batch.last == null) break;
  }
  return { content, incomplete };
}

export function filterPurchaseRange(range, filters, page) {
  const query = (filters.search || "").trim().toLowerCase();
  const matches = range.content.filter((row) => {
    const expense = row.detail?.expense ?? row.expense;
    if (filters.status && purchasePaymentStatus({ ...row, expense }) !== filters.status)
      return false;
    return (
      !query ||
      [
        row.supplierName,
        row.invoiceNumber,
        row.detail?.supplierName,
        row.detail?.invoiceNumber,
        ...(row.detail?.items ?? row.items ?? []).map((item) => item.itemName),
      ].some((value) => value?.toLowerCase().includes(query))
    );
  });
  return {
    content: matches.slice(page * 10, page * 10 + 10),
    totalElements: matches.length,
    incomplete: range.incomplete,
  };
}
