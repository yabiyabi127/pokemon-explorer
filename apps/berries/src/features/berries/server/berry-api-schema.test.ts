import { describe, expect, it } from "vitest";
import { berryDetailSchema } from "@pokemon-explorer/pokeapi/schemas";

describe("berryDetailSchema", () => {
  it("accepts nullable metadata returned for newer berries such as Hopo", () => {
    const payload = {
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
      item: {
        name: "hopo-berry",
        url: "https://pokeapi.co/api/v2/item/9999/",
      },
      natural_gift_type: null,
    };

    expect(berryDetailSchema.safeParse(payload).success).toBe(true);
  });

  it("accepts omitted nullable metadata fields", () => {
    const payload = {
      id: 67,
      name: "hopo",
      firmness: null,
      flavors: [],
      item: {
        name: "hopo-berry",
        url: "https://pokeapi.co/api/v2/item/9999/",
      },
      natural_gift_type: null,
    };

    expect(berryDetailSchema.safeParse(payload).success).toBe(true);
  });
});
