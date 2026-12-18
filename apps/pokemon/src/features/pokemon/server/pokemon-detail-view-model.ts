import { titleCase } from "@pokemon-explorer/domain";
import type { CustomPokemonRecord } from "@pokemon-explorer/database";
import type { PokemonDetail } from "@pokemon-explorer/pokeapi";
import type { PokemonDetailViewModel } from "../types/pokemon-detail-view-model";

function isCustomPokemon(
  pokemon: PokemonDetail | CustomPokemonRecord,
): pokemon is CustomPokemonRecord {
  return "slug" in pokemon;
}

/** Maps external/database records into the stable shape consumed by the detail UI. */
export function toPokemonDetailViewModel(
  pokemon: PokemonDetail | CustomPokemonRecord,
): PokemonDetailViewModel {
  const isCustom = isCustomPokemon(pokemon);
  const stats = isCustom
    ? Object.entries(pokemon.stats).map(([name, value]) => ({
        name: name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`),
        value,
      }))
    : pokemon.stats.map((stat) => ({ name: stat.stat.name, value: stat.base_stat }));

  const types = pokemon.types.map((type) => (typeof type === "string" ? type : type.type.name));
  const abilities = isCustom
    ? pokemon.abilities.map((ability) => ({ name: ability, hidden: false }))
    : pokemon.abilities.map((entry) => ({
        name: entry.ability.name,
        hidden: entry.is_hidden,
      }));

  return {
    idLabel: isCustom ? "Custom entry" : `Pokédex #${String(pokemon.id).padStart(4, "0")}`,
    isCustom,
    displayName: titleCase(pokemon.name),
    nameInitial: pokemon.name.slice(0, 1).toUpperCase(),
    types,
    abilities,
    stats,
    totalBaseStats: stats.reduce((total, stat) => total + stat.value, 0),
    artworkUrl: isCustom
      ? null
      : (pokemon.sprites.other?.["official-artwork"]?.front_default ??
        pokemon.sprites.front_default),
    heightMeters: isCustom ? null : pokemon.height / 10,
    weightKilograms: isCustom ? null : pokemon.weight / 10,
  };
}
