import { useState } from "react";

export function usePagination(initialPageSize = 20) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const next = () => setPage((current) => current + 1);
  const previous = () => setPage((current) => Math.max(1, current - 1));
  const reset = () => setPage(1);

  return { page, pageSize, setPage, setPageSize, next, previous, reset };
}