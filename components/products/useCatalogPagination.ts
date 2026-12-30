"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

/** Reveal catalog rows locally so the button never starts a route or catalog request. */
export function useCatalogPagination() {
  const search = useSearchParams();
  const query = search.toString();
  const initialPage = Math.max(1, Number(search.get("page")) || 1);
  const [pagination, setPagination] = useState({ query, page: initialPage });
  const page = pagination.query === query ? pagination.page : initialPage;

  function loadMore() {
    setPagination((current) => ({
      query,
      page: (current.query === query ? current.page : initialPage) + 1,
    }));
  }

  return { page, loadMore };
}
