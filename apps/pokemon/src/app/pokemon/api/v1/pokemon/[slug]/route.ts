import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  createApiFailure,
  createApiSuccess,
  type ApiFailure,
  type ApiSuccess,
  type PokemonDetailResponse,
} from "@pokemon-explorer/contracts";
import { getPokemonDetailBySlug } from "@/features/pokemon/server/catalog";
import { toPokemonDetailViewModel } from "@/features/pokemon/server/pokemon-detail-view-model";

type RouteContext = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: RouteContext) {
  const requestId = randomUUID();
  const { slug } = await params;

  try {
    const pokemon = await getPokemonDetailBySlug(slug);
    if (!pokemon) {
      const body: ApiFailure = createApiFailure(
        "POKEMON_NOT_FOUND",
        "The requested Pokémon was not found.",
        requestId,
      );
      return NextResponse.json(body, { status: 404 });
    }

    const data = toPokemonDetailViewModel(pokemon);
    const body: ApiSuccess<PokemonDetailResponse> = createApiSuccess(data, requestId);
    return NextResponse.json(body, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error(`[API:${requestId}] Failed to load Pokémon detail for ${slug}.`, error);
    const body: ApiFailure = createApiFailure(
      "POKEMON_DETAIL_FAILED",
      "Unable to load this Pokémon. Please try again.",
      requestId,
    );
    return NextResponse.json(body, { status: 502 });
  }
}
