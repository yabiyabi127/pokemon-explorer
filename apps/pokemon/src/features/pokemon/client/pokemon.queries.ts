"use client";

import { useQuery } from "@tanstack/react-query";
import type { PokemonListRequest } from "@pokemon-explorer/contracts";
import { pokemonApi } from "./pokemon.api";
import { pokemonKeys } from "./pokemon.keys";

export function usePokemonList(params: PokemonListRequest) {
  return useQuery({
    queryKey: pokemonKeys.list(params),
    queryFn: ({ signal }) => pokemonApi.getList(params, signal),
    // Keep old cards only while moving between pages of the same search.
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[2].q === params.q ? previousData : undefined,
    staleTime: 5 * 60 * 1000,
  });
}

export function usePokemonDetail(slug: string) {
  return useQuery({
    queryKey: pokemonKeys.detail(slug),
    queryFn: ({ signal }) => pokemonApi.getDetail(slug, signal),
    enabled: slug.length > 0,
    staleTime: 30 * 60 * 1000,
  });
}
