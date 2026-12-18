import type { BerryListRequest } from "@pokemon-explorer/contracts";

export const berryKeys = {
  all: ["berries"] as const,
  lists: () => [...berryKeys.all, "list"] as const,
  list: (params: BerryListRequest) =>
    [...berryKeys.lists(), { q: params.q, page: params.page }] as const,
  details: () => [...berryKeys.all, "detail"] as const,
  detail: (slug: string) => [...berryKeys.details(), slug] as const,
};
