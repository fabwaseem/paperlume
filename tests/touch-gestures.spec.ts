import { test, expect, type Page } from "@playwright/test"

/**
 * Touch gestures (Stage 2, Feature 11): a press held still on a
 * free element opens its menu, two fingers rotate the selection,
 * and two fingers still pinch-zoom the desk. Touch is driven with
 * synthetic pointer events, since Playwright's touchscreen only
 * taps: the handlers listen for pointer events, so a dispatched
 * touch pointer goes through the same path as a real finger.
 */

function libraryValue(elements: unknown[]) {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "tg-1",
        name: "Touch design",
        templateId: "blank",
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements,
        updatedAt: Date.now(),
      },
    ],
    currentId: "tg-1",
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

const shapeEl = { id: "el-shape-1", name: "Shape", type: "shape", shape: "rect", x: 240, y: 400, w: 240, h: 160, style: { fill: "var(--accent)" } }

async function openSeed(page: Page) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", libraryValue([shapeEl]))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Touch design" }).locator("button").first().click()
  await expect(page.getByText("Touch design", { exact: true }).first()).toBeVisible()
}

/** Clicks the middle of the shape, in layout px. */
async function selectShape(page: Page) {
  const fit = await page.evaluate(() => {
    const r = document.querySelector(".desk .pl-fit")!.getBoundingClientRect()
    return { x: r.x, y: r.y, w: r.width, h: r.height }
  })
  await page.mouse.click(fit.x + (360 * fit.w) / 1200, fit.y + (480 * fit.h) / 1500)
  await expect(page.getByRole("toolbar", { name: "Edit Shape" })).toBeVisible()
}

type TouchType = "pointerdown" | "pointermove" | "pointerup" | "pointercancel"

/** A touch pointer event, dispatched on an element (or the page). */
async function touch(page: Page, type: TouchType, id: number, x: number, y: number, selector?: string) {
  await page.evaluate(
    ([t, i, px, py, sel]) => {
      const target = (sel ? document.querySelector(sel) : document.querySelector(".desk .pl-fit")) as HTMLElement
      target.dispatchEvent(
        new PointerEvent(t, { pointerId: i, pointerType: "touch", isPrimary: i === 1, bubbles: true, cancelable: true, clientX: px, clientY: py, button: 0 }),
      )
    },
    [type, id, x, y, selector ?? null] as const,
  )
}

const nodeSel = '.desk [data-el-id="el-shape-1"]'

async function shapeCentre(page: Page) {
  const box = await page.locator(nodeSel).boundingBox()
  return { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 }
}

test("holding a finger on an element opens its menu", async ({ page }) => {
  await openSeed(page)
  await selectShape(page)
  const c = await shapeCentre(page)
  await touch(page, "pointerdown", 1, c.x, c.y, nodeSel)
  await expect(page.locator("[data-context-menu]")).toBeVisible({ timeout: 5000 })
  await expect(page.locator("[data-context-menu]")).toContainText("Duplicate")
  await touch(page, "pointerup", 1, c.x, c.y, nodeSel)
  await expect(page.locator("[data-context-menu]")).toBeVisible()
})

test("moving the finger cancels the long-press", async ({ page }) => {
  await openSeed(page)
  await selectShape(page)
  const c = await shapeCentre(page)
  await touch(page, "pointerdown", 1, c.x, c.y, nodeSel)
  await touch(page, "pointermove", 1, c.x + 15, c.y, nodeSel)
  await touch(page, "pointerup", 1, c.x + 15, c.y, nodeSel)
  await page.waitForTimeout(700)
  await expect(page.locator("[data-context-menu]")).toHaveCount(0)
})

test("two fingers rotate the selection", async ({ page }) => {
  await openSeed(page)
  await selectShape(page)
  const c = await shapeCentre(page)
  await touch(page, "pointerdown", 1, c.x - 40, c.y, nodeSel)
  await touch(page, "pointerdown", 2, c.x + 40, c.y, nodeSel)
  await touch(page, "pointermove", 1, c.x - 35, c.y - 20, nodeSel)
  await touch(page, "pointermove", 2, c.x + 35, c.y + 20, nodeSel)
  await expect
    .poll(() => page.locator(nodeSel).evaluate((n) => (n as HTMLElement).style.transform))
    .toContain("rotate(29.7deg)")
  await touch(page, "pointerup", 1, c.x - 35, c.y - 20, nodeSel)
  await touch(page, "pointerup", 2, c.x + 35, c.y + 20, nodeSel)
  // The computed style is a matrix; the inline style keeps the degrees.
  expect(await page.locator(nodeSel).evaluate((n) => (n as HTMLElement).style.transform)).toBe("rotate(29.7deg)")
})

test("two fingers still pinch-zoom, and rotate nothing without a selection", async ({ page }) => {
  await openSeed(page)
  const fit = await page.evaluate(() => {
    const r = document.querySelector(".desk .pl-fit")!.getBoundingClientRect()
    return { x: r.x, y: r.y, w: r.width, h: r.height }
  })
  const cx = fit.x + fit.w / 2
  const cy = fit.y + fit.h / 2
  const before = fit.w
  await touch(page, "pointerdown", 1, cx - 40, cy)
  await touch(page, "pointerdown", 2, cx + 40, cy)
  await touch(page, "pointermove", 1, cx - 80, cy)
  await touch(page, "pointermove", 2, cx + 80, cy)
  await expect.poll(() => page.locator(".desk .pl-fit").evaluate((n) => n.getBoundingClientRect().width)).toBeGreaterThan(before * 1.5)
  await touch(page, "pointerup", 1, cx - 80, cy)
  await touch(page, "pointerup", 2, cx + 80, cy)
  expect(await page.locator(nodeSel).evaluate((n) => (n as HTMLElement).style.transform)).toBe("")
})
