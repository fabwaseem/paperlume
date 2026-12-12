import { test, expect, type Page } from "@playwright/test"
import { duplicateElements, flipElements, newElement, nudgeElements, reorderElements } from "../src/lib/elements"

/**
 * Editing actions (Stage 2, Feature 6): nudge with the arrow keys,
 * duplicate, flip, z-order shortcuts, and a context menu. The helpers
 * are pure, so they are tested directly; the keys and the menu are
 * tested through the real editor with a seeded library (the current
 * IndexedDB shape) carrying a blank design, opened from the Designs
 * list.
 */

test("duplicateElements copies after the original, with fresh ids", () => {
  const group = newElement("group")
  const child = newElement("text")
  child.text = "Inside"
  group.children = [child]
  const shape = newElement("shape")
  const done = duplicateElements([group, shape], [group.id, shape.id])!
  expect(done.elements).toHaveLength(4)
  expect(done.newIds).toHaveLength(2)
  expect(done.elements[1].name).toBe("Group copy")
  expect(done.elements[1].x).toBe(group.x + 24)
  expect(done.elements[1].y).toBe(group.y + 24)
  expect(done.elements[1].children![0].text).toBe("Inside")
  expect(done.elements[1].children![0].id).not.toBe(child.id)
  expect(done.elements[3].name).toBe("Shape copy")
  expect(duplicateElements([shape], [])).toBeNull()
})

test("flipElements toggles each way, and nudgeElements moves in place", () => {
  const shape = newElement("shape")
  const flipped = flipElements([shape], [shape.id], "h")!
  expect(flipped[0].flipH).toBe(true)
  expect(flipElements(flipped, [shape.id], "h")![0].flipH).toBeUndefined()
  expect(flipElements(flipped, [shape.id], "v")![0].flipV).toBe(true)
  expect(flipElements([shape], ["nope"], "h")).toBeNull()
  const moved = nudgeElements([shape], [shape.id], 3, -2)
  expect(moved[0].x).toBe(shape.x + 3)
  expect(moved[0].y).toBe(shape.y - 2)
})

test("reorderElements moves a block to the ends and one step at a time", () => {
  const [a, b, c, d] = ["a", "b", "c", "d"].map((name) => {
    const el = newElement("shape")
    el.name = name
    return el
  })
  const ids = (list: ReturnType<typeof reorderElements>) => list!.map((el) => el.name)
  expect(ids(reorderElements([a, b, c, d], [b.id, c.id], "front"))).toEqual(["a", "d", "b", "c"])
  expect(ids(reorderElements([a, b, c, d], [b.id, c.id], "back"))).toEqual(["b", "c", "a", "d"])
  expect(ids(reorderElements([a, b, c, d], [b.id, c.id], "forward"))).toEqual(["a", "d", "b", "c"])
  expect(ids(reorderElements([a, b, c, d], [b.id, c.id], "backward"))).toEqual(["b", "c", "a", "d"])
  expect(ids(reorderElements([a, b, c, d], [d.id], "forward"))).toEqual(["a", "b", "c", "d"])
  expect(ids(reorderElements([a, b, c, d], [a.id], "backward"))).toEqual(["a", "b", "c", "d"])
  expect(reorderElements([a, b], ["nope"], "front")).toBeNull()
})

const A = { id: "el-a", name: "A", type: "shape", x: 100, y: 100, w: 240, h: 160, shape: "rect", style: { fill: "#ff5a4e" } }
const B = { id: "el-b", name: "B", type: "shape", x: 500, y: 100, w: 240, h: 160, shape: "rect", style: { fill: "#2f7cf6" } }
const C = { id: "el-c", name: "C", type: "shape", x: 100, y: 400, w: 240, h: 160, shape: "rect", style: { fill: "#22c55e" } }

function libraryValue() {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "edit-1",
        name: "Edit design",
        templateId: "blank",
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements: [A, B, C],
        updatedAt: Date.now(),
      },
    ],
    currentId: "edit-1",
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
  await idbPut(page, "paperlume", libraryValue())
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Edit design" }).locator("button").first().click()
  await expect(page.getByText("Edit design", { exact: true }).first()).toBeVisible()
}

/** The screen point of a layout point, through the fit box. */
async function at(page: Page, lx: number, ly: number) {
  const fit = await page.evaluate(() => {
    const r = document.querySelector(".pl-fit")!.getBoundingClientRect()
    return { x: r.x, y: r.y, w: r.width, h: r.height }
  })
  return { x: fit.x + (lx * fit.w) / 1200, y: fit.y + (ly * fit.h) / 1500 }
}

async function clickShape(page: Page, lx: number, ly: number) {
  const p = await at(page, lx, ly)
  await page.mouse.click(p.x, p.y)
}

const shapes = (page: Page) => page.locator('.desk [data-el-type="shape"]')

/** The ids of the shapes on the page, bottom to top. */
async function shapeOrder(page: Page) {
  return page.evaluate(() => Array.from(document.querySelectorAll('.desk [data-elements] > [data-el-id]')).map((el) => el.getAttribute("data-el-id")))
}

test("arrow keys nudge by 1, Shift by 10", async ({ page }) => {
  await openSeed(page)
  await clickShape(page, 620, 180)
  await expect(page.getByRole("toolbar", { name: "Edit B" })).toBeVisible()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByLabel("X position")).toHaveValue("501")
  await page.keyboard.press("Shift+ArrowDown")
  await expect(page.getByLabel("Y position")).toHaveValue("110")
})

test("Ctrl+D duplicates, and the copy is selected", async ({ page }) => {
  await openSeed(page)
  await clickShape(page, 620, 180)
  await page.keyboard.press("Control+d")
  await expect(shapes(page)).toHaveCount(4)
  await expect(page.getByRole("toolbar", { name: "Edit B copy" })).toBeVisible()
  await expect(page.getByLabel("X position")).toHaveValue("524")
})

test("Shift+H flips, and the flip shows on the canvas", async ({ page }) => {
  await openSeed(page)
  await clickShape(page, 620, 180)
  await page.keyboard.press("Shift+H")
  await expect
    .poll(() => page.evaluate(() => document.querySelector<HTMLElement>('.desk [data-el-id="el-b"]')?.style.transform ?? ""))
    .toContain("scaleX(-1)")
  await page.keyboard.press("Shift+H")
  await expect
    .poll(() => page.evaluate(() => document.querySelector<HTMLElement>('.desk [data-el-id="el-b"]')?.style.transform ?? ""))
    .not.toContain("scaleX")
})

test("z-order shortcuts move the element through the stack", async ({ page }) => {
  await openSeed(page)
  await expect(await shapeOrder(page)).toEqual(["el-a", "el-b", "el-c"])
  await clickShape(page, 620, 180)
  await page.keyboard.press("Control+Shift+]")
  await expect.poll(() => shapeOrder(page)).toEqual(["el-a", "el-c", "el-b"])
  await page.keyboard.press("Control+Shift+[")
  await expect.poll(() => shapeOrder(page)).toEqual(["el-b", "el-a", "el-c"])
  await page.keyboard.press("Control+]")
  await expect.poll(() => shapeOrder(page)).toEqual(["el-a", "el-b", "el-c"])
})

test("Delete removes the selection", async ({ page }) => {
  await openSeed(page)
  await clickShape(page, 220, 480)
  await expect(page.getByRole("toolbar", { name: "Edit C" })).toBeVisible()
  await page.keyboard.press("Delete")
  await expect(shapes(page)).toHaveCount(2)
  await expect(page.getByRole("toolbar", { name: "Edit C" })).toHaveCount(0)
})

test("the context menu duplicates, and Escape closes it", async ({ page }) => {
  await openSeed(page)
  const p = await at(page, 620, 180)
  await page.mouse.click(p.x, p.y, { button: "right" })
  await expect(page.getByRole("menu")).toBeVisible()
  const menu = page.getByRole("menu")
  await expect(menu.getByRole("button", { name: "Duplicate" })).toBeVisible()
  await menu.getByRole("button", { name: "Duplicate" }).click()
  await expect(shapes(page)).toHaveCount(4)
  await expect(page.getByRole("menu")).toHaveCount(0)
  await page.mouse.click(p.x, p.y, { button: "right" })
  await expect(page.getByRole("menu")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("menu")).toHaveCount(0)
})

test("a right-click on empty page opens no menu", async ({ page }) => {
  await openSeed(page)
  const p = await at(page, 1100, 1400)
  await page.mouse.click(p.x, p.y, { button: "right" })
  await expect(page.getByRole("menu")).toHaveCount(0)
})

test("the context menu hides and deletes", async ({ page }) => {
  await openSeed(page)
  const p = await at(page, 620, 180)
  await page.mouse.click(p.x, p.y, { button: "right" })
  await page.getByRole("menu").getByRole("button", { name: "Hide" }).click()
  await expect(shapes(page)).toHaveCount(2)
  await page.keyboard.press("Control+z")
  await expect(shapes(page)).toHaveCount(3)
})
