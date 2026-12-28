import { expect, test } from "@playwright/test";

const artifacts = "artifacts";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Northstar Coffee website" })).toBeVisible();
});

test("sample calculations and responsive workspace", async ({ page }) => {
  const totals = page.getByRole("region", { name: "Change order totals" });
  await expect(totals.getByText("$2,375.00")).toBeVisible();
  await expect(totals.getByText("25 h")).toBeVisible();
  await expect(totals.getByText("+8 days")).toBeVisible();

  await page.screenshot({ path: `${artifacts}/desktop.png`, fullPage: true });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.screenshot({ path: `${artifacts}/desktop-1280.png`, fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${artifacts}/mobile.png`, fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);

  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.locator(".sidebar")).toHaveClass(/sidebar-open/);
  await page.screenshot({ path: `${artifacts}/mobile-navigation.png` });
  await page.locator(".sidebar-close").click();

  await page.getByRole("tab", { name: "Client message" }).click();
  await expect(page.getByLabel("Client message")).toContainText("Additional total: $2,375.00");
  await page.screenshot({ path: `${artifacts}/mobile-message.png`, fullPage: true });
});

test("project, request, paywall, pro and message workflow", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);

  await page.locator(".sidebar-section-heading").getByRole("button", { name: "New project" }).click();
  const projectDialog = page.getByRole("dialog");
  await expect(projectDialog.getByLabel(/Project name/)).toHaveValue("");
  await expect(projectDialog.getByLabel(/Client name/)).toHaveValue("");

  await projectDialog.getByLabel(/Project name/).fill("Acme redesign");
  await projectDialog.getByLabel(/Client name/).fill("Jordan Lee");
  await projectDialog.getByLabel(/Hourly rate/).fill("100");
  await projectDialog.getByLabel(/Original due date/).fill("2026-12-01");
  await projectDialog.getByLabel(/Your name/).fill("Alex");
  await projectDialog.getByLabel(/Business name/).fill("Alex Studio");
  await projectDialog.getByRole("button", { name: "Create project" }).click();

  await expect(page.getByRole("heading", { name: "Acme redesign" })).toBeVisible();
  await page.getByRole("button", { name: "Add first request" }).click();
  let requestDialog = page.getByRole("dialog");
  await requestDialog.getByLabel(/Request title/).fill("Add checkout");
  await requestDialog.getByLabel(/^Hours/).fill("5");
  await requestDialog.getByLabel(/Rate \/ hour/).fill("120");
  await requestDialog.getByLabel(/Delay in days/).fill("3");
  await requestDialog.getByRole("button", { name: "Add request", exact: true }).click();

  const totals = page.getByRole("region", { name: "Change order totals" });
  await expect(totals.getByText("$600.00")).toBeVisible();
  await expect(totals.getByText("+3 days")).toBeVisible();
  await expect(totals.getByText("Dec 4, 2026")).toBeVisible();

  await page.getByRole("button", { name: "Add a client request" }).click();
  requestDialog = page.getByRole("dialog");
  await requestDialog.getByLabel(/Request title/).fill("Extra copy");
  await requestDialog.getByLabel(/^Hours/).fill("2");
  await requestDialog.getByLabel(/Delay in days/).fill("1");
  await requestDialog.getByRole("button", { name: "Add request", exact: true }).click();
  await expect(totals.getByText("$800.00")).toBeVisible();

  await page.getByRole("checkbox", { name: "Include Extra copy in change order" }).uncheck();
  await expect(totals.getByText("$600.00")).toBeVisible();
  await expect(totals.getByText("+3 days")).toBeVisible();

  await page.getByRole("button", { name: "Add checkout", exact: true }).click();
  requestDialog = page.getByRole("dialog");
  await requestDialog.getByLabel(/^Hours/).fill("6");
  await requestDialog.getByRole("button", { name: "Save changes" }).click();
  await expect(totals.getByText("$720.00")).toBeVisible();

  await page.getByRole("tab", { name: "Client message" }).click();
  await page.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Client message copied");
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toContain("Additional total: $720.00");
  expect(clipboard).toContain("Dec 4, 2026");

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete Extra copy" }).click();
  await expect(page.getByRole("button", { name: "Extra copy", exact: true })).toHaveCount(0);

  await page.locator(".sidebar-section-heading").getByRole("button", { name: "New project" }).click();
  const upgradeDialog = page.getByRole("dialog");
  await expect(upgradeDialog).toContainText("Online checkout is not connected");
  await expect(upgradeDialog.getByRole("link", { name: "Apply for a paid pilot" })).toHaveAttribute(
    "href",
    "./pilot.html?utm_source=app&utm_medium=paywall&utm_campaign=paid_pilot",
  );
  await expect(upgradeDialog.getByRole("button", { name: "Already have a license key?" })).toHaveCount(0);
  await page.getByRole("button", { name: /Enable Pro preview/ }).click();
  await expect(page.getByText("Pro workspace", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Project settings" }).click();
  await expect(page.getByLabel(/Payment and approval terms/)).not.toHaveAttribute("readonly", "");
  await page.getByRole("button", { name: "Close dialog" }).click();

  await page.locator(".sidebar-section-heading").getByRole("button", { name: "New project" }).click();
  await expect(page.getByRole("dialog", { name: "Create a project" })).toBeVisible();
});

test("preserves campaign attribution through the paywall", async ({ page }) => {
  await page.goto("/?utm_source=hackernews&utm_medium=community&utm_campaign=pilot_2026_12");
  await page.getByRole("button", { name: "Upgrade to Pro" }).click();

  const applyLink = page.getByRole("link", { name: "Apply for a paid pilot" });
  const href = await applyLink.getAttribute("href");
  const query = new URL(href!, "https://example.test").searchParams;

  expect(query.get("utm_source")).toBe("hackernews");
  expect(query.get("utm_medium")).toBe("community");
  expect(query.get("utm_campaign")).toBe("pilot_2026_12");

  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.getByRole("link", { name: "ChangePilot home" }).click();
  await expect(page).toHaveURL(/utm_source=hackernews/);
  await expect(page.getByRole("heading", { name: "Northstar Coffee website" })).toBeVisible();
});

test("backup import validates data and preserves the current license", async ({ page }) => {
  const fileInput = page.getByLabel("Import workspace backup");

  await fileInput.setInputFiles({
    name: "broken.json",
    mimeType: "application/json",
    buffer: Buffer.from("{not json"),
  });
  await expect(page.getByRole("status")).toContainText("Invalid JSON backup");
  await expect(page.getByRole("heading", { name: "Northstar Coffee website" })).toBeVisible();

  const twoProjects = {
    version: 1,
    activeProjectId: "project-1",
    pro: { unlocked: true },
    projects: [1, 2].map((index) => ({
      id: `project-${index}`,
      name: `Imported client ${index}`,
      client: `Client ${index}`,
      requests: [],
    })),
  };
  await fileInput.setInputFiles({
    name: "two-projects.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(twoProjects)),
  });
  await expect(page.getByRole("status")).toContainText("Activate Pro before importing");
  await expect(page.getByRole("heading", { name: "Northstar Coffee website" })).toBeVisible();

  const oneProject = {
    ...twoProjects,
    projects: [
      {
        id: "imported-1",
        name: "Imported alpha",
        client: "Alpha Co",
        requests: [{ id: "request-1", title: "Extra landing page", hours: 4 }],
      },
    ],
  };
  page.once("dialog", (dialog) => dialog.accept());
  await fileInput.setInputFiles({
    name: "alpha-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(oneProject)),
  });
  await expect(page.getByRole("heading", { name: "Imported alpha" })).toBeVisible();
  await expect(page.getByText("Free plan", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Upgrade to Pro" }).click();
  await page.getByRole("button", { name: /Enable Pro preview/ }).click();
  await expect(page.getByText("Pro workspace", { exact: true })).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await fileInput.setInputFiles({
    name: "alpha-backup-again.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(oneProject)),
  });
  await expect(page.getByRole("heading", { name: "Imported alpha" })).toBeVisible();
  await expect(page.getByText("Pro workspace", { exact: true })).toBeVisible();
});
