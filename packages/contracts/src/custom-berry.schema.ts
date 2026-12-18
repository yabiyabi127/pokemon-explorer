import { z } from "zod";

const positiveInteger = z.coerce.number().int().min(1).max(10000);

export const BERRY_FLAVOR_NAMES = ["spicy", "dry", "sweet", "bitter", "sour"] as const;
export type BerryFlavorName = (typeof BERRY_FLAVOR_NAMES)[number];
export type BerryFlavors = Record<BerryFlavorName, number>;

export const berryFlavorsSchema = z.object({
  spicy: z.coerce.number().int().min(0).max(100),
  dry: z.coerce.number().int().min(0).max(100),
  sweet: z.coerce.number().int().min(0).max(100),
  bitter: z.coerce.number().int().min(0).max(100),
  sour: z.coerce.number().int().min(0).max(100),
});

/** Normalize JSONB values returned as either objects or JSON-encoded strings. */
export function normalizeBerryFlavors(value: unknown): BerryFlavors {
  let parsed = value;

  for (let attempt = 0; attempt < 2 && typeof parsed === "string"; attempt += 1) {
    try {
      parsed = JSON.parse(parsed) as unknown;
    } catch {
      parsed = null;
      break;
    }
  }

  const source: Record<string, unknown> =
    typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};

  return Object.fromEntries(
    BERRY_FLAVOR_NAMES.map((flavor) => {
      const raw = source[flavor];
      const numeric = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : 0;
      const potency = Number.isFinite(numeric) ? Math.min(100, Math.max(0, numeric)) : 0;
      return [flavor, potency];
    }),
  ) as BerryFlavors;
}

export const createCustomBerrySchema = z.object({
  name: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Name must contain at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer.")
    .regex(/^[a-z0-9][a-z0-9 -]*$/i, "Use letters, numbers, spaces, or hyphens only."),
  firmness: z.string().trim().toLowerCase().min(2).max(40),
  growthTime: positiveInteger,
  maxHarvest: positiveInteger,
  naturalGiftPower: positiveInteger,
  size: positiveInteger,
  smoothness: positiveInteger,
  effect: z.string().trim().min(5).max(1000),
  flavors: berryFlavorsSchema,
});

export const createCustomBerryRequestSchema = createCustomBerrySchema;
export type CreateCustomBerryRequest = z.infer<typeof createCustomBerryRequestSchema>;
export type CreateCustomBerryInput = CreateCustomBerryRequest;
