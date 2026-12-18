import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  createApiFailure,
  createApiSuccess,
  pokemonListRequestSchema,
  type ApiFailure,
  type ApiSuccess,
  type PokemonListResponse,
} from "@pokemon-explorer/contracts";
import { getPokemonCatalogPage } from "@/features/pokemon/server/catalog";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const requestId = randomUUID();
  const parsed = pokemonListRequestSchema.safeParse({
    q: request.nextUrl.searchParams.get("q") ?? "",
    page: request.nextUrl.searchParams.get("page") ?? "1",
  });

  if (!parsed.success) {
    const body: ApiFailure = createApiFailure(
      "VALIDATION_ERROR",
      "The Pokémon list request is invalid.",
      requestId,
      parsed.error.issues,
    );
    return NextResponse.json(body, { status: 400 });
  }

  try {
    const data = await getPokemonCatalogPage({
      query: parsed.data.q,
      page: parsed.data.page,
    });
    const body: ApiSuccess<PokemonListResponse> = createApiSuccess(data, requestId);
    return NextResponse.json(body, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error(`[API:${requestId}] Failed to load Pokémon catalog.`, error);
    const body: ApiFailure = createApiFailure(
      "POKEMON_CATALOG_FAILED",
      "Unable to load the Pokémon catalog. Please try again.",
      requestId,
    );
    return NextResponse.json(body, { status: 502 });
  }
}
