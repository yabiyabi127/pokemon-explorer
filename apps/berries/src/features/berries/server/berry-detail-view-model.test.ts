import { describe, expect, it } from "vitest";
import type { CustomBerryRecord } from "@pokemon-explorer/database";
import type { BerryDetail } from "@pokemon-explorer/pokeapi";
import { toBerryDetailViewModel } from "./berry-detail-view-model";

const officialBerryResult = {
  berry: {
    id: 1,
    name: "cheri",
    growth_time: 3,
    max_harvest: 5,
    natural_gift_power: 60,
    size: 20,
    smoothness: 25,
    firmness: { name: "soft", url: "https://pokeapi.co/api/v2/berry-firmness/2/" },
    flavors: [
      {
        potency: 10,
        flavor: { name: "spicy", url: "https://pokeapi.co/api/v2/berry-flavor/1/" },
      },
    ],
    item: { name: "cheri-berry", url: "https://pokeapi.co/api/v2/item/126/" },
    natural_gift_type: { name: "fire", url: "https://pokeapi.co/api/v2/type/10/" },
  } satisfies BerryDetail,
  effects: ["Restores a small amount of HP."],
  itemSprite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/cheri-berry.png",
};

const hopoBerryResult = {
  berry: {
    id: 67,
    name: "hopo",
    growth_time: null,
    max_harvest: null,
    natural_gift_power: null,
    size: null,
    smoothness: null,
    soil_dryness: null,
    firmness: null,
    flavors: [],
    item: { name: "hopo-berry", url: "https://pokeapi.co/api/v2/item/9999/" },
    natural_gift_type: null,
  } satisfies BerryDetail,
  effects: [],
  itemSprite: null,
};

const customBerry: CustomBerryRecord = {
  id: "a9f2c1d0-4c9a-4d88-9b0a-2b3f8a1e6d10",
  name: "moonberry",
  slug: "custom-a9f2c1d0-4c9a-4d88-9b0a-2b3f8a1e6d10",
  firmness: "very soft",
  growthTime: 8,
  maxHarvest: 4,
  naturalGiftPower: 70,
  size: 30,
  smoothness: 20,
  effect: "Restores energy after a battle.",
  flavors: { spicy: 0, dry: 10, sweet: 80, bitter: 0, sour: 20 },
  createdAt: "2026-12-16T00:00:00.000Z",
};

describe("toBerryDetailViewModel", () => {
  it("maps official berry properties, flavors, and effects", () => {
    const viewModel = toBerryDetailViewModel(officialBerryResult);

    expect(viewModel.isCustom).toBe(false);
    expect(viewModel.idLabel).toBe("Berry #001");
    expect(viewModel.displayName).toBe("Cheri");
    expect(viewModel.properties).toContainEqual({ label: "Firmness", value: "Soft" });
    expect(viewModel.flavors).toEqual([{ flavor: "spicy", potency: 10 }]);
    expect(viewModel.effects).toEqual(["Restores a small amount of HP."]);
    expect(viewModel.itemSpriteUrl).toContain("cheri-berry.png");
  });

  it("shows a safe fallback for Hopo Berry properties that PokéAPI marks unavailable", () => {
    const viewModel = toBerryDetailViewModel(hopoBerryResult);

    expect(viewModel.displayName).toBe("Hopo");
    expect(viewModel.properties).toEqual([
      { label: "Firmness", value: "Not available" },
      { label: "Growth time", value: "Not available" },
      { label: "Max harvest", value: "Not available" },
      { label: "Natural Gift power", value: "Not available" },
      { label: "Size", value: "Not available" },
      { label: "Smoothness", value: "Not available" },
    ]);
    expect(viewModel.flavors).toEqual([]);
    expect(viewModel.itemSpriteUrl).toBeNull();
  });

  it("maps custom berry records without an official item sprite", () => {
    const viewModel = toBerryDetailViewModel(customBerry);

    expect(viewModel.isCustom).toBe(true);
    expect(viewModel.idLabel).toBe("Custom entry");
    expect(viewModel.displayName).toBe("Moonberry");
    expect(viewModel.properties).toContainEqual({ label: "Growth time", value: "8 hours" });
    expect(viewModel.flavors).toContainEqual({ flavor: "sweet", potency: 80 });
    expect(viewModel.effects).toEqual(["Restores energy after a battle."]);
    expect(viewModel.itemSpriteUrl).toBeNull();
  });
});
