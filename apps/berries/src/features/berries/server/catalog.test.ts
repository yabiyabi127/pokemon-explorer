import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findCustomBerryById: vi.fn(),
  listCustomBerries: vi.fn(),
  getBerryIndex: vi.fn(),
  getBerryWithEffects: vi.fn(),
}));

vi.mock("@pokemon-explorer/database", () => ({
  findCustomBerryById: mocks.findCustomBerryById,
  listCustomBerries: mocks.listCustomBerries,
}));

vi.mock("@pokemon-explorer/pokeapi", () => ({
  getBerryIndex: mocks.getBerryIndex,
  getBerryWithEffects: mocks.getBerryWithEffects,
  PokeApiError: class PokeApiError extends Error {
    constructor(
      message: string,
      public readonly statusCode: number,
    ) {
      super(message);
    }
  },
}));

import { getBerryCatalogPage } from "./catalog";

describe("getBerryCatalogPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listCustomBerries.mockResolvedValue([]);
    mocks.getBerryIndex.mockResolvedValue({
      count: 1,
      next: null,
      previous: null,
      results: [{ name: "oran", url: "https://pokeapi.co/api/v2/berry/7/" }],
    });
    mocks.getBerryWithEffects.mockResolvedValue({
      berry: {
        firmness: { name: "very-hard" },
      },
      effects: [],
      itemSprite:
        "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/oran-berry.png",
    });
  });

  it("uses the existing Berry -> Item API helper for the sprite and firmness", async () => {
    const result = await getBerryCatalogPage({ query: "", page: 1 });

    expect(result.items).toEqual([
      expect.objectContaining({
        slug: "oran",
        firmness: "very-hard",
        imageUrl:
          "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/oran-berry.png",
      }),
    ]);
    expect(mocks.getBerryWithEffects).toHaveBeenCalledTimes(1);
    expect(mocks.getBerryWithEffects).toHaveBeenCalledWith("oran");
  });

  it("keeps the catalogue usable when an optional Berry detail request fails", async () => {
    mocks.getBerryWithEffects.mockRejectedValueOnce(
      new Error("PokéAPI returned an unexpected response for /berry/hopo."),
    );
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    const result = await getBerryCatalogPage({ query: "", page: 1 });

    expect(result.items).toEqual([
      expect.objectContaining({
        slug: "oran",
        source: "official",
        imageUrl: null,
      }),
    ]);
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  it("keeps a Berry with no firmness or Item sprite in the catalogue", async () => {
    mocks.getBerryWithEffects.mockResolvedValueOnce({
      berry: { firmness: null },
      effects: [],
      itemSprite: null,
    });

    const result = await getBerryCatalogPage({ query: "", page: 1 });

    expect(result.items).toEqual([
      expect.objectContaining({
        slug: "oran",
        firmness: undefined,
        imageUrl: null,
      }),
    ]);
  });

  it("does not request detail data for custom berries", async () => {
    // Isolate the custom-only catalog: the default fixture also contains the
    // official Oran Berry, which correctly requires a detail request.
    mocks.getBerryIndex.mockResolvedValueOnce({
      count: 0,
      next: null,
      previous: null,
      results: [],
    });
    mocks.listCustomBerries.mockResolvedValue([
      {
        id: "custom-id",
        name: "My Berry",
        slug: "custom-my-berry",
        firmness: "soft",
      },
    ]);

    const result = await getBerryCatalogPage({ query: "", page: 1 });

    expect(result.items[0]).toEqual(
      expect.objectContaining({
        slug: "custom-my-berry",
        source: "custom",
        imageUrl: null,
      }),
    );
    expect(mocks.getBerryWithEffects).not.toHaveBeenCalled();
  });
});
