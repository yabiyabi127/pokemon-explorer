import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  berryListRequestSchema,
  createApiFailure,
  createApiSuccess,
  type ApiFailure,
  type ApiSuccess,
  type BerryListResponse,
} from "@pokemon-explorer/contracts";
import { getBerryCatalogPage } from "@/features/berries/server/catalog";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const requestId = randomUUID();
  const parsed = berryListRequestSchema.safeParse({
    q: request.nextUrl.searchParams.get("q") ?? "",
    page: request.nextUrl.searchParams.get("page") ?? "1",
  });

  if (!parsed.success) {
    const body: ApiFailure = createApiFailure(
      "VALIDATION_ERROR",
      "The Berry list request is invalid.",
      requestId,
      parsed.error.issues,
    );
    return NextResponse.json(body, { status: 400 });
  }

  try {
    const data = await getBerryCatalogPage({
      query: parsed.data.q,
      page: parsed.data.page,
    });
    const body: ApiSuccess<BerryListResponse> = createApiSuccess(data, requestId);
    return NextResponse.json(body, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error(`[API:${requestId}] Failed to load Berry catalog.`, error);
    const body: ApiFailure = createApiFailure(
      "BERRY_CATALOG_FAILED",
      "Unable to load the Berry catalog. Please try again.",
      requestId,
    );
    return NextResponse.json(body, { status: 502 });
  }
}
