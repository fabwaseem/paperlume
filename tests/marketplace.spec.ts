import { expect, test, type Page } from "@playwright/test"
import { DESIGNER_SHARE, listingProblems, PACKS, packTemplates, revenueSplit } from "../src/lib/marketplace"

/**
 * The template marketplace (Stage 9, Business model): premium packs,
 * a 70% revenue share for designers, and listing your own design.
 * Buying and selling are local demos until payments connect.
 */

test("packs are real templates from the catalogue", () => {
  expect(PACKS.length).toBeGreaterThanOrEqual(3)
  for (const pack of PACKS) {
    expect(packTemplates(pack)).toHaveLength(pack.templateIds.length)
    expect(pack.price).toBeGreaterThan(0)
  }
})

test("the designer keeps 70% of every sale", () => {
  expect(DESIGNER_SHARE).toBe(0.7)
  expect(revenueSplit(10)).toEqual({ designer: 7, paperlume: 3 })
  expect(revenueSplit(9)).toEqual({ designer: 6.3, paperlume: 2.7 })
  const split = revenueSplit(14)
  expect(split.designer + split.paperlume).toBeCloseTo(14)
})

test("a listing needs a name, a designer and a sane price", () => {
  expect(listingProblems("", "", 0)).toHaveLength(3)
  expect(listingProblems("Kit", "Waseem", 9)).toEqual([])
  expect(listingProblems("Kit", "Waseem", 500)).toHaveLength(1)
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("buy a pack as a demo and list the open design for sale", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Publish", exact: true }).click()
  const panel = page.locator("aside")

  await expect(panel.getByText("Restaurant Pro")).toBeVisible()
  await expect(panel.getByText(/Designer earns \$8\.40 of \$12/)).toBeVisible()
  await panel.getByRole("button", { name: "Buy pack" }).first().click()
  await expect(page.getByText(/Demo purchase: Restaurant Pro is in your picker/)).toBeVisible()
  await expect(panel.getByRole("button", { name: "In your picker" })).toBeVisible()

  await panel.getByLabel("Pack name").fill("Bakery launch kit")
  await panel.getByRole("button", { name: "List this design" }).click()
  await expect(page.getByText(/Listed "Bakery launch kit" at \$9/)).toBeVisible()
  await expect(panel.getByText(/Bakery launch kit · by/)).toBeVisible()
})
