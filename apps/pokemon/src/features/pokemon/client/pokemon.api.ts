import {
  pokemonDetailResponseSchema,
  pokemonListResponseSchema,
  type PokemonListRequest,
} from "@pokemon-explorer/contracts";
import { requestApi } from "@pokemon-explorer/api-client";

const API_BASE_PATH = "/pokemon/api/v1/pokemon";

export const pokemonApi = {
  getList(params: PokemonListRequest, signal?: AbortSignal) {
    const search = new URLSearchParams({
      q: params.q,
      page: String(params.page),
    });

    return requestApi(`${API_BASE_PATH}?${search.toString()}`, pokemonListResponseSchema, {
      method: "GET",
      cache: "no-store",
      signal,
    });
  },

  getDetail(slug: string, signal?: AbortSignal) {
    return requestApi(`${API_BASE_PATH}/${encodeURIComponent(slug)}`, pokemonDetailResponseSchema, {
      method: "GET",
      cache: "no-store",
      signal,
    });
  },
};
