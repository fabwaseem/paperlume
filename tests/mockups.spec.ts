import { expect, test, type Page } from "@playwright/test"
import { fitRect, MOCKUPS } from "../src/lib/mockups"

/**
 * Product mockups (Stage 9, Print): the design on a t-shirt, mug, sign
 * or phone, exported for shop listings.
 */

test("the mockup catalogue has print areas and colours", () => {
  expect(MOCKUPS.map((m) => m.id)).toEqual(["tshirt", "mug", "sign", "phone"])
  for (const m of MOCKUPS) {
    expect(m.print.x + m.print.w).toBeLessThanOrEqual(1)
    expect(m.print.y + m.print.h).toBeLessThanOrEqual(1)
    expect(m.colours.length).toBeGreaterThan(1)
  }
})

test("the design fits inside the print area, centred, never cropped", () => {
  const box = { x: 100, y: 100, w: 200, h: 200 }
  expect(fitRect(1, box)).toEqual(box)
  const wide = fitRect(2, box)
  expect(wide.w).toBe(200)
  expect(wide.h).toBe(100)
  expect(wide.y).toBe(150)
  const tall = fitRect(0.5, box)
  expect(tall.h).toBe(200)
  expect(tall.w).toBe(100)
  expect(tall.x).toBe(150)
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("preview a mockup and download it for a shop listing", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Publish", exact: true }).click()
  const panel = page.locator("aside")

  await expect(panel.getByAltText(/T-shirt mockup of/)).toBeVisible({ timeout: 60_000 })
  await panel.getByRole("group", { name: "Mockup product" }).getByRole("button", { name: "Mug" }).click()
  await expect(panel.getByAltText(/Mug mockup of/)).toBeVisible({ timeout: 60_000 })

  const download = page.waitForEvent("download")
  await panel.getByRole("button", { name: "Download mockup PNG" }).click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/mug-mockup\.png$/)
})
