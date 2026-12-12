import { test, expect, type Page } from "@playwright/test"
import { effectiveDpi, isWhite, labelFor } from "../src/lib/preflight"

/**
 * Preflight runs in the export dialog, against the live canvas. The pure
 * helpers are tested directly; the checks themselves are tested through
 * the real UI: an empty field, a small photo, and a print design with no
 * bleed.
 */

test("labelFor turns a content path into a plain name", () => {
  expect(labelFor("brand.name")).toBe("Brand name")
  expect(labelFor("headline.lead")).toBe("Headline lead")
  expect(labelFor("areas.0.title")).toBe("Area 1 title")
  expect(labelFor("contact.website")).toBe("Contact website")
})

test("effectiveDpi and isWhite", () => {
  expect(effectiveDpi(300, 25.4)).toBe(300)
  expect(effectiveDpi(150, 25.4)).toBe(150)
  expect(isWhite("#ffffff")).toBe(true)
  expect(isWhite("#fff")).toBe(true)
  expect(isWhite("rgb(255, 255, 255)")).toBe(true)
  expect(isWhite("transparent")).toBe(true)
  expect(isWhite("#111214")).toBe(false)
  expect(isWhite("rgb(200, 60, 60)")).toBe(false)
})

/** The header shows the design name once the store has hydrated. */
async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

async function openExport(page: Page) {
  await page.getByRole("button", { name: "Export", exact: true }).click()
  await expect(page.getByText("Preflight")).toBeVisible()
}

function preflight(page: Page) {
  return page.locator("text=Preflight").locator("..")
}

test("the default design reports only the missing photo", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await openExport(page)
  await expect(preflight(page).getByText("No photo yet")).toBeVisible({ timeout: 5000 })
  await expect(preflight(page).getByText("is empty")).toHaveCount(0)
  await expect(preflight(page).getByText("All clear")).toHaveCount(0)
})

test("an emptied headline is flagged", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)

  await page.locator(".desk [data-k='headline.lead']").click()
  await page.keyboard.press("ControlOrMeta+a")
  await page.keyboard.press("Backspace")
  await expect(page.locator(".desk [data-k='headline.lead']")).toHaveText("")

  await openExport(page)
  await expect(preflight(page).getByText("Headline lead is empty")).toBeVisible({ timeout: 5000 })
})

test("a small photo is flagged as enlarged", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)

  await page.getByTitle("Photo (3)").click()
  await page.setInputFiles('input[type="file"]', "/tmp/small-photo.png")
  await expect(page.locator(".desk [data-k='photo'] img")).toBeVisible({ timeout: 10_000 })

  await openExport(page)
  await expect(preflight(page).getByText("Photo will be enlarged beyond its size")).toBeVisible({ timeout: 5000 })
})

test("a print design with colour to the edge wants bleed", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)

  await page.getByTitle("Size (5)").click()
  await page.getByRole("button", { name: /^A4/ }).click()
  await page.getByTitle("Style (4)").click()
  await page.getByRole("radio", { name: "Dark", exact: true }).click()

  await openExport(page)
  await expect(preflight(page).getByText("No bleed")).toBeVisible({ timeout: 5000 })

  await page.getByRole("switch", { name: "3 mm bleed" }).click()
  await expect(preflight(page).getByText("No bleed")).toHaveCount(0, { timeout: 5000 })
})
