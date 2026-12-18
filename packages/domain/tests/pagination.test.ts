import { describe, expect, it } from "vitest";
import { paginate } from "../src/pagination";

describe("paginate", () => {
  it("returns the requested page and correct metadata", () => {
    const result = paginate([1, 2, 3, 4, 5], 2, 2);
    expect(result.items).toEqual([3, 4]);
    expect(result.currentPage).toBe(2);
    expect(result.totalPages).toBe(3);
    expect(result.hasPrevious).toBe(true);
    expect(result.hasNext).toBe(true);
  });

  it("clamps a page that exceeds the final page", () => {
    const result = paginate(["a", "b", "c"], 99, 2);
    expect(result.currentPage).toBe(2);
    expect(result.items).toEqual(["c"]);
    expect(result.hasNext).toBe(false);
  });

  it("handles empty collections without producing page zero", () => {
    const result = paginate([], 1, 20);
    expect(result.items).toEqual([]);
    expect(result.currentPage).toBe(1);
    expect(result.totalPages).toBe(1);
  });

  it("rejects invalid page sizes", () => {
    expect(() => paginate([1], 1, 0)).toThrow(RangeError);
  });
});
