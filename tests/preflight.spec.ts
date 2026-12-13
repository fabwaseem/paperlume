import { test, expect, type Page } from "@playwright/test"
import { contrastRatio, effectiveDpi, isWhite, labelFor, parseColor } from "../src/lib/preflight"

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

test("contrastRatio and parseColor", () => {
  expect(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBe(21)
  expect(contrastRatio({ r: 255, g: 255, b: 255 }, { r: 255, g: 255, b: 255 })).toBe(1)
  expect(contrastRatio({ r: 119, g: 119, b: 119 }, { r: 255, g: 255, b: 255 })).toBeGreaterThan(4)
  expect(contrastRatio({ r: 119, g: 119, b: 119 }, { r: 255, g: 255, b: 255 })).toBeLessThan(5)
  expect(parseColor("#111214")).toEqual({ r: 17, g: 18, b: 20 })
  expect(parseColor("rgb(1, 2, 3)")).toEqual({ r: 1, g: 2, b: 3 })
  expect(parseColor("transparent")).toBeNull()
  expect(parseColor("rgba(1, 2, 3, 0)")).toBeNull()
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

test("the default design reports its missing photo and one faint title", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await openExport(page)
  await expect(preflight(page).getByText("No photo yet")).toBeVisible({ timeout: 5000 })
  // The template's own steps title is lime green on white at 3.1:1: a real
  // finding, not a false positive.
  await expect(preflight(page).getByText("Steps title is hard to read")).toBeVisible({ timeout: 5000 })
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
  // The fixture lives in the repo: a 100x100 photo is small enough that
  // the canvas renders it larger, which is what the check needs.
  await page.setInputFiles('input[type="file"]', "tests/fixtures/small-photo.png")
  await expect(page.locator(".desk [data-k='photo'] img")).toBeVisible({ timeout: 10_000 })

  await openExport(page)
  await expect(preflight(page).getByText("Photo will be enlarged beyond its size")).toBeVisible({ timeout: 5000 })
})

test("a print design with colour to the edge wants bleed", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)

  await page.getByTitle("Size (6)").click()
  await page.getByRole("button", { name: /^A4 210/ }).click()
  await page.getByTitle("Style (5)").click()
  await page.getByRole("radio", { name: "Dark", exact: true }).click()

  await openExport(page)
  await expect(preflight(page).getByText("No bleed")).toBeVisible({ timeout: 5000 })

  await page.getByRole("switch", { name: "3 mm bleed" }).click()
  await expect(preflight(page).getByText("No bleed")).toHaveCount(0, { timeout: 5000 })
})

async function idbValue(page: Page, key: string): Promise<string | null> {
  return page.evaluate(async (k) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open("paperlume")
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
    const value = await new Promise<unknown>((resolve, reject) => {
      const req = db.transaction("kv", "readonly").objectStore("kv").get(k)
      req.onsuccess = () => resolve(req.result ?? null)
      req.onerror = () => reject(req.error)
    })
    db.close()
    return typeof value === "string" ? value : null
  }, key)
}

async function idbPut(page: Page, key: string, value: string): Promise<void> {
  await page.evaluate(async ([k, v]) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open("paperlume")
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
    await new Promise<void>((resolve, reject) => {
      const req = db.transaction("kv", "readwrite").objectStore("kv").put(v, k)
      req.onsuccess = () => resolve()
      req.onerror = () => reject(req.error)
    })
    db.close()
  }, [key, value] as const)
}

test("ink nearly the same as the paper is flagged", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)

  // A fresh profile has nothing saved until Save is pressed, so rename
  // the design and save it first.
  await page.locator("header").getByTitle("Rename").click()
  await page.getByRole("textbox", { name: "Name" }).fill("Contrast check")
  await page.getByRole("dialog", { name: "Rename design" }).getByRole("button", { name: "Save", exact: true }).click()
  // The rename dialog lives inside the header, so wait until it has
  // closed: its Save button would otherwise match the header Save below.
  await expect(page.getByRole("dialog", { name: "Rename design" })).toHaveCount(0)
  await page.locator("header").getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("Saved", { exact: true })).toBeVisible({ timeout: 5000 })

  // Pale ink on a white page: about 1.1:1, far below the 4.5:1 the text needs.
  const saved = await idbValue(page, "paperlume")
  expect(saved).not.toBeNull()
  const lib = JSON.parse(saved!)
  lib.designs[0].style.ink = "#eeeeee"
  lib.designs[0].style.paper = "#ffffff"
  await idbPut(page, "paperlume", JSON.stringify(lib))
  await page.reload()
  await waitForStudio(page)

  // Reload shows the default design, so open the saved one from the list.
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Contrast check" }).locator("button").first().click()
  await expect(page.getByText("Contrast check", { exact: true }).first()).toBeVisible()

  await openExport(page)
  await expect(preflight(page).getByText("hard to read").first()).toBeVisible({ timeout: 5000 })
})
