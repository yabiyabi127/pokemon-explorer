import { describe, expect, it } from "vitest";
import { buildCatalogSearchHref } from "./build-catalog-search-href";

describe("buildCatalogSearchHref", () => {
  it("trims the search term and resets pagination", () => {
    expect(buildCatalogSearchHref("/pokemon", "page=4&sort=name", "  pikachu  ")).toBe(
      "/pokemon?sort=name&q=pikachu",
    );
  });

  it("removes the search term when the query is empty", () => {
    expect(buildCatalogSearchHref("/pokemon", "q=bulbasaur&page=2", "   ")).toBe(
      "/pokemon",
    );
  });

  it("preserves unrelated URL parameters", () => {
    expect(buildCatalogSearchHref("/pokemon", "tab=custom&source=community", "eevee")).toBe(
      "/pokemon?tab=custom&source=community&q=eevee",
    );
  });

  it("does not add a question mark when no parameters remain", () => {
    expect(buildCatalogSearchHref("/pokemon", "page=1", "")).toBe("/pokemon");
  });
});
