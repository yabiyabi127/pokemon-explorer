/** Builds a search URL while preserving unrelated query parameters and resetting pagination. */
export function buildCatalogSearchHref(
  pathname: string,
  serializedSearchParams: string,
  query: string,
): string {
  const params = new URLSearchParams(serializedSearchParams);
  const normalizedQuery = query.trim();

  if (normalizedQuery) {
    params.set("q", normalizedQuery);
  } else {
    params.delete("q");
  }

  params.delete("page");

  const queryString = params.toString();
  return queryString ? `${pathname}?${queryString}` : pathname;
}
