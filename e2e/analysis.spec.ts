import { test, expect } from "@playwright/test";

test("loads from game click", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("demoMode", "true");
  });
  await page.goto("/games");
  const gameList = page.getByRole("list", { name: "Game list" });
  await gameList.getByRole("listitem").first().click();
  await expect(page).toHaveURL(/\/analysis\?gameId=/);
});

test("analysis toolbar is visible", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("demoMode", "true");
  });
  await page.goto("/games");
  const gameList = page.getByRole("list", { name: "Game list" });
  await gameList.getByRole("listitem").first().click();
  await expect(
    page.getByRole("toolbar", { name: "Analysis controls" }),
  ).toBeVisible();
});

test("back and flip buttons are present", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("demoMode", "true");
  });
  await page.goto("/games");
  const gameList = page.getByRole("list", { name: "Game list" });
  await gameList.getByRole("listitem").first().click();
  await expect(
    page.getByRole("button", { name: "Back to games list" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Flip board" }),
  ).toBeVisible();
});
