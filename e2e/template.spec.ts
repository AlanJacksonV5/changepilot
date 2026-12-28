import { expect, test } from "@playwright/test";

test("change order template can be copied, downloaded, and opened in the app", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);

  await page.goto("/template.html");
  await expect(
    page.getByRole("heading", { name: "Freelance change order template", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".template-paper pre")).toContainText("ADDITIONAL TOTAL");
  await expect(page.locator(".template-paper pre")).toContainText("CLIENT APPROVAL");

  await page.getByRole("button", { name: "Copy template", exact: true }).click();
  await expect(page.getByRole("button", { name: "Copied to clipboard" })).toBeVisible();
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toContain("FREELANCE CHANGE ORDER");
  expect(clipboard).toContain("Revised delivery date: [Date]");

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download .txt" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("freelance-change-order-template.txt");

  await page.screenshot({ path: "artifacts/template-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.screenshot({ path: "artifacts/template-mobile.png", fullPage: true });

  await page.getByRole("link", { name: "Open the free app" }).click();
  await expect(page.getByRole("heading", { name: "Northstar Coffee website" })).toBeVisible();
  expect(page.url()).toContain("utm_source=template");
  expect(pageErrors).toEqual([]);
});

test("template FAQ expands and pilot links to the template", async ({ page }) => {
  await page.goto("/pilot.html");
  await page.getByRole("link", { name: "Free template", exact: true }).first().click();
  await expect(page).toHaveURL(/template\.html$/);

  const faq = page.getByRole("group").filter({ hasText: "Is a change order the same as an invoice?" });
  await page.getByText("Is a change order the same as an invoice?", { exact: true }).click();
  await expect(faq.getByText("No. A change order agrees to new scope", { exact: false })).toBeVisible();
});

test("template CTAs preserve an inbound community campaign", async ({ page }) => {
  await page.goto("/template.html?utm_source=reddit&utm_medium=community&utm_campaign=pilot_2026_12");

  const pilotLink = page.getByRole("link", { name: "Paid pilot details", exact: true });
  const href = await pilotLink.getAttribute("href");
  const url = new URL(href ?? "", "http://127.0.0.1:4173/template.html");

  expect(url.pathname).toBe("/pilot.html");
  expect(url.hash).toBe("#pilot");
  expect(url.searchParams.get("utm_source")).toBe("reddit");
  expect(url.searchParams.get("utm_campaign")).toBe("pilot_2026_12");
});
