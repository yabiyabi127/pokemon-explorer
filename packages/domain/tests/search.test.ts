import { describe, expect, it } from "vitest";
import { filterBySearch, getResourceIdFromUrl, isUuid, normalizeSearch, titleCase } from "../src/search";

describe("search utilities", () => {
  it("normalizes whitespace and casing", () => {
    expect(normalizeSearch("  PIKACHU  ")).toBe("pikachu");
  });

  it("filters using a caller-provided search projection", () => {
    const values = [{ name: "Bulbasaur" }, { name: "Pikachu" }];
    expect(filterBySearch(values, "pika", (value) => value.name)).toEqual([{ name: "Pikachu" }]);
  });

  it("extracts a numeric resource id from a PokéAPI URL", () => {
    expect(getResourceIdFromUrl("https://pokeapi.co/api/v2/pokemon/25/")).toBe(25);
  });

  it("rejects malformed resource URLs", () => {
    expect(() => getResourceIdFromUrl("https://example.com/pokemon/unknown/")).toThrow();
  });

  it("validates UUIDs and formats resource names", () => {
    expect(isUuid("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
    expect(isUuid("not-a-uuid")).toBe(false);
    expect(titleCase("mr-mime")).toBe("Mr Mime");
  });
});
