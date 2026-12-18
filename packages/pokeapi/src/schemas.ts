import { z } from "zod";

export const namedResourceListSchema = z.object({
  count: z.number().int().nonnegative(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(z.object({ name: z.string(), url: z.string().url() })),
});

const resourceReferenceSchema = z.object({ name: z.string(), url: z.string().url() });

export const pokemonDetailSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  height: z.number().nonnegative(),
  weight: z.number().nonnegative(),
  types: z.array(z.object({ slot: z.number(), type: resourceReferenceSchema })),
  abilities: z.array(
    z.object({
      is_hidden: z.boolean(),
      slot: z.number(),
      ability: resourceReferenceSchema,
    }),
  ),
  stats: z.array(
    z.object({
      base_stat: z.number().int().nonnegative(),
      effort: z.number().int().nonnegative(),
      stat: resourceReferenceSchema,
    }),
  ),
  sprites: z.object({
    front_default: z.string().url().nullable(),
    other: z
      .object({
        "official-artwork": z.object({ front_default: z.string().url().nullable() }).optional(),
      })
      .optional(),
  }),
});

/**
 * PokéAPI marks several Berry properties as nullable. Newer records such as
 * Hopo Berry do not have the historical planting/growth metadata, so these
 * fields must not be modelled as non-null numbers or references.
 */
export const berryDetailSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  growth_time: z.number().int().nonnegative().nullish(),
  max_harvest: z.number().int().nonnegative().nullish(),
  natural_gift_power: z.number().int().nonnegative().nullish(),
  size: z.number().int().nonnegative().nullish(),
  smoothness: z.number().int().nonnegative().nullish(),
  soil_dryness: z.number().int().nonnegative().nullish(),
  firmness: resourceReferenceSchema.nullable(),
  flavors: z.array(
    z.object({
      potency: z.number().int(),
      flavor: resourceReferenceSchema,
    }),
  ),
  item: resourceReferenceSchema,
  natural_gift_type: resourceReferenceSchema.nullable(),
});

export const itemDetailSchema = z.object({
  name: z.string(),
  effect_entries: z.array(
    z.object({
      effect: z.string(),
      short_effect: z.string(),
      language: resourceReferenceSchema,
    }),
  ),
  sprites: z.object({ default: z.string().url().nullable() }),
});

export type NamedResourceList = z.infer<typeof namedResourceListSchema>;
export type PokemonDetail = z.infer<typeof pokemonDetailSchema>;
export type BerryDetail = z.infer<typeof berryDetailSchema>;
export type ItemDetail = z.infer<typeof itemDetailSchema>;
