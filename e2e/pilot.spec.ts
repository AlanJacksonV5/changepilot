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

test("pilot offers private form and email alternatives alongside GitHub", async ({ page }) => {
  await page.goto("/pilot.html?utm_source=reddit&utm_medium=community&utm_campaign=pilot_2026_12");

  const formLink = page.getByRole("link", { name: "Private application form", exact: true });
  const emailLink = page.getByRole("link", { name: "Email", exact: true });
  await expect(formLink).toBeVisible();
  await expect(emailLink).toBeVisible();

  const form = new URL((await formLink.getAttribute("href")) ?? "");
  expect(form.origin).toBe("https://forms.example.com");
  expect(form.searchParams.get("utm_source")).toBe("reddit");
  expect(form.searchParams.get("utm_medium")).toBe("community");
  expect(form.searchParams.get("utm_campaign")).toBe("pilot_2026_12");
  expect(await formLink.getAttribute("target")).toBe("_blank");

  const email = new URL((await emailLink.getAttribute("href")) ?? "");
  expect(email.protocol).toBe("mailto:");
  expect(email.pathname).toBe("pilot@example.com");
  expect(email.searchParams.get("body")).toContain("Source: reddit / community / pilot_2026_12");
});
