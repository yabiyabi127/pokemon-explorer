import type { PokemonCatalogItem } from "@pokemon-explorer/contracts";
import {
  findCustomPokemonById,
  listCustomPokemon,
  type CustomPokemonRecord,
} from "@pokemon-explorer/database";
import { filterBySearch, getResourceIdFromUrl, isUuid, paginate } from "@pokemon-explorer/domain";
import {
  getPokemonByName,
  getPokemonIndex,
  PokeApiError,
  type PokemonDetail,
} from "@pokemon-explorer/pokeapi";

const PAGE_SIZE = 24;

export async function getPokemonCatalogPage({ query, page }: { query: string; page: number }) {
  const [index, customPokemon] = await Promise.all([getPokemonIndex(), listCustomPokemon()]);

  // The index endpoint only provides names and resource URLs. Images and types
  // are enriched from each visible Pokémon detail response below.
  const officialItems: PokemonCatalogItem[] = index.results.map((resource) => ({
    id: getResourceIdFromUrl(resource.url),
    name: resource.name,
    slug: resource.name,
    source: "official",
    imageUrl: null,
    types: [],
  }));

  const customItems: PokemonCatalogItem[] = customPokemon.map((pokemon) => ({
    id: pokemon.id,
    name: pokemon.name,
    slug: pokemon.slug,
    source: "custom",
    imageUrl: null,
    types: pokemon.types,
  }));

  const combined = [...officialItems, ...customItems].sort((left, right) =>
    left.name.localeCompare(right.name),
  );
  const filtered = filterBySearch(
    combined,
    query,
    (pokemon) => `${pokemon.name} ${pokemon.types.join(" ")}`,
  );
  const paginated = paginate(filtered, page, PAGE_SIZE);

  // Fetch details only for visible official entries. A failure for one optional
  // detail must not make the entire catalog unavailable.
  const items = await Promise.all(
    paginated.items.map(async (pokemon): Promise<PokemonCatalogItem> => {
      if (pokemon.source === "custom") return pokemon;

      try {
        const detail = await getPokemonByName(pokemon.slug);
        return {
          ...pokemon,
          imageUrl:
            detail.sprites.other?.["official-artwork"]?.front_default ??
            detail.sprites.front_default,
          types: detail.types.map((entry) => entry.type.name),
        };
      } catch (error) {
        if (error instanceof PokeApiError && error.statusCode === 404) {
          console.warn(
            `[Pokemon] PokéAPI no longer has "${pokemon.slug}". Showing the catalog fallback.`,
          );
        } else {
          console.warn(
            `[Pokemon] Could not load optional details for "${pokemon.slug}". Showing the catalog fallback instead.`,
            error,
          );
        }
        return pokemon;
      }
    }),
  );

  return { ...paginated, items };
}

export async function getPokemonDetailBySlug(
  slug: string,
): Promise<PokemonDetail | CustomPokemonRecord | null> {
  if (slug.startsWith("custom-")) {
    const id = slug.slice("custom-".length);
    if (!isUuid(id)) return null;
    return findCustomPokemonById(id);
  }

  try {
    return await getPokemonByName(slug);
  } catch (error) {
    if (error instanceof PokeApiError && error.statusCode === 404) return null;
    throw error;
  }
}
