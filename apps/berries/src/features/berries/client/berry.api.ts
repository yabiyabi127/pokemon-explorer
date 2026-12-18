import {
  berryDetailResponseSchema,
  berryListResponseSchema,
  type BerryListRequest,
} from "@pokemon-explorer/contracts";
import { requestApi } from "@pokemon-explorer/api-client";

const API_BASE_PATH = "/berries/api/v1/berries";

export const berryApi = {
  getList(params: BerryListRequest, signal?: AbortSignal) {
    const search = new URLSearchParams({
      q: params.q,
      page: String(params.page),
    });

    return requestApi(`${API_BASE_PATH}?${search.toString()}`, berryListResponseSchema, {
      method: "GET",
      cache: "no-store",
      signal,
    });
  },

  getDetail(slug: string, signal?: AbortSignal) {
    return requestApi(`${API_BASE_PATH}/${encodeURIComponent(slug)}`, berryDetailResponseSchema, {
      method: "GET",
      cache: "no-store",
      signal,
    });
  },
};
