import { test, expect } from "@playwright/test";

test("page loads with title", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Vish vs Nithin/);
});

test("shows scoreboard with player names", async ({ page }) => {
  // Enable demo mode so games are loaded and scoreboard shows data
  await page.addInitScript(() => {
    localStorage.setItem("demoMode", "true");
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByText("VISH", { exact: true })).toBeVisible({ timeout: 10000 });
  await expect(page.getByText("NITHIN", { exact: true })).toBeVisible({ timeout: 10000 });
});

test("navigation to Games page works", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("list").first().getByText("Games").click();
  await expect(page).toHaveURL(/\/games/);
});
