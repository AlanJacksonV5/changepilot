import { expect, test } from "@playwright/test";

test("pilot campaign explains the offer and links to a working demo", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/pilot.html");
  await expect(page.getByRole("heading", { name: "ChangePilot", exact: true })).toBeVisible();
  await expect(page.getByText("Turn one small change into a clear price and deadline.")).toBeVisible();

  const screenshot = page.getByRole("img", { name: /ChangePilot workspace/ });
  await expect(screenshot).toBeVisible();
  expect(await screenshot.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth === 1200)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.screenshot({ path: "artifacts/pilot-desktop.png", fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.screenshot({ path: "artifacts/pilot-mobile.png", fullPage: true });

  await page.getByRole("link", { name: "Try the interactive demo" }).click();
  await expect(page.getByRole("heading", { name: "Northstar Coffee website" })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test("pilot application preserves campaign attribution in the issue form", async ({ page }) => {
  await page.goto("/pilot.html?utm_source=reddit&utm_medium=community&utm_campaign=pilot_2026_12");

  const applyLink = page.getByRole("link", { name: "Apply for the pilot", exact: true });
  const href = await applyLink.getAttribute("href");
  const url = new URL(href ?? "");

  expect(url.searchParams.get("template")).toBe("pilot.yml");
  expect(url.searchParams.get("source")).toBe("reddit / community / pilot_2026_12");
});
