import { z } from "zod";

const nameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Name must contain at least 2 characters.")
  .max(80, "Name must be 80 characters or fewer.")
  .regex(/^[a-z0-9][a-z0-9 -]*$/i, "Use letters, numbers, spaces, or hyphens only.");

const listSchema = (max: number) =>
  z
    .array(z.string().trim().toLowerCase().min(2).max(32))
    .min(1, "Add at least one value.")
    .max(max, `You can add up to ${max} values.`)
    .refine((values) => new Set(values.map((value) => value.toLowerCase())).size === values.length, {
      message: "Duplicate values are not allowed.",
    });

const statSchema = z.coerce.number().int().min(1).max(255);

export const createCustomPokemonSchema = z.object({
  name: nameSchema,
  types: listSchema(2),
  abilities: listSchema(6),
  hp: statSchema,
  attack: statSchema,
  defense: statSchema,
  specialAttack: statSchema,
  specialDefense: statSchema,
  speed: statSchema,
});

export const createCustomPokemonRequestSchema = createCustomPokemonSchema;
export type CreateCustomPokemonRequest = z.infer<typeof createCustomPokemonRequestSchema>;
export type CreateCustomPokemonInput = CreateCustomPokemonRequest;
