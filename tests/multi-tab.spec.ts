import { test, expect, type Page } from "@playwright/test"

/**
 * Explicit saving and two tabs. The header must say whether the open
 * design is saved or has unsaved changes, and a second tab must be
 * announced before edits collide. Two pages in one context share the
 * origin, so BroadcastChannel and IndexedDB both reach across.
 */

/** The header shows the design name once the store has hydrated. */
async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("the header tracks explicit-save state: not saved, unsaved changes, saved", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await expect(page.getByText("Not saved yet")).toBeVisible()

  await page.locator("header").getByTitle("Rename").click()
  await page.getByRole("textbox", { name: "Name" }).fill("Renamed for the save check")
  await page.getByRole("dialog", { name: "Rename design" }).getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("Unsaved changes")).toBeVisible()

  // The rename dialog lives inside the header, so wait until it has
  // closed: its Save button would otherwise match the header Save below.
  await expect(page.getByRole("dialog", { name: "Rename design" })).toHaveCount(0)
  await page.locator("header").getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("Saved", { exact: true })).toBeVisible({ timeout: 5000 })
})

test("a second tab is announced in the first", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await expect(page.getByRole("status")).toHaveCount(0)

  const second = await page.context().newPage()
  await second.goto("/")
  await waitForStudio(second)

  await expect(page.getByRole("status")).toContainText("also open in another tab", { timeout: 10_000 })
  await second.close()
  // The goodbye arrives on pagehide; if it is ever lost, the stale entry
  // expires after 12 s and the first tab prunes on its 5 s heartbeat, so
  // the worst case is 17 s. Allow past that before calling it a failure.
  await expect(page.getByRole("status")).toHaveCount(0, { timeout: 20_000 })
})
