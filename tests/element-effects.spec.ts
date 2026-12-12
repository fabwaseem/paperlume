import { test, expect, type Page } from "@playwright/test"
import { BLEND_MODES, elementBoxShadow, elementFill, gradientCss, GRADIENT_PRESETS } from "../src/lib/elements"

/**
 * Element effects (Stage 2, Feature 9): blend modes, gradients,
 * borders, shadow, blur, outline and glass, all from the selection
 * toolbar's Effects popover. The effects live in the element's own
 * style, so they undo like any other edit, and they render on the
 * canvas through the element node. The seed is a blank design with a
 * shape and a text element, opened from the Designs list.
 */

test("the effect helpers combine shadow and outline, and fade fills for glass", () => {
  expect(BLEND_MODES).toHaveLength(16)
  expect(GRADIENT_PRESETS).toHaveLength(8)
  expect(gradientCss({ from: "#ff7a59", to: "#ff3d81", angle: 135 })).toBe("linear-gradient(135deg, #ff7a59, #ff3d81)")
  expect(gradientCss({ from: "#ff7a59", to: "#ff3d81", angle: 135 }, 0.22)).toContain("color-mix(in srgb, #ff7a59 22%, transparent)")
  expect(elementBoxShadow({})).toBeUndefined()
  expect(elementBoxShadow({ shadow: true })).toBe("0 8px 30px rgb(0 0 0 / 0.25)")
  expect(elementBoxShadow({ outline: { color: "#ffffff", width: 3 } })).toBe("0 0 0 3px #ffffff")
  expect(elementBoxShadow({ shadow: true, outline: { color: "#000000", width: 2 } })).toBe("0 8px 30px rgb(0 0 0 / 0.25), 0 0 0 2px #000000")
  expect(elementFill({ fill: "#ff0000" })).toBe("#ff0000")
  expect(elementFill({ fill: "#ff0000", glass: true })).toBe("color-mix(in srgb, #ff0000 22%, transparent)")
  expect(elementFill({ gradient: { from: "#ff7a59", to: "#ff3d81", angle: 135 } })).toBe("linear-gradient(135deg, #ff7a59, #ff3d81)")
  expect(elementFill({}, "var(--paper)")).toBe("var(--paper)")
  expect(elementFill({})).toBeUndefined()
})

function libraryValue(elements: unknown[]) {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "fx-1",
        name: "Effects design",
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

const shapeEl = {
  id: "el-shape-1",
  name: "Shape",
  type: "shape",
  shape: "rect",
  x: 240,
  y: 400,
  w: 240,
  h: 160,
  style: { fill: "var(--accent)" },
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
  await idbPut(page, "paperlume", libraryValue([shapeEl, textEl]))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Effects design" }).locator("button").first().click()
  await expect(page.getByText("Effects design", { exact: true }).first()).toBeVisible()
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

async function openEffects(page: Page) {
  await page.getByRole("button", { name: "Effects", exact: true }).click()
  await expect(page.getByRole("button", { name: "Blend mode" })).toBeVisible()
}

/** Presses a key on a slider that many times. */
async function stepSlider(page: Page, name: string, key: string, times: number) {
  const slider = page.getByRole("slider", { name })
  await slider.focus()
  for (let i = 0; i < times; i++) await page.keyboard.press(key)
}

test("a blend mode blends the shape with what is beneath it", async ({ page }) => {
  await openSeed(page)
  await selectAt(page, 360, 480, "Edit Shape")
  await openEffects(page)
  await page.getByRole("button", { name: "Blend mode" }).click()
  await page.getByRole("option", { name: "Multiply" }).click()
  await expect(page.locator('.desk [data-el-type="shape"]')).toHaveCSS("mix-blend-mode", "multiply")
  await page.keyboard.press("Escape")
  await page.keyboard.press("Control+z")
  await expect(page.locator('.desk [data-el-type="shape"]')).toHaveCSS("mix-blend-mode", "normal")
})

test("blur softens the shape, and shadow lifts it", async ({ page }) => {
  await openSeed(page)
  await selectAt(page, 360, 480, "Edit Shape")
  await openEffects(page)
  await stepSlider(page, "Blur", "ArrowRight", 6)
  await expect(page.locator('.desk [data-el-type="shape"]')).toHaveCSS("filter", "blur(6px)")
  await page.getByRole("button", { name: "Shadow", exact: true }).click()
  await expect(page.locator('.desk [data-el-type="shape"]')).toHaveCSS("box-shadow", /30px/)
})

test("an outline rings the shape, in the picked colour", async ({ page }) => {
  await openSeed(page)
  await selectAt(page, 360, 480, "Edit Shape")
  await openEffects(page)
  await stepSlider(page, "Outline width", "ArrowRight", 3)
  await expect(page.locator('.desk [data-el-type="shape"]')).toHaveCSS("box-shadow", /rgb\(255, 255, 255\) 0px 0px 0px 3px/)
  await page.getByRole("button", { name: "#000000" }).click()
  await expect(page.locator('.desk [data-el-type="shape"]')).toHaveCSS("box-shadow", /rgb\(0, 0, 0\) 0px 0px 0px 3px/)
})

test("a border and corner radius frame the text", async ({ page }) => {
  await openSeed(page)
  await selectAt(page, 480, 940, "Edit Text")
  await openEffects(page)
  await stepSlider(page, "Border width", "ArrowRight", 2)
  const text = page.locator('.desk [data-el-type="text"]')
  await expect(text).toHaveCSS("border-top-width", "2px")
  await page.getByRole("button", { name: "#000000" }).click()
  await expect(text).toHaveCSS("border-top-color", "rgb(0, 0, 0)")
  await stepSlider(page, "Corner radius", "ArrowRight", 12)
  await expect(text).toHaveCSS("border-radius", "12px")
})

test("a gradient preset fills the shape, winning over its fill", async ({ page }) => {
  await openSeed(page)
  await selectAt(page, 360, 480, "Edit Shape")
  await openEffects(page)
  await page.getByRole("button", { name: "Sunset gradient" }).click()
  await expect(page.locator('.desk [data-el-type="shape"] > div')).toHaveCSS("background-image", /linear-gradient\(135deg, rgb\(255, 122, 89\), rgb\(255, 61, 129\)\)/)
})

test("glass blurs the backdrop and fades the fill", async ({ page }) => {
  await openSeed(page)
  await selectAt(page, 360, 480, "Edit Shape")
  await openEffects(page)
  await page.getByRole("button", { name: "Glass" }).click()
  const shape = page.locator('.desk [data-el-type="shape"]')
  await expect(shape).toHaveCSS("backdrop-filter", /blur\(14px\)/)
  await expect(shape.locator("> div")).toHaveCSS("background-color", /0\.22/)
})
