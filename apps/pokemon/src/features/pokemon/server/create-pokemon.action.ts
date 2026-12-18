"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import {
  createApiFailure,
  createApiSuccess,
  createCustomPokemonRequestSchema,
  type ApiResponse,
  type CreateCustomPokemonRequest,
  type CreateCustomPokemonResponse,
} from "@pokemon-explorer/contracts";
import { createCustomPokemon } from "@pokemon-explorer/database";
import { getPokemonIndex } from "@pokemon-explorer/pokeapi";

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}

export async function createCustomPokemonAction(
  input: CreateCustomPokemonRequest,
): Promise<ApiResponse<CreateCustomPokemonResponse>> {
  const requestId = randomUUID();
  const parsed = createCustomPokemonRequestSchema.safeParse(input);

  if (!parsed.success) {
    return createApiFailure(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Please check your input.",
      requestId,
      parsed.error.issues,
    );
  }

  try {
    const officialIndex = await getPokemonIndex();
    if (officialIndex.results.some((entry) => entry.name === parsed.data.name)) {
      return createApiFailure(
        "NAME_ALREADY_EXISTS",
        "That name is already used by an official Pokémon.",
        requestId,
      );
    }

    const created = await createCustomPokemon(parsed.data);
    revalidatePath("/pokemon");
    return createApiSuccess(created, requestId);
  } catch (error) {
    if (isUniqueViolation(error)) {
      return createApiFailure(
        "NAME_ALREADY_EXISTS",
        "A custom Pokémon with this name already exists.",
        requestId,
      );
    }

    console.error(`[Action:${requestId}] Failed to create custom Pokémon.`, error);
    return createApiFailure(
      "CREATE_POKEMON_FAILED",
      "We could not save this Pokémon. Please try again.",
      requestId,
    );
  }
}
