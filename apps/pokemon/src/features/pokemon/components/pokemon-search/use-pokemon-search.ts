"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { readCatalogListRequest } from "@pokemon-explorer/contracts";
import { buildCatalogSearchHref } from "../../utils/build-catalog-search-href";

const DEFAULT_DEBOUNCE_MS = 350;

/** Edits URL state in the browser without triggering a Server Component navigation. */
export function usePokemonSearch(debounceMs = DEFAULT_DEBOUNCE_MS) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const serializedParams = searchParams.toString();
  const currentQuery = readCatalogListRequest(searchParams).q;
  const [draft, setDraft] = useState({ source: serializedParams, value: currentQuery });

  // Back/forward, pagination, and other URL edits cancel stale pending input.
  if (draft.source !== serializedParams) {
    setDraft({ source: serializedParams, value: currentQuery });
  }

  const searchTerm = draft.source === serializedParams ? draft.value : currentQuery;
  const setSearchTerm = (value: string) => setDraft({ source: serializedParams, value });

  useEffect(() => {
    const nextQuery = searchTerm.trim().slice(0, 80);
    if (nextQuery === currentQuery) return;

    const timeout = window.setTimeout(() => {
      const url = new URL(window.location.href);
      if (url.pathname !== pathname || url.searchParams.toString() !== serializedParams) return;

      const href = buildCatalogSearchHref(pathname, serializedParams, nextQuery);
      window.history.replaceState(null, "", href + url.hash);
    }, debounceMs);

    return () => window.clearTimeout(timeout);
  }, [currentQuery, debounceMs, pathname, searchTerm, serializedParams]);

  return { searchTerm, setSearchTerm };
}
