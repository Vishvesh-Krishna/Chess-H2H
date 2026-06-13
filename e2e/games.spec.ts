import { test, expect } from "@playwright/test";

test("game list renders", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("demoMode", "true");
  });
  await page.goto("/games");
  await expect(page.getByRole("list", { name: "Game list" })).toBeVisible();
});

test("filter buttons are present", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("demoMode", "true");
  });
  await page.goto("/games");
  const filterGroup = page.getByRole("group", { name: "Result filter" });
  await expect(filterGroup.getByRole("button", { name: "All" })).toBeVisible();
  await expect(
    filterGroup.getByRole("button", { name: "Vish Wins" }),
  ).toBeVisible();
  await expect(
    filterGroup.getByRole("button", { name: "Nithin Wins" }),
  ).toBeVisible();
  await expect(
    filterGroup.getByRole("button", { name: "Draws" }),
  ).toBeVisible();
});

test("clicking game navigates to analysis", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("demoMode", "true");
  });
  await page.goto("/games");
  const gameList = page.getByRole("list", { name: "Game list" });
  await gameList.getByRole("listitem").first().click();
  await expect(page).toHaveURL(/\/analysis\?gameId=/);
});
