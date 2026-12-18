import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findCustomPokemonById: vi.fn(),
  listCustomPokemon: vi.fn(),
  getPokemonByName: vi.fn(),
  getPokemonIndex: vi.fn(),
}));

vi.mock("@pokemon-explorer/database", () => ({
  findCustomPokemonById: mocks.findCustomPokemonById,
  listCustomPokemon: mocks.listCustomPokemon,
}));

vi.mock("@pokemon-explorer/pokeapi", () => ({
  getPokemonByName: mocks.getPokemonByName,
  getPokemonIndex: mocks.getPokemonIndex,
  PokeApiError: class PokeApiError extends Error {
    constructor(
      message: string,
      public readonly statusCode: number,
    ) {
      super(message);
    }
  },
}));

import { getPokemonCatalogPage } from "./catalog";

function createPokemonDetail(
  name: string,
  id: number,
  types: string[],
  artworkUrl: string,
) {
  return {
    id,
    name,
    height: 7,
    weight: 69,
    types: types.map((type, index) => ({
      slot: index + 1,
      type: {
        name: type,
        url: `https://pokeapi.co/api/v2/type/${index + 1}/`,
      },
    })),
    abilities: [],
    stats: [],
    sprites: {
      front_default: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
      other: {
        "official-artwork": {
          front_default: artworkUrl,
        },
      },
    },
  };
}

describe("getPokemonCatalogPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listCustomPokemon.mockResolvedValue([]);
    mocks.getPokemonIndex.mockResolvedValue({
      count: 2,
      next: null,
      previous: null,
      results: [
        { name: "bulbasaur", url: "https://pokeapi.co/api/v2/pokemon/1/" },
        { name: "pikachu", url: "https://pokeapi.co/api/v2/pokemon/25/" },
      ],
    });
    mocks.getPokemonByName.mockImplementation(async (name: string) => {
      if (name === "pikachu") {
        return createPokemonDetail(
          "pikachu",
          25,
          ["electric"],
          "https://raw.githubusercontent.com/PokeAPI/sprites/pikachu-artwork.png",
        );
      }

      return createPokemonDetail(
        "bulbasaur",
        1,
        ["grass", "poison"],
        "https://raw.githubusercontent.com/PokeAPI/sprites/bulbasaur-artwork.png",
      );
    });
  });

  it("uses image URLs and types from each visible Pokémon detail response", async () => {
    const result = await getPokemonCatalogPage({ query: "", page: 1 });

    expect(result.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          slug: "pikachu",
          imageUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/pikachu-artwork.png",
          types: ["electric"],
        }),
        expect.objectContaining({
          slug: "bulbasaur",
          imageUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/bulbasaur-artwork.png",
          types: ["grass", "poison"],
        }),
      ]),
    );
    expect(mocks.getPokemonByName).toHaveBeenCalledTimes(2);
  });

  it("does not request detail data for custom Pokémon", async () => {
    mocks.getPokemonIndex.mockResolvedValueOnce({
      count: 0,
      next: null,
      previous: null,
      results: [],
    });
    mocks.listCustomPokemon.mockResolvedValueOnce([
      {
        id: "custom-id",
        name: "My Pokémon",
        slug: "custom-my-pokemon",
        types: ["fire"],
      },
    ]);

    const result = await getPokemonCatalogPage({ query: "", page: 1 });

    expect(result.items).toEqual([
      expect.objectContaining({
        slug: "custom-my-pokemon",
        source: "custom",
        imageUrl: null,
        types: ["fire"],
      }),
    ]);
    expect(mocks.getPokemonByName).not.toHaveBeenCalled();
  });

  it("keeps the catalog available when one optional detail request fails", async () => {
    mocks.getPokemonByName.mockRejectedValueOnce(new Error("PokéAPI temporarily unavailable."));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    const result = await getPokemonCatalogPage({ query: "", page: 1 });

    expect(result.items).toHaveLength(2);
    expect(result.items.some((item) => item.imageUrl !== null)).toBe(true);
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });
});
