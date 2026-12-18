"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import {
  createApiFailure,
  createApiSuccess,
  createCustomBerryRequestSchema,
  type ApiResponse,
  type CreateCustomBerryRequest,
  type CreateCustomBerryResponse,
} from "@pokemon-explorer/contracts";
import { createCustomBerry } from "@pokemon-explorer/database";
import { getBerryIndex } from "@pokemon-explorer/pokeapi";

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}

export async function createCustomBerryAction(
  input: CreateCustomBerryRequest,
): Promise<ApiResponse<CreateCustomBerryResponse>> {
  const requestId = randomUUID();
  const parsed = createCustomBerryRequestSchema.safeParse(input);

  if (!parsed.success) {
    return createApiFailure(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Please check your input.",
      requestId,
      parsed.error.issues,
    );
  }

  try {
    const officialIndex = await getBerryIndex();
    if (officialIndex.results.some((entry) => entry.name === parsed.data.name)) {
      return createApiFailure(
        "NAME_ALREADY_EXISTS",
        "That name is already used by an official berry.",
        requestId,
      );
    }

    const created = await createCustomBerry(parsed.data);
    revalidatePath("/berries");
    return createApiSuccess(created, requestId);
  } catch (error) {
    if (isUniqueViolation(error)) {
      return createApiFailure(
        "NAME_ALREADY_EXISTS",
        "A custom berry with this name already exists.",
        requestId,
      );
    }

    console.error(`[Action:${requestId}] Failed to create custom berry.`, error);
    return createApiFailure(
      "CREATE_BERRY_FAILED",
      "We could not save this berry. Please try again.",
      requestId,
    );
  }
}
