import { expect, test, type Page } from "@playwright/test"
import { canUse, HOSTED_FEATURES, PLANS, teamMonthly, upgradeReason } from "../src/lib/plans"

/**
 * Plans (Stage 9, Business model): Free, Pro and Teams. The line that
 * must never move: nothing local is gated, on any plan.
 */

test("free is everything local; paid plans only add hosted things", () => {
  expect(PLANS.map((p) => p.id)).toEqual(["free", "pro", "teams"])
  expect(PLANS[0].price).toBe(0)
  expect(PLANS[0].features.join(" ")).toContain("no watermark")
})

test("no local feature is ever gated, whatever the plan", () => {
  const local = [
    "editor", "exports", "templates", "brand-kits", "bulk-create", "motion",
    "print-files", "share-links", "scheduling-queue", "platform-previews",
    "mockups", "anything-else-local",
  ]
  for (const plan of ["free", "pro", "teams"] as const) {
    for (const feature of local) expect(canUse(plan, feature)).toBe(true)
  }
})

test("hosted features follow the plan ladder", () => {
  expect(canUse("free", "hosted-scheduling")).toBe(false)
  expect(canUse("pro", "hosted-scheduling")).toBe(true)
  expect(canUse("pro", "team-roles")).toBe(false)
  expect(canUse("teams", "team-roles")).toBe(true)
  expect(canUse("teams", "hosted-sync")).toBe(true)
  for (const feature of Object.keys(HOSTED_FEATURES)) {
    expect(upgradeReason(feature as keyof typeof HOSTED_FEATURES)).toContain("stays free")
  }
  expect(teamMonthly(3)).toBe(45)
  expect(teamMonthly(0)).toBe(15)
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("preview Pro and Teams, invite a teammate, and come back to Free", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Publish", exact: true }).click()
  const panel = page.locator("aside")

  await expect(panel.getByText("Everything that runs in your browser is free")).toBeVisible()
  await expect(panel.getByText("Current plan")).toBeVisible()

  await panel.getByRole("button", { name: "Preview Pro" }).click()
  await expect(page.getByText(/Previewing Pro in this browser/)).toBeVisible()
  await expect(panel.getByText(/Hosted AI credits in this preview: 500/)).toBeVisible()

  await panel.getByRole("button", { name: "Preview Teams" }).click()
  await expect(panel.getByText("Your team")).toBeVisible()
  await panel.getByLabel("Invite by email").fill("teammate@example.com")
  await panel.getByRole("button", { name: "Invite" }).click()
  await expect(panel.getByText("teammate@example.com")).toBeVisible()
  await expect(panel.getByText(/2 seats · \$30\/month/)).toBeVisible()

  await panel.getByRole("button", { name: "Switch to Free" }).click()
  await expect(page.getByText(/Back on Free/)).toBeVisible()
})
