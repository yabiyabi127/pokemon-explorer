import { describe, expect, it } from "vitest";
import { buildBerrySearchHref } from "./build-berry-search-href";

describe("buildBerrySearchHref", () => {
  it("trims the search term and resets pagination", () => {
    expect(buildBerrySearchHref("/berries", "page=3&sort=name", "  oran  ")).toBe(
      "/berries?sort=name&q=oran",
    );
  });

  it("removes the search term when the query is empty", () => {
    expect(buildBerrySearchHref("/berries", "q=oran&page=2", "")).toBe("/berries");
  });
});
