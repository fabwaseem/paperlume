import { expect, test, type Page } from "@playwright/test"
import { checkLimit, countUse, DEFAULT_LIMITS, normalizeLimits } from "../src/lib/limits"

/**
 * Abuse limits (Stage 10, Trust and safety): generous ceilings,
 * named refusals, daily reset.
 */

test("limits check, count and reset by day", () => {
  const settings = { aiPerDay: 2, publishesPerDay: 1 }
  const now = new Date("2026-12-15T12:00:00Z").getTime()
  let counters = {}
  expect(checkLimit(settings, counters, "ai", now).allowed).toBe(true)
  counters = countUse(counters, "ai", now)
  counters = countUse(counters, "ai", now)
  const refused = checkLimit(settings, counters, "ai", now)
  expect(refused.allowed).toBe(false)
  expect(refused.message).toContain("2 of 2")
  expect(refused.message).toContain("resets at midnight")

  // Publishing has its own counter; tomorrow starts fresh.
  expect(checkLimit(settings, counters, "publish", now).allowed).toBe(true)
  expect(checkLimit(settings, counters, "ai", now + 24 * 60 * 60 * 1000).allowed).toBe(true)
  expect(Object.keys(countUse(counters, "ai", now + 24 * 60 * 60 * 1000))).toHaveLength(1)
})

test("defaults are generous and settings clamp", () => {
  expect(DEFAULT_LIMITS.aiPerDay).toBeGreaterThanOrEqual(100)
  expect(DEFAULT_LIMITS.publishesPerDay).toBeGreaterThanOrEqual(25)
  expect(normalizeLimits({ aiPerDay: 0 }).aiPerDay).toBe(1)
  expect(normalizeLimits(null)).toEqual(DEFAULT_LIMITS)
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("the panel shows today's usage against the limits", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Platform", exact: true }).click()
  const panel = page.locator("aside")
  await panel.getByRole("button", { name: /Abuse limits/ }).click()
  await expect(panel.getByText("AI calls today")).toBeVisible()
  await expect(panel.getByText(/of 200/)).toBeVisible()
  await expect(panel.getByText(/of 50/)).toBeVisible()
})
