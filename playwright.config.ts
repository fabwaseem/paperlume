import { defineConfig } from "@playwright/test"

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3100",
    trace: "retain-on-failure",
    // The app's service worker reloads the page when it takes control; that
    // would race every evaluate. Tests run without it.
    serviceWorkers: "block",
  },
  webServer: {
    // The production build, on a port of its own. Build it first: pnpm build.
    command: "npx -y pnpm@12.6.0 exec next start -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: true,
    timeout: 60_000,
  },
})
