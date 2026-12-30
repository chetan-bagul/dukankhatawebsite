// Derive the visible slice from the current page and record count.

import { useState } from "react";

export function usePagination(total, pageSize = 25) {
  const [requestedPage, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.max(1, Math.min(requestedPage, pageCount));
  if (page !== requestedPage) setPage(page);

  const start = (page - 1) * pageSize;
  const end = Math.min(start + pageSize, total);
  return { page, pageCount, start, end, total, setPage };
}
