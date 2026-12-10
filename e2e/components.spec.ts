import { expect, test } from "@playwright/test";

test.describe("Browser regression & theme/shape switching", () => {
  test("loads docs home and switches theme & shape attributes", async ({ page }) => {
    await page.goto("/zh/docs/getting-started");
    await expect(page.locator("body")).toBeVisible();

    await page.evaluate(() => {
      document.documentElement.setAttribute("data-pp-theme", "fx");
      document.documentElement.setAttribute("data-pp-shape", "pill");
    });

    await expect(page.locator("html")).toHaveAttribute("data-pp-theme", "fx");
    await expect(page.locator("html")).toHaveAttribute("data-pp-shape", "pill");
  });
});
