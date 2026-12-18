import { z } from "zod";
import { berryFlavorsSchema } from "./custom-berry.schema";

export const pokemonDetailResponseSchema = z.object({
  idLabel: z.string(),
  isCustom: z.boolean(),
  displayName: z.string(),
  nameInitial: z.string(),
  types: z.array(z.string()),
  abilities: z.array(z.object({ name: z.string(), hidden: z.boolean() })),
  stats: z.array(z.object({ name: z.string(), value: z.number() })),
  totalBaseStats: z.number(),
  artworkUrl: z.string().url().nullable(),
  heightMeters: z.number().nullable(),
  weightKilograms: z.number().nullable(),
});
export type PokemonDetailResponse = z.infer<typeof pokemonDetailResponseSchema>;

export const berryDetailResponseSchema = z.object({
  idLabel: z.string(),
  isCustom: z.boolean(),
  displayName: z.string(),
  itemSpriteUrl: z.string().url().nullable(),
  properties: z.array(z.object({ label: z.string(), value: z.string() })),
  flavors: z.array(z.object({ flavor: z.string(), potency: z.number() })),
  effects: z.array(z.string()),
});
export type BerryDetailResponse = z.infer<typeof berryDetailResponseSchema>;

export const createCustomPokemonResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  types: z.array(z.string()),
  abilities: z.array(z.string()),
  stats: z.object({
    hp: z.number(),
    attack: z.number(),
    defense: z.number(),
    specialAttack: z.number(),
    specialDefense: z.number(),
    speed: z.number(),
  }),
  createdAt: z.string().datetime(),
});
export type CreateCustomPokemonResponse = z.infer<typeof createCustomPokemonResponseSchema>;

export const createCustomBerryResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  firmness: z.string(),
  growthTime: z.number(),
  maxHarvest: z.number(),
  naturalGiftPower: z.number(),
  size: z.number(),
  smoothness: z.number(),
  effect: z.string(),
  flavors: berryFlavorsSchema,
  createdAt: z.string().datetime(),
});
export type CreateCustomBerryResponse = z.infer<typeof createCustomBerryResponseSchema>;
