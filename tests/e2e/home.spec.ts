import { expect, test } from "@playwright/test";

test("home page exposes both product libraries", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /discover more/i })).toBeVisible();

  // Both the hero CTA and the Pokémon library card use this accessible name.
  const pokemonLinks = page.getByRole("link", { name: /explore pokémon/i });
  await expect(pokemonLinks).toHaveCount(2);
  for (const link of await pokemonLinks.all()) {
    await expect(link).toHaveAttribute("href", "/pokemon");
  }
  await expect(page.getByRole("link", { name: /discover berries/i })).toHaveAttribute(
    "href",
    "/berries",
  );
});
