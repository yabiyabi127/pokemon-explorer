import { describe, expect, it } from "vitest";
import {
  apiResponseSchema,
  berryListRequestSchema,
  berryListResponseSchema,
  pokemonListRequestSchema,
  pokemonListResponseSchema,
  readCatalogListRequest,
} from "../src";

describe("API contracts", () => {
  it("normalizes valid Pokémon list query parameters", () => {
    expect(pokemonListRequestSchema.parse({ q: "  pika  ", page: "2" })).toEqual({
      q: "pika",
      page: 2,
    });
  });

  it("rejects an invalid pagination value", () => {
    expect(pokemonListRequestSchema.safeParse({ q: "", page: "0" }).success).toBe(false);
  });

  it("normalizes Berry list defaults", () => {
    expect(berryListRequestSchema.parse({})).toEqual({ q: "", page: 1 });
  });

  it("validates a typed success envelope", () => {
    const schema = apiResponseSchema(pokemonListResponseSchema);
    expect(
      schema.safeParse({
        success: true,
        data: {
          items: [],
          currentPage: 1,
          pageSize: 24,
          totalItems: 0,
          totalPages: 1,
          hasPrevious: false,
          hasNext: false,
        },
        meta: { requestId: "request-1" },
      }).success,
    ).toBe(true);
  });

  it("validates the Berry catalog response shape", () => {
    expect(
      berryListResponseSchema.safeParse({
        items: [],
        currentPage: 1,
        pageSize: 20,
        totalItems: 0,
        totalPages: 1,
        hasPrevious: false,
        hasNext: false,
      }).success,
    ).toBe(true);
  });
});

describe("Browser catalog URL normalization", () => {
  it("uses default values on first load", () => {
    expect(readCatalogListRequest(new URLSearchParams())).toEqual({ q: "", page: 1 });
  });

  it("normalizes deep links and strips surrounding search whitespace", () => {
    expect(readCatalogListRequest(new URLSearchParams("q=++pika++&page=2"))).toEqual({
      q: "pika",
      page: 2,
    });
  });

  it.each(["abc", "2.5", "-3", "0", "Infinity"])("normalizes an invalid page: %s", (page) => {
    expect(readCatalogListRequest(new URLSearchParams({ page })).page).toBe(1);
  });

  it("clamps oversized pages and search text before API validation", () => {
    const request = readCatalogListRequest(
      new URLSearchParams({ q: "x".repeat(100), page: "20000" }),
    );
    expect(request.q).toHaveLength(80);
    expect(request.page).toBe(10_000);
    expect(berryListRequestSchema.safeParse(request).success).toBe(true);
  });
});
