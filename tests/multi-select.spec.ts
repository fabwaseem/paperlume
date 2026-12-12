import { test, expect, type Page } from "@playwright/test"
import {
  alignElements,
  distributeElements,
  groupElements,
  rotatedBounds,
  ungroupElement,
} from "../src/lib/elements"

/**
 * Multi-select (Stage 2, Feature 4): shift-click and a marquee drag
 * select several layers at once, and the selection can be grouped,
 * ungrouped, aligned and distributed. The arrange math is pure, so it
 * is tested directly; the rest is tested through the real editor with
 * seeded libraries (the current IndexedDB shape), opened from the
 * Designs list.
 */

const SHAPE_A = { id: "el-a", name: "Red shape", type: "shape", x: 100, y: 100, w: 240, h: 160, shape: "rect", style: { fill: "#ff5a4e" } }
const SHAPE_B = { id: "el-b", name: "Blue shape", type: "shape", x: 400, y: 300, w: 240, h: 160, shape: "rect", style: { fill: "#2f7cf6" } }
const SHAPE_C = { id: "el-c", name: "Green shape", type: "shape", x: 700, y: 500, w: 240, h: 160, shape: "rect", style: { fill: "#47e891" } }

function libraryValue(elements: unknown[], templateId = "editorial") {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "multi-1",
        name: "Multi design",
        templateId,
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements,
        updatedAt: Date.now(),
      },
    ],
    currentId: "multi-1",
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

async function openSeed(page: Page, elements: unknown[] = [SHAPE_A, SHAPE_B, SHAPE_C], templateId = "editorial") {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", libraryValue(elements, templateId))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Multi design" }).locator("button").first().click()
  await expect(page.getByText("Multi design", { exact: true }).first()).toBeVisible()
}

function element(page: Page, id: string) {
  return page.locator(`.desk [data-el-id="${id}"]`)
}

async function styleOf(page: Page, id: string, prop: "left" | "top") {
  return element(page, id).evaluate((el, p) => (el as HTMLElement).style[p], prop)
}

function multiBar(page: Page, n: number) {
  return page.getByRole("toolbar", { name: `${n} selected` })
}

test("rotatedBounds is the visible box of a rotated element", () => {
  expect(rotatedBounds({ x: 100, y: 100, w: 100, h: 100, rotation: 90 } as never)).toEqual({ x: 100, y: 100, w: 100, h: 100 })
  const b = rotatedBounds({ x: 100, y: 100, w: 200, h: 100, rotation: 90 } as never)
  expect(b).toEqual({ x: 150, y: 50, w: 100, h: 200 })
  expect(rotatedBounds({ x: 100, y: 100, w: 200, h: 100 } as never)).toEqual({ x: 100, y: 100, w: 200, h: 100 })
})

test("groupElements groups at the topmost element and ungroupElement restores the places", () => {
  const tree = [
    { id: "a", type: "shape", x: 100, y: 100, w: 100, h: 100 },
    { id: "b", type: "shape", x: 300, y: 100, w: 100, h: 100 },
    { id: "c", type: "shape", x: 500, y: 100, w: 100, h: 100 },
  ] as never
  expect(groupElements(tree, ["a"])).toBeNull()
  const g = groupElements(tree, ["a", "c"])!
  expect(g.elements.map((e) => e.id)).toEqual(["b", g.groupId])
  const group = g.elements[1]
  expect(group).toMatchObject({ x: 100, y: 100, w: 500, h: 100 })
  expect(group.children!.map((c) => ({ x: c.x, y: c.y }))).toEqual([
    { x: 0, y: 0 },
    { x: 400, y: 0 },
  ])
  const back = ungroupElement(g.elements, g.groupId)!
  expect(back.map((e) => e.id)).toEqual(["b", "a", "c"])
  expect(back[1]).toMatchObject({ x: 100, y: 100 })
  expect(back[2]).toMatchObject({ x: 500, y: 100 })
  expect(ungroupElement(tree, "a")).toBeNull()
})

test("ungroupElement carries a rotated group's turn onto its children", () => {
  const tree = [
    {
      id: "g",
      type: "group",
      x: 100,
      y: 100,
      w: 200,
      h: 100,
      rotation: 90,
      children: [{ id: "a", type: "shape", x: 0, y: 0, w: 100, h: 100 }],
    },
  ] as never
  const back = ungroupElement(tree, "g")!
  expect(back).toHaveLength(1)
  expect(back[0]).toMatchObject({ x: 150, y: 50, rotation: 90 })
})

test("alignElements lines edges up, and distributeElements spaces evenly", () => {
  const tree = [
    { id: "a", type: "shape", x: 100, y: 100, w: 100, h: 100 },
    { id: "b", type: "shape", x: 300, y: 200, w: 100, h: 100 },
    { id: "c", type: "shape", x: 500, y: 300, w: 100, h: 100 },
  ] as never
  expect(alignElements(tree, ["a"], "left")).toBeNull()
  const left = alignElements(tree, ["a", "b", "c"], "left")!
  expect(left.map((e) => e.x)).toEqual([100, 100, 100])
  const middle = alignElements(tree, ["a", "b", "c"], "middleY")!
  expect(middle.map((e) => e.y)).toEqual([200, 200, 200])
  const right = alignElements(tree, ["a", "b", "c"], "right")!
  expect(right.map((e) => e.x)).toEqual([500, 500, 500])
  expect(distributeElements(tree, ["a", "b"], "x")).toBeNull()
  const spread = distributeElements(tree, ["a", "b", "c"], "x")!
  expect(spread.map((e) => e.x)).toEqual([100, 300, 500])
  const wide = [
    { id: "a", type: "shape", x: 100, y: 100, w: 240, h: 100 },
    { id: "b", type: "shape", x: 400, y: 100, w: 240, h: 100 },
    { id: "c", type: "shape", x: 900, y: 100, w: 240, h: 100 },
  ] as never
  expect(distributeElements(wide, ["a", "b", "c"], "x")!.map((e) => e.x)).toEqual([100, 500, 900])
})

test("shift-click adds to the selection, and again takes it back out", async ({ page }) => {
  await openSeed(page)
  await element(page, "el-a").click()
  await expect(page.getByRole("toolbar", { name: "Edit Red shape" })).toBeVisible()
  await element(page, "el-b").click({ modifiers: ["Shift"] })
  await expect(multiBar(page, 2)).toBeVisible()
  await element(page, "el-c").click({ modifiers: ["Shift"] })
  await expect(multiBar(page, 3)).toBeVisible()
  // Shift-clicking a selected element drops it, and the last one added stays primary.
  await element(page, "el-a").click({ modifiers: ["Shift"] })
  await expect(multiBar(page, 2)).toBeVisible()
  await element(page, "el-b").click({ modifiers: ["Shift"] })
  await expect(page.getByRole("toolbar", { name: "Edit Green shape" })).toBeVisible()
  // A plain click replaces the set.
  await element(page, "el-a").click()
  await expect(page.getByRole("toolbar", { name: "Edit Red shape" })).toBeVisible()
})

test("a marquee drag selects what it covers, and shows the rect while it runs", async ({ page }) => {
  await openSeed(page, [SHAPE_A, { ...SHAPE_B, x: 100, y: 400, w: 480, h: 120 }, { ...SHAPE_C, x: 700, y: 700, w: 200, h: 100 }], "blank")
  const fit = await page.evaluate(() => {
    const r = document.querySelector(".pl-fit")!.getBoundingClientRect()
    return { left: r.left, top: r.top, scale: r.width / 1200 }
  })
  const at = (x: number, y: number) => ({ x: fit.left + x * fit.scale, y: fit.top + y * fit.scale })
  const from = at(50, 50)
  const to = at(650, 550)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 10 })
  await expect(page.locator("[data-marquee]")).toBeVisible()
  await page.mouse.up()
  await expect(multiBar(page, 2)).toBeVisible()
  // A click on empty page, without a drag, clears the selection. The
  // point is below the selection, so the toolbar never covers it.
  const clear = at(50, 600)
  await page.mouse.click(clear.x, clear.y)
  await expect(multiBar(page, 2)).toHaveCount(0)
  await expect(page.getByRole("toolbar", { name: "Edit Red shape" })).toHaveCount(0)
})

test("grouping puts the selection in one group, and ungroup puts it back", async ({ page }) => {
  await openSeed(page)
  await element(page, "el-a").click()
  await element(page, "el-b").click({ modifiers: ["Shift"] })
  await expect(multiBar(page, 2)).toBeVisible()
  await multiBar(page, 2).getByRole("button", { name: "Group" }).click()
  await expect(page.getByRole("toolbar", { name: "Edit Group" })).toBeVisible()
  await expect(page.locator(".desk [data-elements] > [data-el-id]")).toHaveCount(2)
  await expect(page.locator(".desk [data-el-id]")).toHaveCount(4)
  await page.getByRole("toolbar", { name: "Edit Group" }).getByRole("button", { name: "Ungroup" }).click()
  await expect(multiBar(page, 2)).toBeVisible()
  await expect(page.locator(".desk [data-elements] > [data-el-id]")).toHaveCount(3)
  await expect.poll(async () => styleOf(page, "el-a", "left")).toBe("100px")
  await expect.poll(async () => styleOf(page, "el-b", "left")).toBe("400px")
})

test("align lines the selection up on its shared edge", async ({ page }) => {
  await openSeed(page)
  await element(page, "el-a").click()
  await element(page, "el-b").click({ modifiers: ["Shift"] })
  await element(page, "el-c").click({ modifiers: ["Shift"] })
  await multiBar(page, 3).getByRole("button", { name: "Align left" }).click()
  await expect.poll(async () => styleOf(page, "el-a", "left")).toBe("100px")
  await expect.poll(async () => styleOf(page, "el-b", "left")).toBe("100px")
  await expect.poll(async () => styleOf(page, "el-c", "left")).toBe("100px")
  await multiBar(page, 3).getByRole("button", { name: "Align top" }).click()
  await expect.poll(async () => styleOf(page, "el-a", "top")).toBe("100px")
  await expect.poll(async () => styleOf(page, "el-b", "top")).toBe("100px")
  await expect.poll(async () => styleOf(page, "el-c", "top")).toBe("100px")
})

test("distribute spaces the selection evenly between the ends", async ({ page }) => {
  await openSeed(page, [
    { ...SHAPE_A, x: 100, y: 100 },
    { ...SHAPE_B, x: 400, y: 100 },
    { ...SHAPE_C, x: 900, y: 100 },
  ])
  await element(page, "el-a").click()
  await element(page, "el-b").click({ modifiers: ["Shift"] })
  await element(page, "el-c").click({ modifiers: ["Shift"] })
  await multiBar(page, 3).getByRole("button", { name: "Distribute horizontally" }).click()
  await expect.poll(async () => styleOf(page, "el-a", "left")).toBe("100px")
  await expect.poll(async () => styleOf(page, "el-b", "left")).toBe("500px")
  await expect.poll(async () => styleOf(page, "el-c", "left")).toBe("900px")
})

test("template slots can be shift-selected together, but not grouped", async ({ page }) => {
  await openSeed(page)
  await page.locator('.desk [data-k="headline.lead"]').click()
  await expect(page.getByRole("toolbar", { name: "Edit Headline" })).toBeVisible()
  await page.locator('.desk [data-k="lede"]').click({ modifiers: ["Shift"] })
  await expect(multiBar(page, 2)).toBeVisible()
  await expect(multiBar(page, 2).getByRole("button", { name: "Group" })).toBeDisabled()
  await expect(multiBar(page, 2).getByRole("button", { name: "Align left" })).toBeDisabled()
})
