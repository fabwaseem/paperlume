import { expect, test, type Page } from "@playwright/test"
import { DEFAULT_RETENTION, normalizeRetention } from "../src/lib/retention"
import { purgeTrash, trashDaysLeft } from "../src/lib/organize"
import { createDesign } from "../src/lib/design"

/**
 * Data residency and retention (Stage 10, Teams and enterprise):
 * where hosted data lives, how long things are kept.
 */

test("settings are clamped to sane ranges", () => {
  expect(normalizeRetention(null)).toEqual(DEFAULT_RETENTION)
  expect(normalizeRetention({ residency: "moon" as never }).residency).toBe("local-only")
  expect(normalizeRetention({ residency: "eu" }).residency).toBe("eu")
  expect(normalizeRetention({ trashDays: 0 }).trashDays).toBe(1)
  expect(normalizeRetention({ trashDays: 99999 }).trashDays).toBe(365)
  expect(normalizeRetention({ versionKeep: 7.6 }).versionKeep).toBe(8)
})

test("trash retention follows the setting, not a constant", () => {
  const now = Date.now()
  const design = createDesign("editorial", "Old")
  design.deletedAt = now - 10 * 24 * 60 * 60 * 1000
  expect(purgeTrash([design], now, 30)).toHaveLength(1)
  expect(purgeTrash([design], now, 7)).toHaveLength(0)
  expect(trashDaysLeft(design, now, 30)).toBe(20)
  expect(trashDaysLeft(design, now, 7)).toBe(0)
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("residency and retention through the real tab", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Platform", exact: true }).click()
  const panel = page.locator("aside")
  await panel.getByRole("button", { name: /Data residency and retention/ }).click()

  await expect(panel.getByText(/Nothing is hosted/)).toBeVisible()
  await panel.getByRole("button", { name: /Apply retention now/ }).click()
  await expect(page.getByText(/Nothing was past its retention/)).toBeVisible()
})
