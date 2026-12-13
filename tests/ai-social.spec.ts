import { expect, test, type Page } from "@playwright/test"
import { demoProvider } from "../src/lib/ai"
import { designContext, generateAltText, generateSocial } from "../src/lib/ai-social"
import { createDesign } from "../src/lib/design"

/**
 * Alt text and social captions (Stage 5): a description of the design
 * for the image, and a caption with hashtags for the post. The alt
 * text is saved on the design, so the export embeds it like any alt
 * text the person wrote themselves.
 */

test("the design's context is its own words", () => {
  const d = createDesign("editorial")
  const context = designContext(d)
  expect(context).toContain("Software that does real work.")
  expect(context).toContain("I build AI agents")
  expect(context).toContain("Editorial")
})

test("the demo writes alt text and a caption from the design", async () => {
  const d = createDesign("editorial")
  const alt = await generateAltText(d, demoProvider)
  expect(alt.startsWith("A design about")).toBe(true)
  const social = await generateSocial(d, demoProvider)
  expect(social.caption.length).toBeGreaterThan(0)
  expect(social.hashtags.every((h) => h.startsWith("#"))).toBe(true)
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

test("writing alt text previews it, saves it, and a caption comes with hashtags", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Smart help", exact: true }).click()
  await page.getByRole("button", { name: "Alt text and social", exact: true }).click()
  await page.getByRole("button", { name: "Write alt text", exact: true }).click()
  await expect(page.getByText("A design about")).toBeVisible()
  await page.getByRole("button", { name: "Use this alt text", exact: true }).click()
  await expect(page.getByText("Alt text saved. Undo brings it back.")).toBeVisible()
  await expect(page.getByText("Alt text saved:")).toBeVisible()
  await page.getByRole("button", { name: "Write a caption", exact: true }).click()
  await expect(page.getByText("made in Paperlume.")).toBeVisible()
  await expect(page.getByText(/#\w+/)).toBeVisible()
})
