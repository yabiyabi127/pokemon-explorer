import { expect, test, type Page } from "@playwright/test";

const zones = [
  { path: "pokemon", resource: "pokemon", names: ["bulbasaur", "charmander", "pikachu"] },
  { path: "berries", resource: "berries", names: ["cheri", "chesto", "oran"] },
] as const;

type Zone = (typeof zones)[number];

// Deterministic browser-level BFF stub. This isolates CSR navigation/cache tests
// from PokéAPI availability and the state of the developer's PostgreSQL database.
async function mockCatalog(page: Page, zone: Zone) {
  const requests: { q: string; page: number }[] = [];
  let unavailable = false;
  await page.route(
    (url) => url.pathname === `/${zone.path}/api/v1/${zone.resource}`,
    async (route) => {
      const url = new URL(route.request().url());
      const q = url.searchParams.get("q") ?? "";
      const requestedPage = Number(url.searchParams.get("page") ?? 1);
      requests.push({ q, page: requestedPage });
      if (unavailable) {
        await route.fulfill({
          status: 502,
          json: { success: false, error: { code: "CATALOG_FAILED", message: "Test unavailable" } },
        });
        return;
      }

      const pageSize = zone.path === "pokemon" ? 24 : 20;
      const base = zone.names.map((name, index) => ({
        id: index + 1,
        name,
        slug: name,
        source: "official",
        imageUrl: null,
        ...(zone.path === "pokemon" ? { types: ["normal"] } : { firmness: "soft" }),
      }));
      const extra = Array.from({ length: pageSize - 1 }, (_, index) => ({
        ...base[0]!,
        id: index + 100,
        slug: `fixture-${index}`,
        name: `fixture-${index}`,
      }));
      const filtered = [base[0]!, ...extra, ...base.slice(1)].filter((item) =>
        item.name.includes(q.toLowerCase()),
      );
      const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
      const currentPage = Math.max(1, Math.min(totalPages, requestedPage));
      await route.fulfill({
        status: 200,
        json: {
          success: true,
          data: {
            items: filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize),
            currentPage,
            pageSize,
            totalItems: filtered.length,
            totalPages,
            hasPrevious: currentPage > 1,
            hasNext: currentPage < totalPages,
          },
        },
      });
    },
  );
  return {
    requests,
    setUnavailable: (value: boolean) => {
      unavailable = value;
    },
  };
}

for (const zone of zones) {
  test(`${zone.path}: browser API, pagination cache, search reset, empty result`, async ({
    page,
  }) => {
    const api = await mockCatalog(page, zone);
    const catalogNavigations: string[] = [];
    page.on("request", (request) => {
      if (new URL(request.url()).pathname === `/${zone.path}`) {
        catalogNavigations.push(request.url());
      }
    });
    await page.goto(`/${zone.path}`);
    const first = page.getByRole("heading", { name: zone.names[0], exact: true });
    const last = page.getByRole("heading", { name: zone.names[2], exact: true });
    const next = page.getByRole("button", { name: "Next", exact: true });
    await expect(first).toBeVisible();
    await expect(next).toBeEnabled();
    expect(api.requests).toEqual([{ q: "", page: 1 }]);

    await next.click();
    await expect(page).toHaveURL(new RegExp(`/${zone.path}\\?page=2$`));
    await expect(last).toBeVisible();
    await expect(next).toBeDisabled();
    expect(api.requests).toContainEqual({ q: "", page: 2 });

    await page.goBack();
    await expect(first).toBeVisible();
    expect(api.requests.filter((request) => !request.q && request.page === 1)).toHaveLength(1);
    await page.goForward();
    await expect(last).toBeVisible();
    expect(api.requests.filter((request) => !request.q && request.page === 2)).toHaveLength(1);

    const search = page.getByRole("textbox", { name: /search/i });
    await search.fill(zone.names[2]);
    await expect(page).toHaveURL(new RegExp(`/${zone.path}\\?q=${zone.names[2]}$`));
    await expect(last).toBeVisible();
    await expect(first).toHaveCount(0);
    await expect.poll(() => api.requests.at(-1)).toEqual({ q: zone.names[2], page: 1 });

    await search.fill("not-a-real-record");
    await expect(
      page.getByText(zone.path === "pokemon" ? "No Pokémon found" : "No berries found"),
    ).toBeVisible();
    await search.clear();
    await expect(first).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`/${zone.path}$`));
    expect(catalogNavigations).toHaveLength(1);
  });

  test(`${zone.path}: URL normalization, BFF error and retry`, async ({ page }) => {
    const api = await mockCatalog(page, zone);
    api.setUnavailable(true);
    await page.goto(`/${zone.path}?q=${zone.names[0]}&page=invalid`);
    const retry = page.getByRole("button", { name: "Retry", exact: true });
    await expect(retry).toBeVisible({ timeout: 15_000 });
    expect(api.requests.every((request) => request.page === 1 && request.q === zone.names[0])).toBe(
      true,
    );
    api.setUnavailable(false);
    await retry.click();
    await expect(page.getByRole("heading", { name: zone.names[0], exact: true })).toBeVisible();
  });

  test(`${zone.path}: real BFF rejects invalid page through shell`, async ({ request }) => {
    const response = await request.get(`/${zone.path}/api/v1/${zone.resource}?q=&page=0`);
    expect(response.status()).toBe(400);
    expect(await response.json()).toMatchObject({
      success: false,
      error: { code: "VALIDATION_ERROR" },
    });
  });
}
