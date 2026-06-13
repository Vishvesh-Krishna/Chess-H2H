import { test, expect } from "@playwright/test";

test("theme toggle changes data-theme attribute", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");

  await expect(html).toHaveAttribute("data-theme", "dark");

  await page
    .getByRole("button", { name: /Switch to.*theme/i })
    .first()
    .click();
  await expect(html).toHaveAttribute("data-theme", "light");

  await page
    .getByRole("button", { name: /Switch to.*theme/i })
    .first()
    .click();
  await expect(html).toHaveAttribute("data-theme", "dark");
});
