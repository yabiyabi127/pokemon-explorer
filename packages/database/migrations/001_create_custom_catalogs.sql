CREATE TABLE IF NOT EXISTS custom_pokemon (
  id UUID PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  types TEXT[] NOT NULL,
  abilities TEXT[] NOT NULL,
  hp SMALLINT NOT NULL CHECK (hp BETWEEN 1 AND 255),
  attack SMALLINT NOT NULL CHECK (attack BETWEEN 1 AND 255),
  defense SMALLINT NOT NULL CHECK (defense BETWEEN 1 AND 255),
  special_attack SMALLINT NOT NULL CHECK (special_attack BETWEEN 1 AND 255),
  special_defense SMALLINT NOT NULL CHECK (special_defense BETWEEN 1 AND 255),
  speed SMALLINT NOT NULL CHECK (speed BETWEEN 1 AND 255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT custom_pokemon_types_nonempty CHECK (cardinality(types) >= 1),
  CONSTRAINT custom_pokemon_abilities_nonempty CHECK (cardinality(abilities) >= 1)
);

CREATE UNIQUE INDEX IF NOT EXISTS custom_pokemon_name_unique_idx
  ON custom_pokemon (LOWER(name));
CREATE INDEX IF NOT EXISTS custom_pokemon_created_at_idx
  ON custom_pokemon (created_at DESC);

CREATE TABLE IF NOT EXISTS custom_berries (
  id UUID PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  firmness VARCHAR(40) NOT NULL,
  growth_time INTEGER NOT NULL CHECK (growth_time > 0),
  max_harvest INTEGER NOT NULL CHECK (max_harvest > 0),
  natural_gift_power INTEGER NOT NULL CHECK (natural_gift_power > 0),
  size INTEGER NOT NULL CHECK (size > 0),
  smoothness INTEGER NOT NULL CHECK (smoothness > 0),
  effect TEXT NOT NULL,
  flavors JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS custom_berries_name_unique_idx
  ON custom_berries (LOWER(name));
CREATE INDEX IF NOT EXISTS custom_berries_created_at_idx
  ON custom_berries (created_at DESC);
