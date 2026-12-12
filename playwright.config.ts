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
    // A fresh server every run: a reused one would serve the previous build
    // after a rebuild, and the page would never hydrate. The binary runs
    // directly (no npx/pnpm wrapper) so Playwright can kill it on teardown.
    command: "./node_modules/.bin/next start -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
