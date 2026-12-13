import { expect, test, type Page } from "@playwright/test"
import { hasTextLayout, layoutCss, listLines } from "../src/lib/text-fit"

/**
 * Text layout (Stage 3, Feature 3): auto-fit scales the type to its
 * box, balanced and pretty line breaks, hyphenation, and bulleted and
 * numbered lists on free and template text.
 */

test("listLines takes one item per non-empty line, and layoutCss only writes what is set", () => {
  expect(listLines("One\nTwo\n\nThree\n")).toEqual(["One", "Two", "Three"])
  expect(listLines("  padded  \n")).toEqual(["padded"])
  expect(listLines("")).toEqual([])
  expect(hasTextLayout(undefined)).toBe(false)
  expect(hasTextLayout({})).toBe(false)
  expect(hasTextLayout({ fit: "shrink" })).toBe(true)
  expect(layoutCss(undefined)).toEqual({})
  expect(layoutCss({ wrap: "balance", hyphens: "auto" })).toEqual({ textWrap: "balance", hyphens: "auto" })
})

function libraryValue(elements: unknown[], content: unknown = {}) {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "tl-1",
        name: "Layout design",
        templateId: "blank",
        format: "flyer-4x5",
        style: {},
        content,
        hidden: [],
        elements,
        updatedAt: Date.now(),
      },
    ],
    currentId: "tl-1",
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

async function openSeed(page: Page, elements: unknown[], content: unknown = {}) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", libraryValue(elements, content))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Layout design" }).locator("button").first().click()
  await expect(page.getByText("Layout design", { exact: true }).first()).toBeVisible()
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

async function openLayout(page: Page) {
  await page.getByRole("button", { name: "Text layout", exact: true }).click()
  await expect(page.getByRole("radiogroup", { name: "Auto-fit" })).toBeVisible()
}

const longText = "This is a very long headline that will not fit in its small box at this size"

test("auto-fit shrinks overflowing text until it fits its box", async ({ page }) => {
  await openSeed(page, [{ id: "el-text-1", name: "Text", type: "text", text: longText, x: 240, y: 900, w: 480, h: 80, style: { size: 48 } }])
  await selectAt(page, 480, 940, "Edit Text")
  await openLayout(page)
  await page.getByRole("radio", { name: "Shrink" }).click()
  const size = page.locator('.desk [data-el-type="text"] > div')
  await expect
    .poll(async () => Number.parseFloat((await size.evaluate((el) => getComputedStyle(el).fontSize)).replace("px", "")), { timeout: 10_000 })
    .toBeLessThan(48)
})

test("auto-fit grows short text until it fills its box", async ({ page }) => {
  await openSeed(page, [{ id: "el-text-1", name: "Text", type: "text", text: "Hi", x: 240, y: 700, w: 480, h: 200, style: { size: 48 } }])
  await selectAt(page, 480, 800, "Edit Text")
  await openLayout(page)
  await page.getByRole("radio", { name: "Grow" }).click()
  await expect(page.locator('.desk [data-el-type="text"] > div')).toHaveCSS("font-size", "72px")
})

test("balanced and pretty breaks and hyphenation reach template text", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await page.getByLabel("Headline", { exact: true }).click()
  await expect(page.getByRole("toolbar", { name: "Edit Headline" })).toBeVisible()
  await page.getByRole("button", { name: "All style options" }).click()
  await page.getByRole("radiogroup", { name: "Line breaks" }).getByRole("radio", { name: "Balanced" }).click()
  await expect(page.locator('[data-k="headline.lead"]').first()).toHaveCSS("text-wrap", "balance")
  await page.getByRole("radiogroup", { name: "Line breaks" }).getByRole("radio", { name: "Pretty" }).click()
  await expect(page.locator('[data-k="headline.lead"]').first()).toHaveCSS("text-wrap", "pretty")
  await page.getByRole("radiogroup", { name: "Hyphenation" }).getByRole("radio", { name: "Auto" }).click()
  await expect(page.locator('[data-k="headline.lead"]').first()).toHaveCSS("hyphens", "auto")
})

test("a free text element becomes a bulleted list, one item per line", async ({ page }) => {
  await openSeed(page, [{ id: "el-text-1", name: "Text", type: "text", text: "One\nTwo\nThree", x: 240, y: 900, w: 480, h: 200, style: { size: 48 } }])
  await selectAt(page, 480, 1000, "Edit Text")
  await openLayout(page)
  await page.getByRole("radio", { name: "Bullets" }).click()
  const list = page.locator('.desk [data-el-type="text"] ul')
  await expect(list).toBeVisible()
  await expect(list.locator("li")).toHaveCount(3)
  await expect(list.locator("li").nth(1)).toHaveText("Two")
  await page.getByRole("radio", { name: "Numbers" }).click()
  await expect(page.locator('.desk [data-el-type="text"] ol li')).toHaveCount(3)
})

test("template text becomes a list, one item per line", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(
    page,
    "paperlume",
    JSON.stringify({
      version: 1,
      designs: [
        {
          id: "tl-2",
          name: "List design",
          templateId: "modern",
          format: "flyer-4x5",
          style: {},
          content: { headline: { lead: "First line\nSecond line" } },
          hidden: [],
          elements: [],
          updatedAt: Date.now(),
        },
      ],
      currentId: "tl-2",
    }),
  )
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "List design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
  await page.getByLabel("Headline", { exact: true }).click()
  await expect(page.getByRole("toolbar", { name: "Edit Headline" })).toBeVisible()
  await page.getByRole("button", { name: "All style options" }).click()
  await page.getByRole("radiogroup", { name: "List" }).getByRole("radio", { name: "Bullets" }).click()
  const list = page.locator('ul[data-k="headline.lead"]')
  await expect(list).toBeVisible()
  await expect(list.locator("li")).toHaveCount(2)
  await expect(list.locator("li").nth(1)).toHaveText("Second line")
})
