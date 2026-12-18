import { describe, expect, it } from "vitest";
import { createCustomBerrySchema, createCustomPokemonSchema } from "../src";

describe("custom catalog contracts", () => {
  it("accepts a valid custom Pokémon payload", () => {
    const result = createCustomPokemonSchema.safeParse({
      name: "Emberlyn",
      types: ["fire", "flying"],
      abilities: ["blaze"],
      hp: "70",
      attack: "85",
      defense: "60",
      specialAttack: "95",
      specialDefense: "70",
      speed: "100"
    });
    expect(result.success).toBe(true);
  });

  it("rejects Pokémon stats outside the supported range", () => {
    const result = createCustomPokemonSchema.safeParse({
      name: "Emberlyn",
      types: ["fire"],
      abilities: ["blaze"],
      hp: "999",
      attack: "85",
      defense: "60",
      specialAttack: "95",
      specialDefense: "70",
      speed: "100"
    });
    expect(result.success).toBe(false);
  });

  it("accepts a valid custom berry and its flavor profile", () => {
    const result = createCustomBerrySchema.safeParse({
      name: "Moonberry",
      firmness: "soft",
      growthTime: "4",
      maxHarvest: "5",
      naturalGiftPower: "60",
      size: "22",
      smoothness: "20",
      effect: "Restores a small amount of energy.",
      flavors: { spicy: "0", dry: "10", sweet: "80", bitter: "0", sour: "10" }
    });
    expect(result.success).toBe(true);
  });
});
