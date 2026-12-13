import { test, expect, type Page } from "@playwright/test"
import { applyPageResize, constrainElement, type CanvasElement } from "../src/lib/elements"

/**
 * Responsive constraints (Stage 2, Feature 10): a free element pins
 * to the page edges, stays centred, stretches, or scales with the
 * page, and the page resize that triggers it is the Size panel's
 * format change (or a template switch that changes the size). The
 * seed is a blank flyer (1200 x 1500), resized to A3 (1200 x 1697),
 * opened from the Designs list.
 */

const el = (over: Partial<CanvasElement>): CanvasElement => ({
  id: "el-1",
  name: "Shape",
  type: "shape",
  x: 100,
  y: 100,
  w: 200,
  h: 160,
  ...over,
})

test("constrainElement pins, centres, stretches and scales", () => {
  // Pin right keeps its distance from the right edge.
  expect(constrainElement(el({ x: 1000, w: 200, constraints: { right: true } }), 1200, 1500, 900, 1500).x).toBe(700)
  // Pin left and right stretches the width.
  const stretched = constrainElement(el({ x: 100, w: 1000, constraints: { left: true, right: true } }), 1200, 1500, 900, 1500)
  expect(stretched.x).toBe(100)
  expect(stretched.w).toBe(700)
  // Centre stays centred.
  expect(constrainElement(el({ x: 500, w: 200, constraints: { hCenter: true } }), 1200, 1500, 900, 1500).x).toBe(350)
  // Pin bottom keeps its distance from the bottom edge.
  expect(constrainElement(el({ y: 1300, h: 160, constraints: { bottom: true } }), 1200, 1500, 1200, 2133).y).toBe(1933)
  // Pin top and bottom stretches the height.
  const tall = constrainElement(el({ y: 100, h: 1300, constraints: { top: true, bottom: true } }), 1200, 1500, 1200, 2133)
  expect(tall.y).toBe(100)
  expect(tall.h).toBe(1933)
  // Centre vertically.
  expect(constrainElement(el({ y: 670, h: 160, constraints: { vCenter: true } }), 1200, 1500, 1200, 2133).y).toBe(986.5)
  // Scale grows with the page on both axes.
  const scaled = constrainElement(el({ x: 600, y: 750, w: 240, h: 160, constraints: { scale: true } }), 1200, 1500, 1200, 2133)
  expect(scaled.x).toBe(600)
  expect(scaled.y).toBe(1066.5)
  expect(scaled.w).toBe(240)
  expect(scaled.h).toBe(227.5)
  // No constraints holds its place, and returns the same element.
  const plain = el({})
  expect(constrainElement(plain, 1200, 1500, 1200, 2133)).toBe(plain)
  // A resize that changes nothing returns the same list.
  const list = [plain]
  expect(applyPageResize(list, 1200, 1500, 1200, 1500)).toBe(list)
})

function libraryValue(elements: unknown[]) {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "rz-1",
        name: "Resize design",
        templateId: "blank",
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements,
        updatedAt: Date.now(),
      },
    ],
    currentId: "rz-1",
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

const bottomEl = { id: "el-bottom-1", name: "Bottom", type: "shape", shape: "rect", x: 240, y: 1160, w: 240, h: 160, style: { fill: "var(--accent)" } }
const scaleEl = { id: "el-scale-1", name: "Scaled", type: "shape", shape: "rect", x: 480, y: 300, w: 240, h: 160, style: { fill: "var(--accent)" } }
const plainEl = { id: "el-plain-1", name: "Plain", type: "shape", shape: "rect", x: 240, y: 100, w: 240, h: 160, style: { fill: "var(--accent)" } }

async function openSeed(page: Page) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", libraryValue([bottomEl, scaleEl, plainEl]))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Resize design" }).locator("button").first().click()
  await expect(page.getByText("Resize design", { exact: true }).first()).toBeVisible()
}

/** Clicks the middle of an element, in layout px. */
async function selectAt(page: Page, lx: number, ly: number, name: string) {
  const fit = await page.evaluate(() => {
    const r = document.querySelector(".desk .pl-fit")!.getBoundingClientRect()
    return { x: r.x, y: r.y, w: r.width, h: r.height }
  })
  await page.mouse.click(fit.x + (lx * fit.w) / 1200, fit.y + (ly * fit.h) / 1500)
  await expect(page.getByRole("toolbar", { name })).toBeVisible()
}

/** The node's layout geometry, from its inline style. */
async function geo(page: Page, id: string) {
  return page.locator(`.desk [data-el-id="${id}"]`).evaluate((n) => {
    const s = (n as HTMLElement).style
    return { top: s.top, left: s.left, width: s.width, height: s.height }
  })
}

test("a pinned element follows the bottom edge when the size changes", async ({ page }) => {
  await openSeed(page)
  await selectAt(page, 360, 1240, "Edit Bottom")
  await page.getByRole("button", { name: "Constraints", exact: true }).click()
  await page.getByRole("radiogroup", { name: "Vertical" }).getByRole("radio", { name: "Bottom" }).click()
  await page.keyboard.press("Escape")
  await page.getByRole("button", { name: "Size", exact: true }).click()
  await page.getByRole("button", { name: /A3 poster 297/ }).click()
  // The page grew 197px taller; the pinned element keeps its 180px from the bottom.
  await expect.poll(() => geo(page, "el-bottom-1")).toMatchObject({ top: "1357px" })
  // The unpinned element holds its place.
  await expect.poll(() => geo(page, "el-plain-1")).toMatchObject({ top: "100px" })
})

test("a scaled element grows with the page", async ({ page }) => {
  await openSeed(page)
  await selectAt(page, 600, 380, "Edit Scaled")
  await page.getByRole("button", { name: "Constraints", exact: true }).click()
  await page.getByRole("switch", { name: "Scale with the page" }).click()
  await expect(page.getByRole("switch", { name: "Scale with the page" })).toHaveAttribute("aria-checked", "true")
  await page.keyboard.press("Escape")
  await page.getByRole("button", { name: "Size", exact: true }).click()
  await page.getByRole("button", { name: /A3 poster 297/ }).click()
  // 1697 / 1500: the element scales on both axes.
  await expect.poll(() => geo(page, "el-scale-1")).toMatchObject({ top: "339.4px", height: "181px" })
})
