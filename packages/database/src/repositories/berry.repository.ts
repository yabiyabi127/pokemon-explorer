import { randomUUID } from "node:crypto";
import {
  normalizeBerryFlavors,
  type BerryFlavors,
  type CreateCustomBerryInput,
} from "@pokemon-explorer/contracts";
import { getDatabase } from "../client";

export interface CustomBerryRecord {
  id: string;
  name: string;
  slug: string;
  firmness: string;
  growthTime: number;
  maxHarvest: number;
  naturalGiftPower: number;
  size: number;
  smoothness: number;
  effect: string;
  flavors: BerryFlavors;
  createdAt: string;
}

type BerryRow = {
  id: string;
  name: string;
  slug: string;
  firmness: string;
  growth_time: number;
  max_harvest: number;
  natural_gift_power: number;
  size: number;
  smoothness: number;
  effect: string;
  flavors: unknown;
  created_at: Date | string;
};

function mapBerry(row: BerryRow): CustomBerryRecord {
  return {
    id: String(row.id),
    name: row.name,
    slug: row.slug,
    firmness: row.firmness,
    growthTime: Number(row.growth_time),
    maxHarvest: Number(row.max_harvest),
    naturalGiftPower: Number(row.natural_gift_power),
    size: Number(row.size),
    smoothness: Number(row.smoothness),
    effect: row.effect,
    flavors: normalizeBerryFlavors(row.flavors),
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function listCustomBerries(): Promise<CustomBerryRecord[]> {
  const sql = getDatabase();
  const rows = await sql`
    SELECT id::text, name, slug, firmness, growth_time, max_harvest,
      natural_gift_power, size, smoothness, effect, flavors, created_at
    FROM custom_berries ORDER BY name ASC
  `;
  return rows.map((row) => mapBerry(row as unknown as BerryRow));
}

export async function findCustomBerryById(id: string): Promise<CustomBerryRecord | null> {
  const sql = getDatabase();
  const [row] = await sql`
    SELECT id::text, name, slug, firmness, growth_time, max_harvest,
      natural_gift_power, size, smoothness, effect, flavors, created_at
    FROM custom_berries WHERE id = ${id}::uuid LIMIT 1
  `;
  return row ? mapBerry(row as unknown as BerryRow) : null;
}

export async function createCustomBerry(input: CreateCustomBerryInput): Promise<CustomBerryRecord> {
  const sql = getDatabase();
  const id = randomUUID();
  const slug = `custom-${id}`;
  const [row] = await sql`
    INSERT INTO custom_berries (
      id, name, slug, firmness, growth_time, max_harvest,
      natural_gift_power, size, smoothness, effect, flavors
    ) VALUES (
      ${id}, ${input.name}, ${slug}, ${input.firmness}, ${input.growthTime},
      ${input.maxHarvest}, ${input.naturalGiftPower}, ${input.size},
      ${input.smoothness}, ${input.effect}, ${sql.json(input.flavors)}::jsonb
    )
    RETURNING id::text, name, slug, firmness, growth_time, max_harvest,
      natural_gift_power, size, smoothness, effect, flavors, created_at
  `;

  return mapBerry(row as unknown as BerryRow);
}
