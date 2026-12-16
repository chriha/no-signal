import { defineConfig } from "@playwright/test";

const PORT = 4199;

/** Plays the production build. Run `npm run build` first. */
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 180_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}/`, browserName: "chromium", timezoneId: "Europe/Berlin" },
  webServer: { command: `npx vite preview --port ${PORT} --strictPort`, port: PORT, reuseExistingServer: false },
});
