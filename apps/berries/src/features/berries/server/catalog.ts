import type { BerryCatalogItem } from "@pokemon-explorer/contracts";
import {
  findCustomBerryById,
  listCustomBerries,
} from "@pokemon-explorer/database";
import {
  filterBySearch,
  getResourceIdFromUrl,
  isUuid,
  paginate,
} from "@pokemon-explorer/domain";
import {
  getBerryIndex,
  getBerryWithEffects,
  PokeApiError,
} from "@pokemon-explorer/pokeapi";

const PAGE_SIZE = 20;

export async function getBerryCatalogPage({
  query,
  page,
}: {
  query: string;
  page: number;
}) {
  const [index, customBerries] = await Promise.all([
    getBerryIndex(),
    listCustomBerries(),
  ]);

  const officialItems: BerryCatalogItem[] = index.results.map((resource) => ({
    id: getResourceIdFromUrl(resource.url),
    name: resource.name,
    slug: resource.name,
    source: "official",
    imageUrl: null,
  }));

  const customItems: BerryCatalogItem[] = customBerries.map((berry) => ({
    id: berry.id,
    name: berry.name,
    slug: berry.slug,
    source: "custom",
    firmness: berry.firmness,
    imageUrl: null,
  }));

  const combined = [...officialItems, ...customItems].sort((left, right) =>
    left.name.localeCompare(right.name),
  );
  const filtered = filterBySearch(
    combined,
    query,
    (berry) => `${berry.name} ${berry.firmness ?? ""}`,
  );
  const paginated = paginate(filtered, page, PAGE_SIZE);

  // Enrich only the visible page. getBerryWithEffects already uses the
  // existing Berry -> Item API flow and returns itemSprite (or null when
  // the optional Item request fails).
  const items = await Promise.all(
    paginated.items.map(async (berry) => {
      if (berry.source === "custom") return berry;

      try {
        const { berry: detail, itemSprite } = await getBerryWithEffects(
          berry.slug,
        );

        return {
          ...berry,
          firmness: detail.firmness?.name,
          imageUrl: itemSprite,
        };
      } catch (error) {
        if (error instanceof PokeApiError && error.statusCode === 404) {
          console.warn(
            `[Berries] PokéAPI no longer has "${berry.slug}". Showing the catalogue fallback.`,
          );
        } else {
          console.warn(
            `[Berries] Could not load optional details for "${berry.slug}". Showing the catalogue fallback instead.`,
            error,
          );
        }

        return berry;
      }
    }),
  );

  return { ...paginated, items };
}

export async function getBerryDetailBySlug(slug: string) {
  if (slug.startsWith("custom-")) {
    const id = slug.slice("custom-".length);
    if (!isUuid(id)) return null;
    return findCustomBerryById(id);
  }

  try {
    return await getBerryWithEffects(slug);
  } catch (error) {
    if (error instanceof PokeApiError && error.statusCode === 404) return null;
    throw error;
  }
}
