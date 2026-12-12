import { test, expect, type Page } from "@playwright/test"

/**
 * Adding elements (Stage 2, Feature 5): the Add panel drops a text box,
 * shape, line or arrow, icon, emoji, QR code or divider in the middle
 * of the page, selected; the selection toolbar then restyles it. Tested
 * through the real editor with a seeded library (the current IndexedDB
 * shape) carrying a blank design, opened from the Designs list.
 */

function libraryValue(elements: unknown[]) {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "add-1",
        name: "Add design",
        templateId: "blank",
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements,
        updatedAt: Date.now(),
      },
    ],
    currentId: "add-1",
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

async function openSeed(page: Page) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", libraryValue([]))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Add design" }).locator("button").first().click()
  await expect(page.getByText("Add design", { exact: true }).first()).toBeVisible()
}

async function openAddPanel(page: Page) {
  await page.locator('nav[aria-label="Panels"]').getByRole("button", { name: "Add" }).click()
  await expect(page.getByRole("button", { name: "Text box" })).toBeVisible()
}

const el = (page: Page, type: string) => page.locator(`.desk [data-el-type="${type}"]`)

test("the Add panel lists every kind", async ({ page }) => {
  await openSeed(page)
  await openAddPanel(page)
  for (const heading of ["Text", "Shapes", "Lines and arrows", "Icons", "Emoji", "QR code", "Divider"]) {
    await expect(page.getByText(heading, { exact: true }).first()).toBeVisible()
  }
  await expect(page.getByRole("button", { name: "Add Ellipse shape" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Add Double arrow" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Add star icon" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Add 🎉 emoji" })).toBeVisible()
})

test("adding a text box selects it and puts the caret in it", async ({ page }) => {
  await openSeed(page)
  await openAddPanel(page)
  await page.getByRole("button", { name: "Text box" }).click()
  await expect(page.getByRole("toolbar", { name: "Edit Text" })).toBeVisible()
  await page.waitForFunction(() => document.activeElement?.getAttribute("data-k")?.startsWith("el:"))
  await page.keyboard.type("Hello")
  await expect(el(page, "text")).toContainText("Hello")
})

test("adding a shape, line, icon, emoji, QR code and divider puts them on the page", async ({ page }) => {
  await openSeed(page)
  await openAddPanel(page)
  await page.getByRole("button", { name: "Add Ellipse shape" }).click()
  await expect(el(page, "shape")).toHaveCount(1)
  await page.getByRole("button", { name: "Add Arrow" }).click()
  await expect(el(page, "line")).toHaveCount(1)
  await page.getByRole("button", { name: "Add star icon" }).click()
  await expect(el(page, "icon")).toHaveCount(1)
  await page.getByRole("button", { name: "Add 🎉 emoji" }).click()
  await expect(el(page, "emoji")).toHaveCount(1)
  await expect(el(page, "emoji")).toContainText("🎉")
  await page.getByRole("button", { name: "QR code Links to your site" }).click()
  await expect(el(page, "qr")).toHaveCount(1)
  await expect(el(page, "qr").locator("svg")).toBeVisible()
  await page.getByRole("button", { name: "Divider A line across" }).click()
  await expect(el(page, "divider")).toHaveCount(1)
})

test("a shape's fill and kind change from its toolbar", async ({ page }) => {
  await openSeed(page)
  await openAddPanel(page)
  await page.getByRole("button", { name: "Add Rectangle shape" }).click()
  await expect(el(page, "shape")).toHaveCount(1)
  await page.getByRole("button", { name: "Fill colour" }).click()
  await page.getByLabel("Hex colour").fill("ff5a4e")
  await expect(el(page, "shape").locator("div").first()).toHaveCSS("background-color", "rgb(255, 90, 78)")
  await page.getByRole("button", { name: "Change shape" }).click()
  await page.getByRole("button", { name: "Ellipse", exact: true }).click()
  await expect(el(page, "shape")).toHaveCount(1)
  await expect(el(page, "shape").locator("div").first()).toHaveCSS("border-radius", "50%")
})

test("an icon and an emoji change from their toolbar", async ({ page }) => {
  await openSeed(page)
  await openAddPanel(page)
  await page.getByRole("button", { name: "Add star icon" }).click()
  const icon = el(page, "icon").locator("svg")
  const before = await icon.innerHTML()
  await page.getByRole("button", { name: "Change icon" }).click()
  await page.getByRole("button", { name: "rocket", exact: true }).click()
  await expect.poll(() => icon.innerHTML()).not.toBe(before)
  await page.getByRole("button", { name: "Add 🎉 emoji" }).click()
  await page.getByRole("button", { name: "Change emoji" }).click()
  await page.getByRole("button", { name: "🚀", exact: true }).click()
  await expect(el(page, "emoji")).toContainText("🚀")
})

test("a text box size changes from its toolbar", async ({ page }) => {
  await openSeed(page)
  await openAddPanel(page)
  await page.getByRole("button", { name: "Text box" }).click()
  const text = page.locator('.desk [data-el-type="text"] [data-k]')
  await page.getByLabel("Text size").fill("72")
  await page.keyboard.press("Enter")
  await expect(text).toHaveCSS("font-size", "72px")
})

test("a line becomes an arrow, then a dashed line, from its toolbar", async ({ page }) => {
  await openSeed(page)
  await openAddPanel(page)
  await page.getByRole("button", { name: "Add Line" }).click()
  const bar = page.getByRole("toolbar", { name: "Edit Line" })
  await expect(el(page, "line").locator("svg line[marker-end]")).toHaveCount(0)
  await bar.getByRole("radio", { name: "Arrow", exact: true }).click()
  await expect(el(page, "line").locator("svg line[marker-end]")).toHaveCount(1)
  await page.getByRole("button", { name: "Dashed line", exact: true }).click()
  await expect(el(page, "line").locator("svg line[stroke-dasharray]")).toHaveCount(1)
})

test("a divider's thickness changes from its toolbar", async ({ page }) => {
  await openSeed(page)
  await openAddPanel(page)
  await page.getByRole("button", { name: "Divider A line across" }).click()
  await page.getByLabel("Divider thickness").fill("6")
  await page.keyboard.press("Enter")
  await expect(el(page, "divider").locator("div").first()).toHaveCSS("height", "6px")
})
