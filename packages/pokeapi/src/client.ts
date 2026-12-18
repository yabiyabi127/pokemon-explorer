import "server-only";
import { z } from "zod";
import {
  berryDetailSchema,
  itemDetailSchema,
  namedResourceListSchema,
  pokemonDetailSchema,
  type BerryDetail,
  type ItemDetail,
  type NamedResourceList,
  type PokemonDetail,
} from "./schemas";

const DEFAULT_API_BASE_URL = "https://pokeapi.co/api/v2";
const CACHE_SECONDS = 60 * 60 * 24;

export class PokeApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "PokeApiError";
  }
}

function getApiBaseUrl(): string {
  return (process.env.POKEAPI_BASE_URL ?? DEFAULT_API_BASE_URL).replace(/\/$/, "");
}

async function fetchResource<T>(path: string, schema: z.ZodType<T>, cacheTag: string): Promise<T> {
  const requestOptions = {
    next: { revalidate: CACHE_SECONDS, tags: [cacheTag] },
    headers: { Accept: "application/json" },
  } as RequestInit & { next: { revalidate: number; tags: string[] } };
  const response = await fetch(`${getApiBaseUrl()}${path}`, requestOptions);

  if (!response.ok) {
    throw new PokeApiError(
      `PokéAPI request failed (${response.status}) for ${path}.`,
      response.status,
    );
  }

  const payload: unknown = await response.json();
  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    throw new PokeApiError(`PokéAPI returned an unexpected response for ${path}.`, 502, {
      cause: parsed.error,
    });
  }

  return parsed.data;
}

export function getPokemonIndex(): Promise<NamedResourceList> {
  return fetchResource(
    "/pokemon?limit=20000&offset=0",
    namedResourceListSchema,
    "pokeapi:pokemon-index",
  );
}

export function getPokemonByName(name: string): Promise<PokemonDetail> {
  return fetchResource(
    `/pokemon/${encodeURIComponent(name.toLowerCase())}`,
    pokemonDetailSchema,
    `pokeapi:pokemon:${name.toLowerCase()}`,
  );
}

export function getBerryIndex(): Promise<NamedResourceList> {
  return fetchResource(
    "/berry?limit=1000&offset=0",
    namedResourceListSchema,
    "pokeapi:berry-index",
  );
}

export function getBerryByName(name: string): Promise<BerryDetail> {
  return fetchResource(
    `/berry/${encodeURIComponent(name.toLowerCase())}`,
    berryDetailSchema,
    `pokeapi:berry:${name.toLowerCase()}`,
  );
}

export function getItemByName(name: string): Promise<ItemDetail> {
  return fetchResource(
    `/item/${encodeURIComponent(name.toLowerCase())}`,
    itemDetailSchema,
    `pokeapi:item:${name.toLowerCase()}`,
  );
}

export interface BerryWithItem {
  berry: BerryDetail;
  item: ItemDetail | null;
}

/** Fetches a Berry and its related Item resource, which owns the official sprite. */
export async function getBerryWithItem(name: string): Promise<BerryWithItem> {
  const berry = await getBerryByName(name);

  try {
    const item = await getItemByName(berry.item.name);
    return { berry, item };
  } catch {
    // Keep the Berry record usable when its related Item resource is temporarily unavailable.
    return { berry, item: null };
  }
}

export async function getBerryWithEffects(name: string): Promise<{
  berry: BerryDetail;
  effects: string[];
  itemSprite: string | null;
}> {
  const { berry, item } = await getBerryWithItem(name);
  const effects = (item?.effect_entries ?? [])
    .filter((entry) => entry.language.name === "en")
    .map((entry) => entry.short_effect || entry.effect);

  return {
    berry,
    effects,
    itemSprite: item?.sprites.default ?? null,
  };
}
