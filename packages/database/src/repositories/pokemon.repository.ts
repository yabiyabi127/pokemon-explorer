import { randomUUID } from "node:crypto";
import type { CreateCustomPokemonInput } from "@pokemon-explorer/contracts";
import { getDatabase } from "../client";

export interface CustomPokemonRecord {
  id: string;
  name: string;
  slug: string;
  types: string[];
  abilities: string[];
  stats: {
    hp: number;
    attack: number;
    defense: number;
    specialAttack: number;
    specialDefense: number;
    speed: number;
  };
  createdAt: string;
}

type PokemonRow = {
  id: string;
  name: string;
  slug: string;
  types: string[];
  abilities: string[];
  hp: number;
  attack: number;
  defense: number;
  special_attack: number;
  special_defense: number;
  speed: number;
  created_at: Date | string;
};

function mapPokemon(row: PokemonRow): CustomPokemonRecord {
  return {
    id: String(row.id),
    name: row.name,
    slug: row.slug,
    types: row.types,
    abilities: row.abilities,
    stats: {
      hp: Number(row.hp),
      attack: Number(row.attack),
      defense: Number(row.defense),
      specialAttack: Number(row.special_attack),
      specialDefense: Number(row.special_defense),
      speed: Number(row.speed),
    },
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function listCustomPokemon(): Promise<CustomPokemonRecord[]> {
  const sql = getDatabase();
  const rows = await sql`
    SELECT id::text, name, slug, types, abilities, hp, attack, defense,
      special_attack, special_defense, speed, created_at
    FROM custom_pokemon
    ORDER BY name ASC
  `;
  return rows.map((row) => mapPokemon(row as unknown as PokemonRow));
}

export async function findCustomPokemonById(id: string): Promise<CustomPokemonRecord | null> {
  const sql = getDatabase();
  const [row] = await sql`
    SELECT id::text, name, slug, types, abilities, hp, attack, defense,
      special_attack, special_defense, speed, created_at
    FROM custom_pokemon
    WHERE id = ${id}::uuid
    LIMIT 1
  `;
  return row ? mapPokemon(row as unknown as PokemonRow) : null;
}

export async function createCustomPokemon(input: CreateCustomPokemonInput): Promise<CustomPokemonRecord> {
  const sql = getDatabase();
  const id = randomUUID();
  const slug = `custom-${id}`;
  const [row] = await sql`
    INSERT INTO custom_pokemon (
      id, name, slug, types, abilities, hp, attack, defense,
      special_attack, special_defense, speed
    ) VALUES (
      ${id}, ${input.name}, ${slug}, ${input.types}::text[],
      ${input.abilities}::text[], ${input.hp}, ${input.attack},
      ${input.defense}, ${input.specialAttack}, ${input.specialDefense}, ${input.speed}
    )
    RETURNING id::text, name, slug, types, abilities, hp, attack, defense,
      special_attack, special_defense, speed, created_at
  `;

  return mapPokemon(row as unknown as PokemonRow);
}
