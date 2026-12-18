import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  createApiFailure,
  createApiSuccess,
  type ApiFailure,
  type ApiSuccess,
  type BerryDetailResponse,
} from "@pokemon-explorer/contracts";
import { getBerryDetailBySlug } from "@/features/berries/server/catalog";
import { toBerryDetailViewModel } from "@/features/berries/server/berry-detail-view-model";

type RouteContext = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: RouteContext) {
  const requestId = randomUUID();
  const { slug } = await params;

  try {
    const berry = await getBerryDetailBySlug(slug);
    if (!berry) {
      const body: ApiFailure = createApiFailure(
        "BERRY_NOT_FOUND",
        "The requested Berry was not found.",
        requestId,
      );
      return NextResponse.json(body, { status: 404 });
    }

    const data = toBerryDetailViewModel(berry);
    const body: ApiSuccess<BerryDetailResponse> = createApiSuccess(data, requestId);
    return NextResponse.json(body, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error(`[API:${requestId}] Failed to load Berry detail for ${slug}.`, error);
    const body: ApiFailure = createApiFailure(
      "BERRY_DETAIL_FAILED",
      "Unable to load this Berry. Please try again.",
      requestId,
    );
    return NextResponse.json(body, { status: 502 });
  }
}
