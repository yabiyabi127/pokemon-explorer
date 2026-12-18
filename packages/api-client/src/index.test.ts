import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { ApiClientError, requestApi } from "./index";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("requestApi", () => {
  it("returns validated data from the standard success envelope", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: true,
            data: { count: 3 },
            meta: { requestId: "test-request" },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );

    await expect(requestApi("/api/test", z.object({ count: z.number() }))).resolves.toEqual({
      count: 3,
    });
  });

  it("throws a typed error from the standard failure envelope", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: false,
            error: { code: "NOT_FOUND", message: "Record not found." },
            meta: { requestId: "test-request" },
          }),
          { status: 404, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );

    await expect(requestApi("/api/test", z.object({ count: z.number() }))).rejects.toMatchObject({
      name: "ApiClientError",
      code: "NOT_FOUND",
      status: 404,
      message: "Record not found.",
    });
  });

  it("rejects a payload that violates the endpoint response schema", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: true,
            data: { count: "three" },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );

    await expect(requestApi("/api/test", z.object({ count: z.number() }))).rejects.toBeInstanceOf(
      ApiClientError,
    );
  });
});
