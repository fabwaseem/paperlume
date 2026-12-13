import { expect, test, type Page } from "@playwright/test"

/**
 * Colour tools (Stage 3, Feature 12): harmonies from the accent,
 * contrast checks with a fix, palette imports, and the eyedropper.
 */

function library() {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "ct-1",
        name: "Colour design",
        templateId: "modern",
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements: [],
        updatedAt: Date.now(),
      },
    ],
    currentId: "ct-1",
  })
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

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

async function openStyle(page: Page) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", library())
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Colour design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Style", exact: true }).click()
  await expect(page.getByText("Colour tools")).toBeVisible()
}

/** The four colour-field buttons, in panel order: Accent, Second accent, Paper, Ink. */
function colourField(page: Page, n: number) {
  return page.getByRole("button", { name: /^#[0-9a-f]{6}$/ }).nth(n)
}

async function setColourField(page: Page, n: number, hex: string) {
  await colourField(page, n).click()
  await page.getByLabel("Hex colour").fill(hex)
  await page.keyboard.press("Escape")
  await expect(colourField(page, n)).toHaveAccessibleName(hex)
}

test("harmonies offer colours from the accent, and using them restyles the design", async ({ page }) => {
  await openStyle(page)
  // The select button takes its accessible name from its label, "Harmony".
  await page.getByRole("button", { name: "Harmony" }).click()
  await page.getByRole("option", { name: "Triadic" }).click()
  const swatches = page.getByRole("button", { name: /^Use #[0-9a-f]{6}$/ })
  await expect(swatches.first()).toBeVisible()
  const label = (await swatches.nth(1).getAttribute("aria-label")) ?? ""
  const hex = label.replace("Use ", "")
  await swatches.nth(1).click()
  await expect(colourField(page, 0)).toHaveAccessibleName(hex)

  const second = (await page.getByRole("button", { name: /^Use #[0-9a-f]{6}$/ }).nth(1).getAttribute("aria-label")) ?? ""
  await page.getByRole("button", { name: "Use these colours" }).click()
  await expect(colourField(page, 1)).toHaveAccessibleName(second.replace("Use ", ""))
})

test("a failing contrast pair can be fixed to pass AA", async ({ page }) => {
  await openStyle(page)
  await setColourField(page, 2, "#ffffff")
  await setColourField(page, 3, "#e5e5e5")
  const row = page.getByText("Text on paper", { exact: true }).locator("xpath=..")
  await expect(row.getByText("Fails AA")).toBeVisible()
  await row.getByRole("button", { name: "Fix contrast" }).click()
  await expect(row.getByText("Fails AA")).toHaveCount(0)
  await expect(row.getByRole("button", { name: "Fix contrast" })).toHaveCount(0)
})

test("importing a Coolors link brings its colours in", async ({ page }) => {
  await openStyle(page)
  await page.getByLabel("Paste a palette").fill("https://coolors.co/palette/e11d74-0ea5e9-f59e0b")
  await page.getByRole("button", { name: "Import palette" }).click()
  await expect(page.getByText("Imported 3 colours")).toBeVisible()
  await page.getByRole("button", { name: "Use imported #0ea5e9" }).click()
  await expect(colourField(page, 0)).toHaveAccessibleName("#0ea5e9")
})

test("importing CSS and an .ase file brings their colours in", async ({ page }) => {
  await openStyle(page)
  await page.getByLabel("Paste a palette").fill(".card { color: #123456; background: #abcdef; }")
  await page.getByRole("button", { name: "Import palette" }).click()
  await expect(page.getByText("Imported 2 colours")).toBeVisible()
  await page.getByRole("button", { name: "Use imported #abcdef" }).click()
  await expect(colourField(page, 0)).toHaveAccessibleName("#abcdef")

  await page.locator('input[accept=".ase"]').setInputFiles("tests/fixtures/palette.ase")
  await expect(page.getByText("Imported 3 colours")).toBeVisible()
  await page.getByRole("button", { name: "Use imported #e11d74" }).click()
  await expect(colourField(page, 0)).toHaveAccessibleName("#e11d74")
})

test("the colour picker offers the eyedropper", async ({ page }) => {
  await openStyle(page)
  await colourField(page, 0).click()
  await expect(page.getByRole("button", { name: "Eyedropper" })).toBeVisible()
})
