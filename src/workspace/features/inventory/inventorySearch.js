// Match the search text against inventory fields.

// The inventory API supports filters and pagination, not text search.
// Search all filtered records instead of incorrectly searching only the current page.
export async function searchInventory(fetchPage, params, search, signal) {
  const term = search.trim().toLocaleLowerCase();
  if (!term) return fetchPage(params, signal);
  const first = await fetchPage({ ...params, page: 0, size: 100 }, signal);
  if (!Number.isSafeInteger(first.totalPages) || first.totalPages < 0 || first.totalPages > 100)
    throw new Error("Too many inventory records. Narrow the filters.");
  const rows = new Map(first.content.map((row) => [row.id, row]));
  for (let index = 1; index < first.totalPages; index += 1) {
    signal?.throwIfAborted();
    const next = await fetchPage({ ...params, page: index, size: 100 }, signal);
    for (const row of next.content) rows.set(row.id, row);
  }
  const filtered = [...rows.values()].filter((row) =>
    String(row.itemName ?? "")
      .toLocaleLowerCase()
      .includes(term),
  );
  return {
    content: filtered.slice(params.page * params.size, (params.page + 1) * params.size),
    totalElements: filtered.length,
    totalPages: Math.ceil(filtered.length / params.size),
    page: params.page,
    size: params.size,
  };
}
