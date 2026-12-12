import { test, expect, type Page } from "@playwright/test"
import { curveLift, curvePath, extrudeShadow, gradientVector, hasTextEffect, pruneEffect, textFillCss } from "../src/lib/text-effects"

/**
 * Text effects (Stage 3, Feature 1): curved, outlined, extruded,
 * gradient-filled and image-masked text. The effects live in the
 * text's own style, so they undo like any other edit. Curve bends
 * free text boxes on an SVG path; the other effects work on template
 * text too, through the same style popover.
 */

test("the text effect helpers build the right CSS", () => {
  expect(hasTextEffect(undefined)).toBe(false)
  expect(hasTextEffect({})).toBe(false)
  expect(hasTextEffect({ curve: 200 })).toBe(true)
  expect(pruneEffect({ curve: 0, stroke: { color: "#111214", width: 0 } })).toBeUndefined()
  expect(pruneEffect({ curve: 200 })).toEqual({ curve: 200 })
  expect(extrudeShadow("#111214", 3)).toBe("1px 1px 0 #111214, 2px 2px 0 #111214, 3px 3px 0 #111214")
  const gradient = textFillCss({ gradient: { from: "#ff7a59", to: "#ff3d81", angle: 135 } }, "#111214")
  expect(gradient.backgroundImage).toBe("linear-gradient(135deg, #ff7a59, #ff3d81)")
  expect(gradient.backgroundClip).toBe("text")
  expect(gradient.color).toBe("transparent")
  const stroke = textFillCss({ stroke: { color: "#ff0000", width: 2 } }, "#111214")
  expect(stroke.WebkitTextStroke).toBe("2px #ff0000")
  expect(stroke.color).toBe("#111214")
  const mask = textFillCss({ mask: "data:image/png;base64,xx" }, "#111214")
  expect(mask.backgroundImage).toBe('url("data:image/png;base64,xx")')
  expect(mask.color).toBe("transparent")
  expect(textFillCss({ extrude: { color: "#111214", depth: 2 } }).textShadow).toBe("1px 1px 0 #111214, 2px 2px 0 #111214")
  expect(textFillCss(undefined)).toEqual({})
})

test("the curve path is an arch across the box", () => {
  expect(curveLift(480, 200, 100)).toBe(100)
  expect(curveLift(480, 2000, 100)).toBeCloseTo(14.4, 1)
  expect(curveLift(480, 0, 100)).toBe(0)
  // A positive radius arches up: the control point sits above the baseline.
  expect(curvePath(480, 80, 200, 48)).toBe("M 0 56.8 Q 240 -7.2 480 56.8")
  // A negative radius smiles down.
  expect(curvePath(480, 80, -200, 48)).toBe("M 0 56.8 Q 240 120.8 480 56.8")
  // 0deg points up, 90deg points right.
  expect(gradientVector(0)).toEqual({ x1: 0.5, y1: 1, x2: 0.5, y2: 0 })
  expect(gradientVector(90)).toEqual({ x1: 0, y1: 0.5, x2: 1, y2: 0.5 })
  expect(gradientVector(135)).toEqual({ x1: 0.146, y1: 0.146, x2: 0.854, y2: 0.854 })
})

function libraryValue(elements: unknown[]) {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "fx-1",
        name: "Text effects design",
        templateId: "blank",
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements,
        updatedAt: Date.now(),
      },
    ],
    currentId: "fx-1",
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

const textEl = {
  id: "el-text-1",
  name: "Text",
  type: "text",
  text: "Hello",
  x: 240,
  y: 900,
  w: 480,
  h: 80,
  style: { size: 48 },
}

async function openSeed(page: Page) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", libraryValue([textEl]))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Text effects design" }).locator("button").first().click()
  await expect(page.getByText("Text effects design", { exact: true }).first()).toBeVisible()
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

async function openTextEffects(page: Page) {
  await page.getByRole("button", { name: "Text effects", exact: true }).click()
  await expect(page.getByRole("slider", { name: "Curve" })).toBeVisible()
}

/** Presses a key on a slider that many times. */
async function stepSlider(page: Page, name: string, key: string, times: number) {
  const slider = page.getByRole("slider", { name })
  await slider.focus()
  for (let i = 0; i < times; i++) await page.keyboard.press(key)
}

test("an outline strokes the letters, and undo takes it off", async ({ page }) => {
  await openSeed(page)
  await selectAt(page, 480, 940, "Edit Text")
  await openTextEffects(page)
  await stepSlider(page, "Outline width", "ArrowRight", 4)
  const text = page.locator('.desk [data-el-type="text"] > div')
  await expect
    .poll(async () => page.evaluate(() => getComputedStyle(document.querySelector('.desk [data-el-type="text"] > div')!).webkitTextStrokeWidth), { timeout: 10_000 })
    .toBe("2px")
  await expect(text).toHaveCSS("-webkit-text-stroke-color", "rgb(17, 18, 20)")
  await page.keyboard.press("Escape")
  await page.keyboard.press("Control+z")
  await expect
    .poll(async () => page.evaluate(() => getComputedStyle(document.querySelector('.desk [data-el-type="text"] > div')!).webkitTextStrokeWidth), { timeout: 10_000 })
    .toBe("0px")
})

test("a gradient preset fills the letters", async ({ page }) => {
  await openSeed(page)
  await selectAt(page, 480, 940, "Edit Text")
  await openTextEffects(page)
  await page.getByRole("button", { name: "Sunset gradient" }).click()
  const text = page.locator('.desk [data-el-type="text"] > div')
  await expect(text).toHaveCSS("background-image", /linear-gradient\(135deg, rgb\(255, 122, 89\), rgb\(255, 61, 129\)\)/)
  await expect
    .poll(async () => page.evaluate(() => getComputedStyle(document.querySelector('.desk [data-el-type="text"] > div')!).backgroundClip), { timeout: 10_000 })
    .toBe("text")
})

test("a curve bends the text onto an arc", async ({ page }) => {
  await openSeed(page)
  await selectAt(page, 480, 940, "Edit Text")
  await openTextEffects(page)
  await stepSlider(page, "Curve", "ArrowRight", 6)
  await expect(page.locator('.desk [data-el-type="text"] svg textPath')).toHaveCount(1)
  await expect(page.locator('.desk [data-el-type="text"] svg textPath')).toHaveText("Hello")
})

test("an extrude stacks the text in 3D", async ({ page }) => {
  await openSeed(page)
  await selectAt(page, 480, 940, "Edit Text")
  await openTextEffects(page)
  await stepSlider(page, "3D depth", "ArrowRight", 3)
  await expect(page.locator('.desk [data-el-type="text"] > div')).toHaveCSS("text-shadow", /rgb\(17, 18, 20\) 3px 3px 0px/)
})

test("an image fills the letters", async ({ page }) => {
  await openSeed(page)
  await selectAt(page, 480, 940, "Edit Text")
  await openTextEffects(page)
  await page.getByLabel("Fill text with an image").setInputFiles("tests/fixtures/small-photo.png")
  await expect(page.locator('.desk [data-el-type="text"] > div')).toHaveCSS("background-image", /data:image/)
})

test("template text takes an outline from the style popover", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await page.getByLabel("Headline", { exact: true }).click()
  await expect(page.getByRole("toolbar", { name: "Edit Headline" })).toBeVisible()
  await page.getByRole("button", { name: "All style options" }).click()
  await stepSlider(page, "Outline width", "ArrowRight", 4)
  await expect
    .poll(async () => page.evaluate(() => getComputedStyle(document.querySelector('[data-k="headline.lead"]')!).webkitTextStrokeWidth), { timeout: 10_000 })
    .toBe("2px")
})
