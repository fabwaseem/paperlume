import { test, expect, type Page } from "@playwright/test"
import { scaleElements } from "../src/lib/elements"
import { snapAngle, snapEdge, snapMove } from "../src/lib/snap"

/**
 * The free-form layer mode (Stage 2, Feature 2): a selected element
 * moves, resizes and rotates by dragging, with snapping and smart
 * guides, and by number in its toolbar. The snapping math is pure, so
 * it is tested directly; the dragging is tested through the real
 * editor with a seeded library (the current IndexedDB shape) carrying
 * elements, opened from the Designs list.
 */

const SHAPE = { id: "el-shape-1", name: "Shape", type: "shape", x: 100, y: 100, w: 240, h: 160, shape: "rect", style: { fill: "#ff5a4e" } }
const WIDE = { id: "el-wide-1", name: "Wide", type: "shape", x: 100, y: 400, w: 480, h: 120, shape: "rect", style: { fill: "#2f7cf6" } }

function libraryValue(elements: unknown[]) {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "layer-1",
        name: "Layer design",
        templateId: "editorial",
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements,
        updatedAt: Date.now(),
      },
    ],
    currentId: "layer-1",
  })
}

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

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

async function openSeed(page: Page, elements: unknown[] = [SHAPE]) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", libraryValue(elements))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Layer design" }).locator("button").first().click()
  await expect(page.getByText("Layer design", { exact: true }).first()).toBeVisible()
}

async function openSavedDesign(page: Page, name: string) {
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: name }).locator("button").first().click()
  await expect(page.getByText(name, { exact: true }).first()).toBeVisible()
}

/** The layout-to-screen scale of the fit box. */
async function fitScale(page: Page) {
  return page.evaluate(() => document.querySelector(".pl-fit")!.getBoundingClientRect().width / 1200)
}

function element(page: Page, id: string) {
  return page.locator(`.desk [data-el-id="${id}"]`)
}

async function styleOf(page: Page, id: string, prop: "left" | "top" | "width" | "height" | "transform") {
  return element(page, id).evaluate((el, p) => (el as HTMLElement).style[p], prop)
}

/** Drags from a screen point by layout pixels. */
async function dragBy(page: Page, from: { x: number; y: number }, dxLayout: number, dyLayout: number, steps = 10) {
  const scale = await fitScale(page)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + dxLayout * scale, from.y + dyLayout * scale, { steps })
  await page.mouse.up()
}

test("snapMove aligns edges to the page centre and to other elements", () => {
  // A 480-wide box at x 100 has its centre at 340; 8 px off the page centre.
  const moved = snapMove({ x: 352, y: 100, w: 480, h: 120 }, [], 1200, 1500, 12)
  expect(moved.x).toBe(360)
  expect(moved.guides).toEqual([{ axis: "x", at: 600 }])
  // The left edge lands on another element's right edge; the top edges
  // were already aligned, so a y guide shows too.
  const nextTo = snapMove({ x: 348, y: 100, w: 100, h: 100 }, [{ x: 100, y: 100, w: 240, h: 100 }], 1200, 1500, 12)
  expect(nextTo.x).toBe(340)
  expect(nextTo.guides).toEqual([
    { axis: "x", at: 340 },
    { axis: "y", at: 100 },
  ])
})

test("snapMove leaves a box alone when nothing is close", () => {
  const moved = snapMove({ x: 100, y: 100, w: 240, h: 160 }, [], 1200, 1500, 12)
  expect(moved).toEqual({ x: 100, y: 100, guides: [] })
})

test("snapEdge snaps one edge, and snapAngle lands on right angles", () => {
  expect(snapEdge(598, "x", [], 1200, 1500, 12)).toEqual({ value: 600, guide: { axis: "x", at: 600 } })
  expect(snapEdge(500, "x", [], 1200, 1500, 12)).toEqual({ value: 500, guide: null })
  expect(snapAngle(89, false)).toBe(90)
  expect(snapAngle(2, false)).toBe(0)
  expect(snapAngle(44, false)).toBe(44)
  expect(snapAngle(44, true)).toBe(45)
})

test("scaleElements scales a tree around its frame origin", () => {
  const group = { id: "g", type: "group", x: 0, y: 0, w: 480, h: 320, children: [{ id: "c", type: "shape", x: 10, y: 20, w: 100, h: 50 }] } as never
  const [scaled] = scaleElements([group], 2, 0.5)
  expect(scaled.children![0]).toMatchObject({ x: 20, y: 10, w: 200, h: 25 })
})

test("dragging an element moves it, and one undo puts it back", async ({ page }) => {
  await openSeed(page)
  const box = await element(page, "el-shape-1").boundingBox()
  expect(box).not.toBeNull()
  await dragBy(page, { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 }, 120, 80)
  await expect.poll(async () => styleOf(page, "el-shape-1", "left")).toBe("220px")
  await expect.poll(async () => styleOf(page, "el-shape-1", "top")).toBe("180px")

  // One undo step for the whole drag, not one per pointer move.
  await page.keyboard.press("Control+Z")
  await expect.poll(async () => styleOf(page, "el-shape-1", "left")).toBe("100px")
  await expect.poll(async () => styleOf(page, "el-shape-1", "top")).toBe("100px")
})

test("dragging near the page centre snaps to it and shows a guide", async ({ page }) => {
  await openSeed(page, [WIDE])
  const scale = await fitScale(page)
  const miss = Math.round((6 / scale) * 0.6)
  const box = await element(page, "el-wide-1").boundingBox()
  expect(box).not.toBeNull()
  // The centre starts at 340; stop just short of 600, inside the snap radius.
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
  await page.mouse.down()
  await page.mouse.move(box!.x + box!.width / 2 + (260 - miss) * scale, box!.y + box!.height / 2, { steps: 8 })
  // A vertical guide line has no width, so Playwright calls it hidden;
  // its presence in the DOM is the assertion.
  await expect(page.locator('[data-guide="x"]')).toHaveCount(1)
  await page.mouse.up()
  // Snapped exactly to the centre, not where the pointer stopped.
  await expect.poll(async () => styleOf(page, "el-wide-1", "left")).toBe("360px")
})

test("dragging a corner handle resizes the element", async ({ page }) => {
  await openSeed(page)
  await element(page, "el-shape-1").click()
  await expect(page.locator('[data-handle="se"]')).toBeVisible()
  const handle = await page.locator('[data-handle="se"]').boundingBox()
  expect(handle).not.toBeNull()
  await dragBy(page, { x: handle!.x + handle!.width / 2, y: handle!.y + handle!.height / 2 }, 120, 80)
  await expect.poll(async () => styleOf(page, "el-shape-1", "width")).toBe("360px")
  await expect.poll(async () => styleOf(page, "el-shape-1", "height")).toBe("240px")
})

test("dragging the rotate handle rotates the element", async ({ page }) => {
  await openSeed(page)
  await element(page, "el-shape-1").click()
  await expect(page.locator('[data-handle="rotate"]')).toBeVisible()
  const box = await element(page, "el-shape-1").boundingBox()
  const handle = await page.locator('[data-handle="rotate"]').boundingBox()
  expect(box).not.toBeNull()
  expect(handle).not.toBeNull()
  const cx = box!.x + box!.width / 2
  const cy = box!.y + box!.height / 2
  // Drag the handle to the right of the centre: a quarter turn.
  await page.mouse.move(handle!.x + handle!.width / 2, handle!.y + handle!.height / 2)
  await page.mouse.down()
  await page.mouse.move(cx + 120, cy, { steps: 10 })
  await page.mouse.up()
  await expect.poll(async () => styleOf(page, "el-shape-1", "transform")).toBe("rotate(90deg)")
})

test("the toolbar moves an element by number", async ({ page }) => {
  await openSeed(page)
  await element(page, "el-shape-1").click()
  const bar = page.getByRole("toolbar", { name: "Edit Shape" })
  await expect(bar).toBeVisible()
  await bar.getByLabel("X position").fill("300")
  await bar.getByLabel("X position").press("Enter")
  await expect.poll(async () => styleOf(page, "el-shape-1", "left")).toBe("300px")
  await bar.getByLabel("Rotation").fill("45")
  await bar.getByLabel("Rotation").press("Enter")
  await expect.poll(async () => styleOf(page, "el-shape-1", "transform")).toBe("rotate(45deg)")
})

test("a locked element cannot be dragged", async ({ page }) => {
  await openSeed(page, [{ ...SHAPE, locked: true }])
  const box = await element(page, "el-shape-1").boundingBox()
  expect(box).not.toBeNull()
  await dragBy(page, { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 }, 120, 80)
  await expect.poll(async () => styleOf(page, "el-shape-1", "left")).toBe("100px")
  await expect(page.locator("[data-handle]")).toHaveCount(0)
})

test("a move persists after Save and a reload", async ({ page }) => {
  await openSeed(page)
  const box = await element(page, "el-shape-1").boundingBox()
  expect(box).not.toBeNull()
  await dragBy(page, { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 }, 120, 80)
  await expect.poll(async () => styleOf(page, "el-shape-1", "left")).toBe("220px")
  await page.locator("header").getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("Saved", { exact: true })).toBeVisible({ timeout: 5000 })
  await expect.poll(async () => idbValue(page, "paperlume")).toContain('"x":220')
  await page.reload()
  await waitForStudio(page)
  await openSavedDesign(page, "Layer design")
  await expect.poll(async () => styleOf(page, "el-shape-1", "left")).toBe("220px")
})
