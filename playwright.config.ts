import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:4173",
    channel: "chrome",
    headless: true,
    viewport: { width: 1440, height: 1000 },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev -- --port 4173 --strictPort",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: true,
    timeout: 30_000,
    env: {
      VITE_PILOT_ISSUE_URL:
        "https://github.com/AlanJacksonV5/changepilot/issues/new?template=pilot.yml",
      VITE_PILOT_FORM_URL: "https://forms.example.com/change-pilot/pilot",
      VITE_SUPPORT_EMAIL: "pilot@example.com",
    },
  },
});
