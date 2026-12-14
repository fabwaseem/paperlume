import { expect, test, type Page } from "@playwright/test"
import { createDesign } from "../src/lib/design"
import { PRINT_PRODUCTS, printPreflight, quotePrint } from "../src/lib/print-order"

/**
 * Ordering prints (Stage 9, Print): products, a preflight check and a
 * price quote. The demo partner records orders locally and says so.
 */

test("the catalogue covers flyers, cards, posters and stickers", () => {
  expect(PRINT_PRODUCTS.map((p) => p.id)).toEqual(["flyer", "card", "poster", "sticker"])
  for (const p of PRINT_PRODUCTS) {
    expect(p.sizes.length).toBeGreaterThan(1)
    expect(p.finishes.length).toBeGreaterThan(1)
  }
})

test("quotes fall per unit as the run grows and express costs more", () => {
  const small = quotePrint("flyer", "a5", "matte", 25, "standard")
  const big = quotePrint("flyer", "a5", "matte", 1000, "standard")
  expect(big.unit).toBeLessThan(small.unit)
  expect(big.total).toBeGreaterThan(small.total)
  const express = quotePrint("flyer", "a5", "matte", 100, "express")
  const standard = quotePrint("flyer", "a5", "matte", 100, "standard")
  expect(express.total).toBeGreaterThan(standard.total)
  expect(express.turnaroundDays).toBeLessThan(standard.turnaroundDays)
  expect(quotePrint("flyer", "a4", "gloss", 100, "standard").total).toBeGreaterThan(standard.total)
  expect(quotePrint("poster", "a1", "satin", 1000, "standard").shipping).toBe(0)
})

test("preflight blocks a shape mismatch and explains colour and bleed", () => {
  const design = createDesign("editorial", "Bakery")
  const ok = printPreflight(design, "flyer", "a5")
  expect(ok.some((i) => i.severity === "blocker")).toBe(false)
  expect(ok.map((i) => i.message).join(" ")).toContain("cropped a little")
  design.format = "a5"
  expect(printPreflight(design, "flyer", "a5").map((i) => i.message).join(" ")).toContain("Shape matches")
  expect(ok.map((i) => i.message).join(" ")).toContain("3 mm bleed")
  expect(ok.map((i) => i.message).join(" ")).toContain("CMYK")
  const blocked = printPreflight(design, "card", "standard")
  expect(blocked.some((i) => i.severity === "blocker")).toBe(true)
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("quote a print run, pass preflight and place a demo order", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Publish", exact: true }).click()
  const panel = page.locator("aside")

  await expect(panel.getByLabel("Price quote")).toBeVisible()
  await expect(panel.getByLabel("Print preflight")).toContainText("cropped a little")
  await expect(panel.getByText(/Sample prices from the built-in demo partner/)).toBeVisible()

  await panel.getByRole("group", { name: "Quantity" }).getByRole("button", { name: "500" }).click()
  await panel.getByRole("button", { name: "Place demo order" }).click()
  await expect(page.getByText(/Demo order, recorded in this browser only/)).toBeVisible()
  await expect(panel.getByText(/500 × flyers · My first flyer/)).toBeVisible()

  await panel.getByRole("group", { name: "Print product" }).getByRole("button", { name: "Business cards" }).click()
  await expect(panel.getByLabel("Print preflight")).toContainText("does not match")
  await expect(panel.getByRole("button", { name: "Place demo order" })).toBeDisabled()
})
