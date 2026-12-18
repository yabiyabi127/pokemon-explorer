"use client";

import { useQuery } from "@tanstack/react-query";
import type { BerryListRequest } from "@pokemon-explorer/contracts";
import { berryApi } from "./berry.api";
import { berryKeys } from "./berry.keys";

export function useBerryList(params: BerryListRequest) {
  return useQuery({
    queryKey: berryKeys.list(params),
    queryFn: ({ signal }) => berryApi.getList(params, signal),
    // Keep old cards only while moving between pages of the same search.
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[2].q === params.q ? previousData : undefined,
    staleTime: 5 * 60 * 1000,
  });
}

export function useBerryDetail(slug: string) {
  return useQuery({
    queryKey: berryKeys.detail(slug),
    queryFn: ({ signal }) => berryApi.getDetail(slug, signal),
    enabled: slug.length > 0,
    staleTime: 30 * 60 * 1000,
  });
}
