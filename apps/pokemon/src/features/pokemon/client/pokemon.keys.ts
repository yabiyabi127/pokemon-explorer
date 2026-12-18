import type { PokemonListRequest } from "@pokemon-explorer/contracts";

export const pokemonKeys = {
  all: ["pokemon"] as const,
  lists: () => [...pokemonKeys.all, "list"] as const,
  list: (params: PokemonListRequest) =>
    [...pokemonKeys.lists(), { q: params.q, page: params.page }] as const,
  details: () => [...pokemonKeys.all, "detail"] as const,
  detail: (slug: string) => [...pokemonKeys.details(), slug] as const,
};
