import { expect, test, type Page } from "@playwright/test"
import { findLayoutSuggestions } from "../src/lib/auto-layout"
import { createDesign } from "../src/lib/design"
import type { CanvasElement } from "../src/lib/elements"

/**
 * Auto-layout suggestions (Stage 5, browser-free): a fresh pair of eyes
 * on the free-form layer. Nothing calls a server and nothing costs
 * anything. Each fix is one undo step.
 */

const PAGE = { w: 1200, h: 1500 }

function text(id: string, name: string, x: number, y: number, w = 200, h = 80): CanvasElement {
  return { id, name, type: "text", x, y, w, h, text: name }
}

function designWith(elements: CanvasElement[]) {
  const d = createDesign("editorial")
  d.elements = elements
  return d
}

test("nearly aligned left edges are found and the fix lines them up", () => {
  const d = designWith([text("a", "Headline", 100, 700), text("b", "Subhead", 104, 800)])
  const found = findLayoutSuggestions(d, PAGE)
  const align = found.find((s) => s.kind === "align")
  expect(align).toBeDefined()
  expect(align!.title).toContain("left edges")
  const next = align!.apply(d.elements)!
  expect(next.find((el) => el.id === "a")!.x).toBe(next.find((el) => el.id === "b")!.x)
})

test("uneven gaps in a row are found and the fix spaces them evenly", () => {
  const d = designWith([
    text("a", "One", 100, 700, 100),
    text("b", "Two", 220, 700, 100),
    text("c", "Three", 380, 700, 100),
  ])
  const found = findLayoutSuggestions(d, PAGE)
  const gaps = found.find((s) => s.kind === "gaps")
  expect(gaps).toBeDefined()
  const next = gaps!.apply(d.elements)!
  const xs = next.map((el) => el.x).sort((x, y) => x - y)
  const gap1 = xs[1] - (xs[0] + 100)
  const gap2 = xs[2] - (xs[1] + 100)
  expect(gap1).toBe(gap2)
})

test("a big overlap is found and the fix moves the top element clear", () => {
  const d = designWith([text("a", "Headline", 100, 700, 200, 100), text("b", "Subhead", 200, 720, 200, 100)])
  const found = findLayoutSuggestions(d, PAGE)
  const overlap = found.find((s) => s.kind === "overlap")
  expect(overlap).toBeDefined()
  const next = overlap!.apply(d.elements)!
  const b = next.find((el) => el.id === "b")!
  expect(b.y).toBe(700 + 100 + 16)
})

test("an element hanging off the page is found and the fix brings it back", () => {
  const d = designWith([text("a", "Headline", -20, 700), text("b", "Subhead", 800, 700)])
  const found = findLayoutSuggestions(d, PAGE)
  const off = found.find((s) => s.kind === "off-page")
  expect(off).toBeDefined()
  const next = off!.apply(d.elements)!
  expect(next.find((el) => el.id === "a")!.x).toBe(0)
})

test("a lopsided layout is found and the fix centres it", () => {
  const d = designWith([text("a", "Headline", 100, 700, 100), text("b", "Subhead", 300, 700, 100)])
  const found = findLayoutSuggestions(d, PAGE)
  const balance = found.find((s) => s.kind === "balance")
  expect(balance).toBeDefined()
  const next = balance!.apply(d.elements)!
  const left = Math.min(...next.map((el) => el.x))
  const right = Math.max(...next.map((el) => el.x + el.w))
  expect(left).toBe(1200 - right)
})

test("a clean layout has no suggestions", () => {
  const d = designWith([text("a", "Headline", 100, 700, 200), text("b", "Subhead", 900, 700, 200)])
  expect(findLayoutSuggestions(d, PAGE)).toEqual([])
})

test("hidden and locked elements are left alone", () => {
  const d = designWith([
    { ...text("a", "Headline", 100, 700), hidden: true },
    { ...text("b", "Subhead", 104, 800), locked: true },
  ])
  expect(findLayoutSuggestions(d, PAGE)).toEqual([])
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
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

function library() {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "layout-1",
        name: "Layout design",
        templateId: "editorial",
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements: [
          { id: "a", name: "Headline", type: "text", x: 100, y: 700, w: 400, h: 80, text: "Fresh bakes" },
          { id: "b", name: "Subhead", type: "text", x: 104, y: 800, w: 400, h: 60, text: "Every morning" },
        ],
        updatedAt: Date.now(),
      },
    ],
    currentId: "layout-1",
  })
}

test("checking the layout lists a fix, and applying it clears that fix", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", library())
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Layout design" }).locator("button").first().click()
  await expect(page.locator("#design-canvas").getByText("Fresh bakes")).toBeVisible()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Smart help", exact: true }).click()
  await page.getByRole("button", { name: "Layout", exact: true }).click()
  await page.getByRole("button", { name: "Check layout", exact: true }).click()
  await expect(page.getByText("Line up the left edges of Headline, Subhead")).toBeVisible()
  await page.locator("li", { hasText: "Line up the left edges" }).getByRole("button", { name: "Apply fix" }).click()
  await expect(page.getByText("Line up the left edges of Headline, Subhead")).toHaveCount(0)
  await expect(page.getByText("Layout fix applied. Undo brings it back.")).toBeVisible()
})
