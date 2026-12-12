import { test, expect, type Page } from "@playwright/test"
import { maskRadius, resolvePhoto, newElement } from "../src/lib/elements"

/**
 * Image crop, frames and drop-to-swap (Stage 2, Feature 8): an image
 * element (or the design's photo) crops on the canvas by dragging,
 * takes a frame mask from its toolbar, and swaps when an image file
 * is dropped on it. The crop math is covered by the overlay's own
 * behaviour through the real editor, with a seeded library (the
 * current IndexedDB shape) carrying a blank design, opened from the
 * Designs list.
 */

test("resolvePhoto prefers an element's own crop, and the mask radii are the photo shapes", () => {
  const design = { content: { photo: { src: "", seed: 1, x: 50, y: 35, zoom: 1, flip: false, grayscale: 0, brightness: 1, contrast: 1, saturate: 1 } } } as never
  const el = newElement("image")
  el.photo = false
  el.src = "img.png"
  expect(resolvePhoto(el, design).x).toBe(50)
  expect(resolvePhoto(el, design).src).toBe("img.png")
  el.crop = { x: 20, y: 80, zoom: 2 }
  const p = resolvePhoto(el, design)
  expect(p.x).toBe(20)
  expect(p.y).toBe(80)
  expect(p.zoom).toBe(2)
  expect(maskRadius("circle")).toBe("50%")
  expect(maskRadius("blob")).toContain("58%")
  expect(maskRadius(undefined)).toBeUndefined()
})

/** A two-colour image, so panning it is visible. */
async function testImage(page: Page, left: string, right: string) {
  return page.evaluate(([l, r]) => {
    const c = document.createElement("canvas")
    c.width = 200
    c.height = 100
    const g = c.getContext("2d")!
    g.fillStyle = l
    g.fillRect(0, 0, 100, 100)
    g.fillStyle = r
    g.fillRect(100, 0, 100, 100)
    return c.toDataURL("image/png")
  }, [left, right] as const)
}

function libraryValue(templateId: string, format: string, elements: unknown[], content: unknown = {}) {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "img-1",
        name: "Image design",
        templateId,
        format,
        style: {},
        content,
        hidden: [],
        elements,
        updatedAt: Date.now(),
      },
    ],
    currentId: "img-1",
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

async function openSeed(page: Page, elements: unknown[], templateId = "blank", format = "flyer-4x5", content: unknown = {}) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", libraryValue(templateId, format, elements, content))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Image design" }).locator("button").first().click()
  await expect(page.getByText("Image design", { exact: true }).first()).toBeVisible()
}

/** The fit box on screen: the page's real place, after letterboxing. */
async function fitRect(page: Page) {
  return page.evaluate(() => {
    const r = document.querySelector(".desk .pl-fit")!.getBoundingClientRect()
    return { x: r.x, y: r.y, w: r.width, h: r.height }
  })
}

const imageEl = (src: string) => ({
  id: "el-img-1",
  name: "Image",
  type: "image",
  x: 420,
  y: 600,
  w: 360,
  h: 270,
  src,
})

async function selectImage(page: Page) {
  const fit = await fitRect(page)
  await page.mouse.click(fit.x + (600 * fit.w) / 1200, fit.y + (735 * fit.h) / 1500)
  await expect(page.getByRole("toolbar", { name: "Edit Image" })).toBeVisible()
}

/** The focal x of the image on the canvas, in percent. */
async function focalX(page: Page) {
  return page.evaluate(() => {
    const img = document.querySelector<HTMLElement>('.desk [data-el-type="image"] img')
    return img ? Number.parseFloat(img.style.objectPosition) : Number.NaN
  })
}

test("cropping pans the image and zooms, then Done commits it", async ({ page }) => {
  const src = await testImage(page, "#ff5a4e", "#2f7cf6")
  await openSeed(page, [imageEl(src)])
  await selectImage(page)
  await page.getByRole("button", { name: "Crop" }).click()
  await expect(page.locator("[data-crop-overlay]")).toBeVisible()
  const box = await page.locator("[data-crop-overlay]").boundingBox()
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
  await page.mouse.down()
  await page.mouse.move(box!.x + box!.width / 2 + 40, box!.y + box!.height / 2, { steps: 5 })
  await page.mouse.up()
  await expect.poll(() => page.locator("[data-crop-overlay] img").evaluate((img) => Number.parseFloat((img as HTMLElement).style.objectPosition))).toBeLessThan(45)
  // React tracks the input's value through the native setter, so a
  // plain assignment would not reach onChange.
  await page.getByRole("slider", { name: "Zoom" }).evaluate((el, v) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")!.set!
    setter.call(el, String(v))
    el.dispatchEvent(new Event("input", { bubbles: true }))
  }, 2)
  await expect(page.getByText("200%")).toBeVisible()
  await page.getByRole("button", { name: "Done" }).click()
  await expect(page.locator("[data-crop-overlay]")).toHaveCount(0)
  await expect.poll(() => focalX(page)).toBeLessThan(45)
  await page.keyboard.press("Control+z")
  await expect.poll(() => focalX(page)).toBeGreaterThan(45)
})

test("double-clicking an image opens its crop, and Escape keeps the crop", async ({ page }) => {
  const src = await testImage(page, "#ff5a4e", "#2f7cf6")
  await openSeed(page, [imageEl(src)])
  await page.locator('.desk [data-el-type="image"]').dblclick()
  await expect(page.locator("[data-crop-overlay]")).toBeVisible()
  const box = await page.locator("[data-crop-overlay]").boundingBox()
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
  await page.mouse.down()
  await page.mouse.move(box!.x + box!.width / 2 + 40, box!.y + box!.height / 2, { steps: 5 })
  await page.mouse.up()
  await page.keyboard.press("Escape")
  await expect(page.locator("[data-crop-overlay]")).toHaveCount(0)
  await expect.poll(() => focalX(page)).toBeLessThan(45)
})

test("Reset puts the crop back to the middle", async ({ page }) => {
  const src = await testImage(page, "#ff5a4e", "#2f7cf6")
  await openSeed(page, [imageEl(src)])
  await selectImage(page)
  await page.getByRole("button", { name: "Crop" }).click()
  const box = await page.locator("[data-crop-overlay]").boundingBox()
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
  await page.mouse.down()
  await page.mouse.move(box!.x + box!.width / 2 + 40, box!.y + box!.height / 2, { steps: 5 })
  await page.mouse.up()
  await page.getByRole("button", { name: "Reset crop" }).click()
  await expect(page.getByText("100%")).toBeVisible()
  await expect(page.locator("[data-crop-overlay] img")).toHaveCSS("object-position", "50% 50%")
})

test("a frame masks the image", async ({ page }) => {
  const src = await testImage(page, "#ff5a4e", "#2f7cf6")
  await openSeed(page, [imageEl(src)])
  await selectImage(page)
  await page.getByRole("button", { name: "Frame" }).click()
  await page.getByRole("button", { name: "Circle frame", exact: true }).click()
  await expect(page.locator('.desk [data-el-type="image"] > div').first()).toHaveCSS("border-radius", "50%")
})

test("double-clicking the design photo crops it on the canvas", async ({ page }) => {
  await openSeed(page, [], "editorial", "flyer-4x5")
  const photo = page.locator('.desk [data-k="photo"]')
  await expect(photo).toBeVisible()
  await photo.dblclick()
  await expect(page.locator("[data-crop-overlay]")).toBeVisible()
  await page.getByRole("button", { name: "Done" }).click()
  await expect(page.locator("[data-crop-overlay]")).toHaveCount(0)
})

/** Drops a file on an element, through real drag events. */
async function dropFile(page: Page, selector: string, dataUrl: string) {
  await page.evaluate(async ([sel, url]) => {
    const res = await fetch(url)
    const file = new File([await res.blob()], "drop.png", { type: "image/png" })
    const dt = new DataTransfer()
    dt.items.add(file)
    const el = document.querySelector(sel)!
    const r = el.getBoundingClientRect()
    const init = { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, bubbles: true, cancelable: true, dataTransfer: dt }
    el.dispatchEvent(new DragEvent("dragover", init))
    el.dispatchEvent(new DragEvent("drop", init))
  }, [selector, dataUrl] as const)
}

test("dropping an image on an element swaps it, and on empty page adds one", async ({ page }) => {
  const srcA = await testImage(page, "#ff5a4e", "#2f7cf6")
  const srcB = await testImage(page, "#22c55e", "#f59e0b")
  await openSeed(page, [imageEl(srcA)])
  const img = page.locator('.desk [data-el-type="image"] img')
  await expect(img).toHaveAttribute("src", srcA)
  await dropFile(page, '.desk [data-el-type="image"]', srcB)
  await expect.poll(() => img.getAttribute("src")).not.toBe(srcA)
  await dropFile(page, ".desk .pl-fit", srcA)
  await expect(page.locator('.desk [data-el-type="image"]')).toHaveCount(2)
})

test("hovering a file over an image outlines it as the drop target", async ({ page }) => {
  const src = await testImage(page, "#ff5a4e", "#2f7cf6")
  await openSeed(page, [imageEl(src)])
  await page.evaluate(async (url) => {
    const res = await fetch(url)
    const file = new File([await res.blob()], "drop.png", { type: "image/png" })
    const dt = new DataTransfer()
    dt.items.add(file)
    const el = document.querySelector('.desk [data-el-type="image"]')!
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new DragEvent("dragover", { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, bubbles: true, cancelable: true, dataTransfer: dt }))
  }, src)
  await expect(page.locator('.desk [data-el-type="image"]')).toHaveAttribute("data-drop", "")
})

test("dropping an image on the design photo swaps it", async ({ page }) => {
  const srcA = await testImage(page, "#ff5a4e", "#2f7cf6")
  const srcB = await testImage(page, "#22c55e", "#f59e0b")
  const photo = { src: srcA, seed: 1, x: 50, y: 35, zoom: 1, flip: false, grayscale: 0, brightness: 1, contrast: 1, saturate: 1 }
  await openSeed(page, [], "editorial", "flyer-4x5", { photo })
  const img = page.locator('.desk [data-k="photo"] img')
  await expect(img).toHaveAttribute("src", srcA)
  await dropFile(page, '.desk [data-k="photo"]', srcB)
  // The drop re-encodes the file (JPEG), so the stored src is a new
  // data URL rather than the dropped one verbatim.
  await expect.poll(() => img.getAttribute("src")).not.toBe(srcA)
  await expect(img).toHaveAttribute("src", /^data:image\//)
})
