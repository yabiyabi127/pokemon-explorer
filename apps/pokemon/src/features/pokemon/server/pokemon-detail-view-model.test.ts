import { describe, expect, it } from "vitest";
import type { CustomPokemonRecord } from "@pokemon-explorer/database";
import type { PokemonDetail } from "@pokemon-explorer/pokeapi";
import { toPokemonDetailViewModel } from "./pokemon-detail-view-model";

const officialPokemon: PokemonDetail = {
  id: 25,
  name: "pikachu",
  height: 4,
  weight: 60,
  types: [{ slot: 1, type: { name: "electric", url: "https://pokeapi.co/api/v2/type/13/" } }],
  abilities: [
    {
      is_hidden: false,
      slot: 1,
      ability: { name: "static", url: "https://pokeapi.co/api/v2/ability/9/" },
    },
  ],
  stats: [
    {
      base_stat: 35,
      effort: 0,
      stat: { name: "hp", url: "https://pokeapi.co/api/v2/stat/1/" },
    },
  ],
  sprites: {
    front_default: "https://raw.githubusercontent.com/PokeAPI/sprites/master/pokemon/25.png",
    other: {
      "official-artwork": {
        front_default:
          "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png",
      },
    },
  },
};

const customPokemon: CustomPokemonRecord = {
  id: "a9f2c1d0-4c9a-4d88-9b0a-2b3f8a1e6d10",
  name: "ember-lyn",
  slug: "custom-a9f2c1d0-4c9a-4d88-9b0a-2b3f8a1e6d10",
  types: ["fire"],
  abilities: ["flame-body"],
  stats: {
    hp: 60,
    attack: 70,
    defense: 55,
    specialAttack: 80,
    specialDefense: 65,
    speed: 75,
  },
  createdAt: "2026-12-16T00:00:00.000Z",
};

describe("toPokemonDetailViewModel", () => {
  it("maps official PokéAPI records to the detail view model", () => {
    const viewModel = toPokemonDetailViewModel(officialPokemon);

    expect(viewModel.isCustom).toBe(false);
    expect(viewModel.idLabel).toBe("Pokédex #0025");
    expect(viewModel.displayName).toBe("Pikachu");
    expect(viewModel.types).toEqual(["electric"]);
    expect(viewModel.abilities).toEqual([{ name: "static", hidden: false }]);
    expect(viewModel.artworkUrl).toContain("official-artwork/25.png");
    expect(viewModel.heightMeters).toBe(0.4);
    expect(viewModel.weightKilograms).toBe(6);
    expect(viewModel.totalBaseStats).toBe(35);
  });

  it("maps custom records without requiring official artwork", () => {
    const viewModel = toPokemonDetailViewModel(customPokemon);

    expect(viewModel.isCustom).toBe(true);
    expect(viewModel.idLabel).toBe("Custom entry");
    expect(viewModel.displayName).toBe("Ember Lyn");
    expect(viewModel.types).toEqual(["fire"]);
    expect(viewModel.abilities).toEqual([{ name: "flame-body", hidden: false }]);
    expect(viewModel.artworkUrl).toBeNull();
    expect(viewModel.heightMeters).toBeNull();
    expect(viewModel.weightKilograms).toBeNull();
    expect(viewModel.totalBaseStats).toBe(405);
  });
});
