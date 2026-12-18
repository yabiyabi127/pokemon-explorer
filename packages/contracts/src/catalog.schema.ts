import { z } from "zod";

const catalogRequestBaseSchema = {
  q: z.string().trim().max(80, "Search query must be 80 characters or fewer.").default(""),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
};

export const pokemonListRequestSchema = z.object(catalogRequestBaseSchema);
export type PokemonListRequest = z.infer<typeof pokemonListRequestSchema>;
export type PokemonDetailRequest = { slug: string };

export const berryListRequestSchema = z.object(catalogRequestBaseSchema);
export type BerryListRequest = z.infer<typeof berryListRequestSchema>;
export type BerryDetailRequest = { slug: string };

/**
 * Normalize untrusted browser URL state before using it as a query key.
 * The BFF still uses strict request validation for direct API calls.
 */
export function readCatalogListRequest(
  searchParams: Pick<URLSearchParams, "get">,
): PokemonListRequest {
  const rawPage = Number(searchParams.get("page") ?? 1);
  const page = Number.isInteger(rawPage) ? Math.min(10_000, Math.max(1, rawPage)) : 1;

  return pokemonListRequestSchema.parse({
    q: (searchParams.get("q") ?? "").trim().slice(0, 80),
    page,
  });
}

const paginationResponseSchema = z.object({
  currentPage: z.number().int().min(1),
  pageSize: z.number().int().min(1),
  totalItems: z.number().int().nonnegative(),
  totalPages: z.number().int().min(1),
  hasPrevious: z.boolean(),
  hasNext: z.boolean(),
});

export const pokemonCatalogItemSchema = z.object({
  id: z.union([z.number().int(), z.string().min(1)]),
  name: z.string().min(1),
  slug: z.string().min(1),
  source: z.enum(["official", "custom"]),
  imageUrl: z.string().url().nullable(),
  types: z.array(z.string()),
});

export const pokemonListResponseSchema = paginationResponseSchema.extend({
  items: z.array(pokemonCatalogItemSchema),
});
export type PokemonCatalogItem = z.infer<typeof pokemonCatalogItemSchema>;
export type PokemonListResponse = z.infer<typeof pokemonListResponseSchema>;

export const berryCatalogItemSchema = z.object({
  id: z.union([z.number().int(), z.string().min(1)]),
  name: z.string().min(1),
  slug: z.string().min(1),
  source: z.enum(["official", "custom"]),
  firmness: z.string().optional(),
  imageUrl: z.string().url().nullable(),
});

export const berryListResponseSchema = paginationResponseSchema.extend({
  items: z.array(berryCatalogItemSchema),
});
export type BerryCatalogItem = z.infer<typeof berryCatalogItemSchema>;
export type BerryListResponse = z.infer<typeof berryListResponseSchema>;
