import { test, expect, type Page } from "@playwright/test"

/**
 * Canvas overlays (Stage 2, Feature 7): rulers, guides dragged from
 * them, the pixel grid, and a safe-zone overlay per platform. Tested
 * through the real editor with a seeded library (the current IndexedDB
 * shape) carrying a blank design, opened from the Designs list.
 */

function libraryValue(format: string, elements: unknown[] = []) {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "over-1",
        name: "Overlay design",
        templateId: "blank",
        format,
        style: {},
        content: {},
        hidden: [],
        elements,
        updatedAt: Date.now(),
      },
    ],
    currentId: "over-1",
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

async function openSeed(page: Page, format = "flyer-4x5", elements: unknown[] = []) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", libraryValue(format, elements))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Overlay design" }).locator("button").first().click()
  await expect(page.getByText("Overlay design", { exact: true }).first()).toBeVisible()
}

/** The fit box on screen: the page's real place, after letterboxing. */
async function fitRect(page: Page) {
  return page.evaluate(() => {
    const r = document.querySelector(".desk .pl-fit")!.getBoundingClientRect()
    return { x: r.x, y: r.y, w: r.width, h: r.height }
  })
}

const SHAPE = { id: "el-shape-1", name: "Shape", type: "shape", x: 100, y: 100, w: 240, h: 160, shape: "rect", style: { fill: "#ff5a4e" } }

test("rulers show when toggled, with numbered ticks", async ({ page }) => {
  await openSeed(page)
  await expect(page.locator("[data-ruler]")).toHaveCount(0)
  await page.getByRole("button", { name: "Rulers" }).click()
  await expect(page.locator("[data-ruler]")).toHaveCount(3)
  await expect(page.locator('[data-ruler] text', { hasText: "1200" }).first()).toBeVisible()
  await expect(page.locator('[data-ruler] text', { hasText: "1500" })).toBeVisible()
  await page.getByRole("button", { name: "Rulers" }).click()
  await expect(page.locator("[data-ruler]")).toHaveCount(0)
})

test("dragging from a ruler drops a guide, and it can be cleared or removed", async ({ page }) => {
  await openSeed(page)
  await page.getByRole("button", { name: "Rulers" }).click()
  const fit = await fitRect(page)
  const scale = fit.w / 1200
  // From the top ruler down to layout y 300: a horizontal guide.
  await page.mouse.move(fit.x + 100, fit.y - 12)
  await page.mouse.down()
  await page.mouse.move(fit.x + 100, fit.y + 300 * scale, { steps: 8 })
  await page.mouse.up()
  await expect(page.locator("[data-guide]")).toHaveCount(1)
  const label = await page.locator("[data-guide]").getAttribute("aria-label")
  expect(label).toMatch(/Horizontal guide at 29\d|Horizontal guide at 30\d/)
  // Double-click removes it.
  const box = await page.locator("[data-guide]").boundingBox()
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2, { clickCount: 2 })
  await expect(page.locator("[data-guide]")).toHaveCount(0)
  // From the left ruler across to layout x 500: a vertical guide.
  await page.mouse.move(fit.x - 12, fit.y + 100)
  await page.mouse.down()
  await page.mouse.move(fit.x + 500 * scale, fit.y + 100, { steps: 8 })
  await page.mouse.up()
  await expect(page.locator("[data-guide]")).toHaveCount(1)
  await expect(page.getByRole("button", { name: "Clear guides" })).toBeVisible()
  await page.getByRole("button", { name: "Clear guides" }).click()
  await expect(page.locator("[data-guide]")).toHaveCount(0)
})

test("a guide dragged off the page goes away", async ({ page }) => {
  await openSeed(page)
  await page.getByRole("button", { name: "Rulers" }).click()
  const fit = await fitRect(page)
  const scale = fit.w / 1200
  await page.mouse.move(fit.x - 12, fit.y + 100)
  await page.mouse.down()
  await page.mouse.move(fit.x + 500 * scale, fit.y + 100, { steps: 8 })
  await page.mouse.up()
  await expect(page.locator("[data-guide]")).toHaveCount(1)
  const box = await page.locator("[data-guide]").boundingBox()
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
  await page.mouse.down()
  await page.mouse.move(fit.x - 60, fit.y + 100, { steps: 8 })
  await page.mouse.up()
  await expect(page.locator("[data-guide]")).toHaveCount(0)
})

test("the pixel grid shows when toggled", async ({ page }) => {
  await openSeed(page)
  await expect(page.locator("[data-grid]")).toHaveCount(0)
  await page.getByRole("button", { name: "Pixel grid" }).click()
  await expect(page.locator("[data-grid]")).toBeVisible()
  await page.getByRole("button", { name: "Pixel grid" }).click()
  await expect(page.locator("[data-grid]")).toHaveCount(0)
})

test("a 4:5 design offers the Instagram grid safe zone", async ({ page }) => {
  await openSeed(page)
  await page.getByRole("button", { name: "Safe zone" }).click()
  await page.getByRole("button", { name: "Instagram grid (1:1 crop)", exact: true }).click()
  const zone = page.locator('[data-safe-zone="ig-grid"]')
  await expect(zone).toBeVisible()
  await expect(zone).toContainText("Instagram grid (1:1 crop) safe area")
  // The popover's trigger ignores clicks for a beat after it closes,
  // so the click that picked the zone does not reopen it.
  await page.waitForTimeout(400)
  await page.getByRole("button", { name: "Safe zone" }).click()
  await page.getByRole("button", { name: "Off", exact: true }).click()
  await expect(page.locator("[data-safe-zone]")).toHaveCount(0)
})

test("a 9:16 design offers the story safe zones", async ({ page }) => {
  await openSeed(page, "ig-story")
  await page.getByRole("button", { name: "Safe zone" }).click()
  await page.getByRole("button", { name: "TikTok", exact: true }).click()
  const zone = page.locator('[data-safe-zone="tiktok"]')
  await expect(zone).toBeVisible()
  await expect(zone).toContainText("TikTok safe area")
})

test("a square design has no safe zone to offer", async ({ page }) => {
  await openSeed(page, "ig-square")
  await expect(page.getByRole("button", { name: "Safe zone" })).toBeDisabled()
})

test("toggling the overlays keeps the selection", async ({ page }) => {
  // The shape sits mid-page, so its toolbar lands clear of the view
  // controls in the desk's top-left corner.
  const mid = { ...SHAPE, x: 480, y: 600 }
  await openSeed(page, "flyer-4x5", [mid])
  const fit = await fitRect(page)
  await page.mouse.click(fit.x + (600 * fit.w) / 1200, fit.y + (680 * fit.h) / 1500)
  await expect(page.getByRole("toolbar", { name: "Edit Shape" })).toBeVisible()
  await page.getByRole("button", { name: "Rulers" }).click()
  await page.getByRole("button", { name: "Pixel grid" }).click()
  await expect(page.getByRole("toolbar", { name: "Edit Shape" })).toBeVisible()
})
