// Filter production records and total active batches while preserving missing cost
// information.

export const servings = (row) => row.actualServings ?? row.estimatedServings ?? null;
export function filterProduction(rows, search, status) {
  const term = search.trim().toLocaleLowerCase();
  return rows.filter(
    (row) =>
      (!status || row.status === status) &&
      (!term ||
        [row.productName, row.id, row.batchUnit].some((v) =>
          String(v ?? "")
            .toLocaleLowerCase()
            .includes(term),
        )),
  );
}
export function productionTotals(rows) {
  const active = rows.filter((row) => row.status === "ACTIVE");
  // If even one active batch has a missing amount, adding only the others would understate the total.
  const sum = (getter) =>
    active.some((row) => getter(row) == null || !Number.isFinite(Number(getter(row))))
      ? null
      : active.reduce((total, row) => total + Number(getter(row)), 0);
  return {
    batches: sum((r) => r.batchCount),
    servings: sum(servings),
    cost: sum((r) => r.totalCostPaise),
    revenue: sum((r) => r.estimatedRevenuePaise),
    profit: sum((r) => r.estimatedProfitPaise),
  };
}
// Read every page before computing period totals so later batches are included.
export async function loadProduction(get, from, to) {
  const rows = [];
  const size = 100;
  for (let page = 0; page < 100; page++) {
    const query = new URLSearchParams({ page: String(page), size: String(size) });
    if (from) query.set("from", from);
    if (to) query.set("to", to);
    const result = await get(`production?${query}`);
    if (!Array.isArray(result?.content) || !Number.isFinite(Number(result.totalElements)))
      throw new Error("Invalid production response");
    rows.push(...result.content);
    if ((page + 1) * size >= Number(result.totalElements)) return rows;
    if (!result.content.length) throw new Error("Incomplete production response");
  }
  throw new Error("Incomplete production response");
}
