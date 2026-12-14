import { expect, test, type Page } from "@playwright/test"
import { cropKeep, cropWarning, foldedCaption, PREVIEWS, STORY_SAFE } from "../src/lib/previews"

/**
 * Platform previews (Stage 9, Publish): feed, grid and story, with the
 * caption folded where the platform folds it and crop warnings before
 * anything is posted.
 */

test("every platform has a preview shape; story and grid only where they exist", () => {
  expect(Object.keys(PREVIEWS)).toHaveLength(7)
  expect(PREVIEWS.instagram.story).toBe(true)
  expect(PREVIEWS.instagram.grid).toBe(true)
  expect(PREVIEWS.linkedin.story).toBe(false)
  expect(PREVIEWS.x.grid).toBe(false)
  expect(STORY_SAFE.top + STORY_SAFE.bottom).toBeLessThan(0.5)
})

test("captions fold where the platform folds them", () => {
  const long = Array.from({ length: 60 }, (_, i) => `word${i}`).join(" ")
  const ig = foldedCaption(long, "instagram")
  expect(ig.folded).toBe(true)
  expect(ig.text.length).toBeLessThanOrEqual(125)
  expect(foldedCaption("Short and sweet", "instagram")).toEqual({ text: "Short and sweet", folded: false })
  // X shows the whole caption; its limit is enforced at scheduling instead.
  expect(foldedCaption(long, "x").folded).toBe(false)
})

test("crop maths keeps the centre and warns when a lot is cut", () => {
  expect(cropKeep(1, 1)).toEqual({ width: 1, height: 1 })
  const tall = cropKeep(9 / 16, 1.91) // a story in a wide feed
  expect(tall.height).toBeLessThan(0.3)
  expect(cropWarning(9 / 16, "facebook")).toContain("crops about")
  expect(cropWarning(4 / 5, "instagram")).toBeNull()
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("preview the design as a feed post, a grid and a story", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Publish", exact: true }).click()
  const panel = page.locator("aside")

  await expect(panel.getByLabel("Instagram feed preview")).toBeVisible()
  await panel.getByRole("radio", { name: "Grid" }).click()
  await expect(panel.getByLabel("Instagram grid preview")).toBeVisible()
  await expect(panel.getByText(/newest post lands first/)).toBeVisible()
  await panel.getByRole("radio", { name: "Story" }).click()
  await expect(panel.getByLabel("Instagram story preview")).toBeVisible()
  await expect(panel.getByText("keep words inside")).toBeVisible()

  // LinkedIn has no story or grid: only the feed is offered.
  await panel.getByRole("group", { name: "Preview platform" }).getByRole("button", { name: "LinkedIn" }).click()
  await expect(panel.getByLabel("LinkedIn feed preview")).toBeVisible()
  await expect(panel.getByRole("radio", { name: "Story" })).toHaveCount(0)
})
