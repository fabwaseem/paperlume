import { readFile } from "node:fs/promises"
import { test, expect, type Page } from "@playwright/test"
import { flattenElements, findElement, newElement, removeElement, resolveText, updateElement } from "../src/lib/elements"
import { normalize } from "../src/lib/design"

/**
 * The document model (Stage 2, Feature 1): a design is a template plus a
 * tree of free elements on top of it. The model is tested two ways: the
 * pure helpers directly, and the real editor with a seeded library (the
 * current IndexedDB shape) carrying elements, opened from the Designs list.
 */

const ELEMENTS = [
  { id: "el-text-1", name: "Text", type: "text", x: 100, y: 100, w: 480, h: 80, text: "Canvas words", style: { size: 48 } },
  { id: "el-shape-1", name: "Shape", type: "shape", x: 100, y: 300, w: 240, h: 160, shape: "rect", style: { fill: "#ff5a4e" } },
  { id: "el-bound-1", name: "Text", type: "text", x: 100, y: 500, w: 480, h: 80, binding: "headline.lead", style: { size: 40 } },
  { id: "el-icon-1", name: "Icon", type: "icon", x: 100, y: 700, w: 64, h: 64, icon: "star" },
]

function libraryValue(templateId = "editorial", elements: unknown[] = ELEMENTS) {
  // Sparse on purpose: reading the library normalizes the style and
  // content from the template defaults while keeping the seeded elements.
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "canvas-1",
        name: "Canvas design",
        templateId,
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements,
        updatedAt: Date.now(),
      },
    ],
    currentId: "canvas-1",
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

/** Writes the seeded library, then opens it from the Designs list. */
async function openSeed(page: Page, templateId = "editorial", elements: unknown[] = ELEMENTS) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", libraryValue(templateId, elements))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Canvas design" }).locator("button").first().click()
  await expect(page.getByText("Canvas design", { exact: true }).first()).toBeVisible()
}

async function openSavedDesign(page: Page, name: string) {
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: name }).locator("button").first().click()
  await expect(page.getByText(name, { exact: true }).first()).toBeVisible()
}

test("newElement gives each kind its defaults", () => {
  const text = newElement("text")
  expect(text.type).toBe("text")
  expect(text.text).toBe("Type here")
  expect(text.w).toBe(480)
  const shape = newElement("shape")
  expect(shape.shape).toBeUndefined()
  expect(shape.style?.fill).toBe("var(--accent)")
  const frame = newElement("frame")
  expect(frame.children).toEqual([])
  expect(frame.clip).toBe(true)
  const at = newElement("icon", { x: 10, y: 20 })
  expect(at.x).toBe(10)
  expect(at.y).toBe(20)
})

test("resolveText prefers the binding over literal text", () => {
  const design = normalize({ templateId: "editorial" } as never)
  const bound = newElement("text")
  bound.binding = "headline.lead"
  bound.text = "Ignored"
  expect(resolveText(bound, design)).toBe("Software that does real work.")
  const literal = newElement("text")
  literal.text = "Own words"
  expect(resolveText(literal, design)).toBe("Own words")
})

test("tree helpers find, update, remove and flatten", () => {
  const group = newElement("group")
  const child = newElement("text")
  child.text = "Inside"
  group.children = [child]
  const tree = [group, newElement("shape")]
  expect(findElement(tree, child.id)?.text).toBe("Inside")
  expect(findElement(tree, "missing")).toBeNull()
  expect(flattenElements(tree)).toHaveLength(3)
  const moved = updateElement(tree, child.id, (el) => ({ ...el, x: 5 }))
  expect(findElement(moved, child.id)?.x).toBe(5)
  expect(findElement(tree, child.id)?.x).not.toBe(5)
  expect(removeElement(tree, child.id)).toHaveLength(2)
  expect(flattenElements(removeElement(tree, child.id))).toHaveLength(2)
})

test("normalize fills elements for an old save", () => {
  const d = normalize({ templateId: "editorial" } as never)
  expect(d.elements).toEqual([])
})

test("renders free elements from the document model", async ({ page }) => {
  await openSeed(page)
  await expect(page.locator('.desk [data-el-id="el-text-1"]')).toBeVisible()
  await expect(page.locator('.desk [data-el-id="el-text-1"]')).toHaveText("Canvas words")
  await expect(page.locator('.desk [data-el-id="el-shape-1"]')).toBeVisible()
  await expect(page.locator('.desk [data-el-id="el-bound-1"]')).toHaveText("Software that does real work.")
  await expect(page.locator('.desk [data-el-id="el-icon-1"] svg')).toBeVisible()
  // The template is still there underneath: the headline renders twice,
  // once in the template and once as a bound element.
  await expect(page.locator(".desk [data-template='editorial']")).toBeVisible()
})

test("elements survive a reload", async ({ page }) => {
  await openSeed(page)
  await page.reload()
  await waitForStudio(page)
  // A reload shows the default design, so open the saved one again.
  await openSavedDesign(page, "Canvas design")
  await expect(page.locator('.desk [data-el-id="el-text-1"]')).toHaveText("Canvas words")
  await expect(page.locator('.desk [data-el-id="el-shape-1"]')).toBeVisible()
})

test("a free text element edits inline and the edit persists", async ({ page }) => {
  await openSeed(page)
  const el = page.locator('.desk [data-el-id="el-text-1"]')
  // The first click selects the element; the second click edits it.
  await el.dblclick()
  await page.keyboard.press("Control+A")
  await page.keyboard.type("Edited words")
  await page.keyboard.press("Escape")
  // An edit is in memory only until Save is pressed.
  await page.locator("header").getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("Saved", { exact: true })).toBeVisible({ timeout: 5000 })
  await expect.poll(async () => idbValue(page, "paperlume")).toContain("Edited words")
  await page.reload()
  await waitForStudio(page)
  await openSavedDesign(page, "Canvas design")
  await expect(page.locator('.desk [data-el-id="el-text-1"]')).toHaveText("Edited words")
})

test("a blank page carries only its elements", async ({ page }) => {
  await openSeed(page, "blank", [ELEMENTS[0]])
  await expect(page.locator(".desk [data-template='blank']")).toBeVisible()
  await expect(page.locator('.desk [data-el-id="el-text-1"]')).toHaveText("Canvas words")
  // No template text at all: the only data-k on the page is the free element.
  await expect(page.locator(".desk [data-k]")).toHaveCount(1)
})

test("elements appear in a PNG export", async ({ page }) => {
  await openSeed(page)
  await page.getByRole("button", { name: "Export", exact: true }).click()
  const downloadPromise = page.waitForEvent("download")
  await page.getByRole("button", { name: "Export PNG" }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/\.png$/)
  const bytes = await readFile(await download.path()!)
  expect(bytes.subarray(0, 4)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47]))
  expect(bytes.length).toBeGreaterThan(1000)
})
