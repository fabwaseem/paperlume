import { expect, test, type Page } from "@playwright/test"
import { countEvent, dayKey, summarize } from "../src/lib/analytics"

/**
 * Usage analytics (Stage 10, Teams and enterprise): counts by day,
 * nothing about content.
 */

test("events count into their day and summarize over a range", () => {
  const now = new Date("2026-12-15T12:00:00Z").getTime()
  let store = {}
  store = countEvent(store, "design.created", undefined, now)
  store = countEvent(store, "template.used", "sale", now)
  store = countEvent(store, "design.exported", "png", now)
  store = countEvent(store, "design.exported", "png", now)
  store = countEvent(store, "design.exported", "pdf", now - 3 * 24 * 60 * 60 * 1000)
  store = countEvent(store, "post.published", undefined, now)
  store = countEvent(store, "ai.called", undefined, now - 40 * 24 * 60 * 60 * 1000)

  const summary = summarize(store, 14, now)
  expect(summary.created).toBe(1)
  expect(summary.exported).toBe(3)
  expect(summary.published).toBe(1)
  expect(summary.ai).toBe(0) // outside the range
  expect(summary.formats).toEqual([
    { format: "png", count: 2 },
    { format: "pdf", count: 1 },
  ])
  expect(summary.templates).toEqual([{ templateId: "sale", count: 1 }])
  expect(summary.daily).toHaveLength(14)
  expect(summary.daily[13].day).toBe(dayKey(now))
  expect(summary.daily[13].total).toBe(4)
})

test("old buckets are pruned as new ones land", () => {
  const now = new Date("2026-12-15T12:00:00Z").getTime()
  let store = countEvent({}, "design.created", undefined, now - 200 * 24 * 60 * 60 * 1000)
  store = countEvent(store, "design.created", undefined, now)
  expect(Object.keys(store)).toEqual([dayKey(now)])
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("the panel shows counts and the off switch works", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Platform", exact: true }).click()
  const panel = page.locator("aside")
  await panel.getByRole("button", { name: /Usage analytics/ }).click()
  await expect(panel.getByText("Designs created")).toBeVisible()
  await expect(panel.getByText("Activity by day")).toBeVisible()

  const toggle = panel.getByRole("switch", { name: "Count usage in this browser" })
  await expect(toggle).toHaveAttribute("aria-checked", "true")
  await toggle.click()
  await expect(toggle).toHaveAttribute("aria-checked", "false")
  await toggle.click()
  await expect(toggle).toHaveAttribute("aria-checked", "true")
})
