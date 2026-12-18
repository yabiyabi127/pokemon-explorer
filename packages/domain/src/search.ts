export function normalizeSearch(value: string): string {
  return value.normalize("NFKD").trim().toLocaleLowerCase("en");
}

export function filterBySearch<T>(items: T[], query: string, getSearchText: (item: T) => string): T[] {
  const normalizedQuery = normalizeSearch(query);
  if (!normalizedQuery) return items;

  return items.filter((item) => normalizeSearch(getSearchText(item)).includes(normalizedQuery));
}

export function getResourceIdFromUrl(resourceUrl: string): number {
  const lastSegment = resourceUrl.split("/").filter(Boolean).at(-1);
  const id = Number(lastSegment);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new Error(`Unable to extract a valid resource id from URL: ${resourceUrl}`);
  }
  return id;
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function titleCase(value: string): string {
  return value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
