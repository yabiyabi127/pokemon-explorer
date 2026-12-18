import { apiResponseSchema } from "@pokemon-explorer/contracts";
import type { ApiResponse } from "@pokemon-explorer/contracts";
import type { z } from "zod";

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

/**
 * Typed JSON client. It validates the shared success/error envelope and then
 * validates the payload against the endpoint's response schema at runtime.
 */
export async function requestApi<TSchema extends z.ZodTypeAny>(
  url: string,
  dataSchema: TSchema,
  init: RequestInit = {},
): Promise<z.output<TSchema>> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  const response = await fetch(url, {
    ...init,
    headers,
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiClientError(
      "The API returned an invalid JSON response.",
      "INVALID_JSON_RESPONSE",
      response.status,
    );
  }

  const parsed = apiResponseSchema(dataSchema).safeParse(payload);
  if (!parsed.success) {
    throw new ApiClientError(
      "The API response does not match the expected contract.",
      "INVALID_API_RESPONSE",
      response.status,
      parsed.error.issues,
    );
  }

  // Zod validates this envelope at runtime. Casting to the shared discriminated
  // union gives TypeScript a stable narrowing target for generic Zod schemas.
  const envelope = parsed.data as ApiResponse<z.output<TSchema>>;

  if (envelope.success === false) {
    throw new ApiClientError(
      envelope.error.message,
      envelope.error.code,
      response.status,
      envelope.error.details,
    );
  }

  if (!response.ok) {
    throw new ApiClientError(
      "The API request failed.",
      "HTTP_ERROR",
      response.status,
    );
  }

  return envelope.data;
}
