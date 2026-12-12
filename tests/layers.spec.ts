import { test, expect, type Page } from "@playwright/test"
import { moveElement } from "../src/lib/elements"

/**
 * The Layers panel (Stage 2, Feature 3): every free element and every
 * template slot in one list, topmost first, with rename, reorder, hide
 * and lock. Template slots are measured from the rendered page, since
 * their boxes only exist in the DOM. The reorder math is pure, so it is
 * tested directly; the rest is tested through the real editor with a
 * seeded library (the current IndexedDB shape) carrying elements,
 * opened from the Designs list.
 */

const SHAPE_A = { id: "el-a", name: "Red shape", type: "shape", x: 100, y: 100, w: 240, h: 160, shape: "rect", style: { fill: "#ff5a4e" } }
const SHAPE_B = { id: "el-b", name: "Blue shape", type: "shape", x: 100, y: 400, w: 480, h: 120, shape: "rect", style: { fill: "#2f7cf6" } }
const GROUP = {
  id: "el-g",
  name: "Group",
  type: "group",
  x: 100,
  y: 700,
  w: 480,
  h: 200,
  children: [{ id: "el-c", name: "Inner", type: "shape", x: 20, y: 20, w: 120, h: 80, shape: "rect", style: { fill: "#47e891" } }],
}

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

async function openSeed(page: Page, elements: unknown[] = [SHAPE_A, SHAPE_B, GROUP]) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", libraryValue(elements))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Layer design" }).locator("button").first().click()
  await expect(page.getByText("Layer design", { exact: true }).first()).toBeVisible()
  await page.getByRole("button", { name: "Layers", exact: true }).click()
}

async function layerRows(page: Page) {
  return page.locator("[data-layer-row]").evaluateAll((els) => els.map((el) => el.getAttribute("data-layer-row")))
}

/** Only the free-element rows, in panel order. */
async function elementRows(page: Page) {
  return (await layerRows(page)).filter((r) => r!.startsWith("el:"))
}

/** Only the template-slot rows, in panel order. */
async function slotRows(page: Page) {
  return (await layerRows(page)).filter((r) => !r!.startsWith("el:"))
}

/** The layout-to-screen scale of the fit box. */
async function fitScale(page: Page) {
  return page.evaluate(() => document.querySelector(".pl-fit")!.getBoundingClientRect().width / 1200)
}

function element(page: Page, id: string) {
  return page.locator(`.desk [data-el-id="${id}"]`)
}

async function styleOf(page: Page, id: string, prop: "left" | "top") {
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

test("moveElement moves an element within its list and inside a group", () => {
  const tree = [
    { id: "a", type: "shape" },
    { id: "b", type: "shape" },
    { id: "g", type: "group", children: [{ id: "c", type: "shape" }, { id: "d", type: "shape" }] },
  ] as never
  expect(moveElement(tree, "a", "up").map((e) => e.id)).toEqual(["b", "a", "g"])
  expect(moveElement(tree, "b", "down").map((e) => e.id)).toEqual(["b", "a", "g"])
  expect(moveElement(tree, "b", "up").map((e) => e.id)).toEqual(["a", "g", "b"])
  expect(moveElement(tree, "c", "up")[2].children!.map((e) => e.id)).toEqual(["d", "c"])
  // At the ends, nothing moves.
  expect(moveElement(tree, "g", "up")).toEqual(tree)
  expect(moveElement(tree, "a", "down")).toEqual(tree)
})

test("the panel lists elements topmost first, then the template slots", async ({ page }) => {
  await openSeed(page)
  await expect.poll(async () => elementRows(page)).toEqual(["el:el-g", "el:el-c", "el:el-b", "el:el-a"])
  // The template's slots follow, in reading order.
  await expect.poll(async () => slotRows(page)).toContain("headline.lead")
  const slots = await slotRows(page)
  expect(slots).toContain("photo")
  expect(slots).toContain("headline.accent")
})

test("search filters both sections", async ({ page }) => {
  await openSeed(page)
  await page.getByLabel("Search layers").fill("blue")
  await expect.poll(async () => layerRows(page)).toEqual(["el:el-b"])
  await page.getByLabel("Search layers").fill("headline")
  await expect.poll(async () => layerRows(page)).toEqual(["headline.lead", "headline.accent"])
  await page.getByLabel("Search layers").fill("")
  await expect.poll(async () => elementRows(page)).toEqual(["el:el-g", "el:el-c", "el:el-b", "el:el-a"])
})

/** The panel itself: the canvas holds elements with the same names, so row clicks scope here. */
function panel(page: Page) {
  return page.locator("aside")
}

test("clicking a row selects the element on the canvas", async ({ page }) => {
  await openSeed(page)
  await panel(page).getByRole("button", { name: "Red shape", exact: true }).click()
  await expect(page.getByRole("toolbar", { name: "Edit Red shape" })).toBeVisible()
  await panel(page).getByRole("button", { name: "Headline", exact: true }).click()
  await expect(page.getByRole("toolbar", { name: "Edit Headline" })).toBeVisible()
})

test("double-click renames an element", async ({ page }) => {
  await openSeed(page)
  await panel(page).getByRole("button", { name: "Red shape", exact: true }).dblclick()
  await page.getByLabel("Layer name").fill("Crimson")
  await page.getByLabel("Layer name").press("Enter")
  await expect(panel(page).getByRole("button", { name: "Crimson", exact: true })).toBeVisible()
  await expect(panel(page).getByRole("button", { name: "Red shape", exact: true })).toHaveCount(0)
})

test("moving a layer up changes the panel order and the paint order", async ({ page }) => {
  await openSeed(page)
  await page.getByRole("button", { name: "Move Red shape up" }).click()
  await expect.poll(async () => elementRows(page)).toEqual(["el:el-g", "el:el-c", "el:el-a", "el:el-b"])
  // Later in the DOM is painted on top.
  await expect
    .poll(() => page.locator(".desk [data-elements] > [data-el-id]").evaluateAll((els) => els.map((el) => el.getAttribute("data-el-id"))))
    .toEqual(["el-b", "el-a", "el-g"])
})

test("hiding a free element takes it off the canvas until it is shown again", async ({ page }) => {
  await openSeed(page)
  await page.getByRole("button", { name: "Hide Red shape" }).click()
  await expect(element(page, "el-a")).toHaveCount(0)
  await page.getByRole("button", { name: "Show Red shape" }).click()
  await expect(element(page, "el-a")).toHaveCount(1)
})

test("hiding a template slot takes it off the canvas until it is shown again", async ({ page }) => {
  await openSeed(page)
  await page.getByRole("button", { name: "Hide Headline" }).click()
  await expect(page.locator('.desk [data-k="headline.lead"]')).toHaveCount(0)
  // A hidden slot stays listed, at the end, so it can be found again.
  await expect(page.getByRole("button", { name: "Show Headline" })).toBeVisible()
  await page.getByRole("button", { name: "Show Headline" }).click()
  await expect(page.locator('.desk [data-k="headline.lead"]')).toHaveCount(1)
})

test("a locked element cannot be dragged until it is unlocked", async ({ page }) => {
  await openSeed(page)
  await page.getByRole("button", { name: "Lock Red shape" }).click()
  const box = await element(page, "el-a").boundingBox()
  expect(box).not.toBeNull()
  await dragBy(page, { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 }, 120, 80)
  await expect.poll(async () => styleOf(page, "el-a", "left")).toBe("100px")
  await page.getByRole("button", { name: "Unlock Red shape" }).click()
  await dragBy(page, { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 }, 120, 80)
  await expect.poll(async () => styleOf(page, "el-a", "left")).toBe("220px")
})
