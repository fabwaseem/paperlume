import { expect, test, type Page } from "@playwright/test"
import { unzipSync } from "fflate"
import { createDesign, PALETTES } from "../src/lib/design"
import { makeVariant, variantDiffers } from "../src/lib/variants"

/**
 * A/B variants (Stage 6, Feature 6): B is the same design with a
 * different headline, palette or photo, compared side by side, then
 * used (one undo step), saved as its own design, or exported with A.
 */

test("a variant carries only the changes asked for, and never touches A", () => {
  const design = createDesign("editorial")
  const before = structuredClone(design)
  const palette = PALETTES[3]
  const b = makeVariant(design, { headlineLead: "A bolder claim", palette, photoSrc: "data:image/png;base64,AAAA" })
  expect(b.id).not.toBe(design.id)
  expect(b.content.headline.lead).toBe("A bolder claim")
  expect(b.content.headline.accent).toBe(design.content.headline.accent)
  expect(b.style.accent).toBe(palette.accent)
  expect(b.style.paper).toBe(palette.paper)
  expect(b.content.photo.src).toBe("data:image/png;base64,AAAA")
  expect(design).toEqual(before)
  expect(variantDiffers(design, {})).toBe(false)
  expect(variantDiffers(design, { headlineLead: design.content.headline.lead })).toBe(false)
  expect(variantDiffers(design, { palette })).toBe(true)
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

test("variant B compares side by side, then becomes the design with undo back to A", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Bulk", exact: true }).click()
  await expect(page.getByText("A/B variants", { exact: true })).toBeVisible()
  await expect(page.getByText("A · current")).toBeVisible()
  await expect(page.getByText("B · variant")).toBeVisible()

  const lead = page.getByLabel("Variant B headline", { exact: true })
  const original = await lead.inputValue()
  await lead.fill("A completely different headline")
  await page.getByRole("button", { name: `Variant B palette ${PALETTES[3].name}` }).click()

  await page.getByRole("button", { name: "Use B", exact: true }).click()
  await expect(page.getByText("A completely different headline").first()).toBeVisible()

  await page.keyboard.press("Control+z")
  await expect(page.getByText(original).first()).toBeVisible()
})

test("export both zips A and B as named PNGs", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Bulk", exact: true }).click()
  await page.getByLabel("Variant B headline", { exact: true }).fill("The B headline")
  const downloadPromise = page.waitForEvent("download", { timeout: 90_000 })
  await page.getByRole("button", { name: "Export both" }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/-ab\.zip$/)
  const { readFile } = await import("node:fs/promises")
  const entries = unzipSync(new Uint8Array(await readFile((await download.path())!)))
  const names = Object.keys(entries).sort()
  expect(names).toHaveLength(2)
  expect(names[0]).toMatch(/-a\.png$/)
  expect(names[1]).toMatch(/-b\.png$/)
  expect(entries[names[1]].length).toBeGreaterThan(1000)
})
