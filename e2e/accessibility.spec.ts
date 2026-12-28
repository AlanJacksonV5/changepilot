import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const pages = [
  { name: "app", path: "./" },
  { name: "pilot", path: "./pilot.html" },
  { name: "template", path: "./template.html" },
];

async function expectNoSeriousViolations(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  const violations = results.violations.filter(
    (violation) => violation.impact === "serious" || violation.impact === "critical",
  );
  const summary = violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    nodes: violation.nodes.map((node) => ({
      target: node.target,
      contrast: node.failureSummary
        ?.split("\n")
        .map((line) => line.trim())
        .find((line) => line.startsWith("Element has insufficient")),
    })),
  }));

  if (summary.length > 0) {
    console.log(JSON.stringify({ path, summary }, null, 2));
  }
  expect(violations.map((violation) => violation.id)).toEqual([]);
}

for (const { name, path } of pages) {
  test(`${name} has no serious WCAG violations at desktop width`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await expectNoSeriousViolations(page, path);
  });

  test(`${name} has no serious WCAG violations at mobile width`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await expectNoSeriousViolations(page, path);
  });
}

test("project dialog moves and restores keyboard focus", async ({ page }) => {
  await page.goto("./");
  const trigger = page.getByRole("button", { name: "Project settings" });
  await trigger.click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel(/Project name/)).toBeFocused();

  for (let index = 0; index < 8; index += 1) {
    await page.keyboard.press("Tab");
    expect(
      await dialog.evaluate((node) => node.contains(document.activeElement)),
    ).toBe(true);
  }

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("closed mobile navigation is not keyboard focusable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");

  const navigation = page.locator("#project-navigation");
  await expect(navigation).toHaveAttribute("inert", "");

  const menuButton = page.getByRole("button", { name: "Open navigation" });
  await menuButton.click();
  await expect(navigation).not.toHaveAttribute("inert", "");
  await expect(page.getByRole("button", { name: "Close navigation" }).last()).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(navigation).toHaveAttribute("inert", "");
  await expect(menuButton).toBeFocused();
});

test("storage failures do not crash the workspace and warn about backups", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new DOMException("Storage blocked", "SecurityError");
    };
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage full", "QuotaExceededError");
    };
  });

  await page.goto("./");
  await expect(page.getByRole("heading", { name: "Northstar Coffee website" })).toBeVisible();
  await expect(page.getByRole("status")).toContainText("not being saved in this browser");

  await page.getByRole("button", { name: "Add a client request" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

for (const { name, path } of pages) {
  test(`${name} has no page-level horizontal overflow at supported widths`, async ({ page }) => {
    for (const width of [390, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const dimensions = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(dimensions.scrollWidth, JSON.stringify(dimensions)).toBeLessThanOrEqual(
        dimensions.innerWidth + 1,
      );
    }
  });
}
