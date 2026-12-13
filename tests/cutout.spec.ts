import { readFileSync } from "fs"
import { expect, test, type Page } from "@playwright/test"
import { applyCutoutFx, hasCutoutFx } from "../src/lib/adjust"
import { inpaint } from "../src/lib/erase"
import { tileStarts, UPSCALE_MODEL } from "../src/lib/upscale"

// Node has no ImageData; the pure tests below need one.
if (typeof globalThis.ImageData === "undefined") {
  class ImageDataPolyfill {
    width: number
    height: number
    data: Uint8ClampedArray
    constructor(w: number, h: number) {
      this.width = w
      this.height = h
      this.data = new Uint8ClampedArray(w * h * 4)
    }
  }
  ;(globalThis as Record<string, unknown>).ImageData = ImageDataPolyfill
}

/**
 * Cutout effects, the object eraser and upscaling (Stage 3, Feature
 * 7): a shadow and an outline that follow the subject's shape, a
 * brush that fills what it removes from the picture around it, and a
 * 4x upscale from a small local model.
 */

function imageData(w: number, h: number, fn: (x: number, y: number) => [number, number, number, number]) {
  const data = new ImageData(w, h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [r, g, b, a] = fn(x, y)
      const i = (y * w + x) * 4
      data.data[i] = r
      data.data[i + 1] = g
      data.data[i + 2] = b
      data.data[i + 3] = a
    }
  }
  return data
}

test("an outline follows the subject and grows the image by its width", () => {
  const img = imageData(5, 5, (x, y) => (x >= 1 && x <= 3 && y >= 1 && y <= 3 ? [200, 40, 40, 255] : [0, 0, 0, 0]))
  const out = applyCutoutFx(img, { outline: { color: "#ffffff", width: 1 } })
  expect(out.width).toBe(7)
  expect(out.height).toBe(7)
  const at = (x: number, y: number) => {
    const i = (y * out.width + x) * 4
    return [out.data[i], out.data[i + 1], out.data[i + 2], out.data[i + 3]]
  }
  // The subject sits in the middle, unchanged.
  expect(at(3, 3)).toEqual([200, 40, 40, 255])
  // The ring one pixel out from the subject is the outline colour.
  expect(at(2, 1)).toEqual([255, 255, 255, 255])
  expect(at(1, 2)).toEqual([255, 255, 255, 255])
  // The corners stay transparent.
  expect(at(0, 0)[3]).toBe(0)
})

test("a shadow is offset, blurred and behind the subject", () => {
  const img = imageData(5, 5, (x, y) => (x >= 1 && x <= 3 && y >= 1 && y <= 3 ? [200, 40, 40, 255] : [0, 0, 0, 0]))
  const out = applyCutoutFx(img, { shadow: { color: "#000000", blur: 1, dx: 2, dy: 2, opacity: 0.5 } })
  expect(out.width).toBeGreaterThan(5)
  const at = (x: number, y: number) => {
    const i = (y * out.width + x) * 4
    return [out.data[i], out.data[i + 1], out.data[i + 2], out.data[i + 3]]
  }
  // The subject is still on top, fully opaque.
  const pad = (out.width - 5) / 2
  expect(at(2 + pad, 2 + pad)).toEqual([200, 40, 40, 255])
  // Down and to the right of the subject, where only the shadow reaches, it is dark and half transparent.
  const shadowPx = at(out.width - 2, out.height - 2)
  expect(shadowPx[0]).toBeLessThan(100)
  expect(shadowPx[3]).toBeGreaterThan(0)
  expect(shadowPx[3]).toBeLessThan(255)
})

test("hasCutoutFx is false for a shadow with no blur or offset and an outline of width 0", () => {
  expect(hasCutoutFx(undefined)).toBe(false)
  expect(hasCutoutFx({ shadow: { color: "#000000", blur: 0, dx: 0, dy: 0, opacity: 0.5 } })).toBe(false)
  expect(hasCutoutFx({ outline: { color: "#ffffff", width: 0 } })).toBe(false)
  expect(hasCutoutFx({ outline: { color: "#ffffff", width: 2 } })).toBe(true)
  expect(hasCutoutFx({ shadow: { color: "#000000", blur: 0, dx: 0, dy: 4, opacity: 0.5 } })).toBe(true)
})

test("inpaint fills an erased pixel from its neighbours and leaves the rest alone", () => {
  const w = 5
  const h = 5
  const data = new Uint8ClampedArray(w * h * 4)
  for (let i = 0; i < w * h; i++) {
    data[i * 4] = 200
    data[i * 4 + 1] = 40
    data[i * 4 + 2] = 40
    data[i * 4 + 3] = 255
  }
  const mask = new Uint8Array(w * h)
  mask[2 * w + 2] = 1
  inpaint(data, w, h, mask)
  const centre = 2 * w + 2
  expect(data[centre * 4]).toBeCloseTo(200, 0)
  expect(data[centre * 4 + 1]).toBeCloseTo(40, 0)
  // A neighbour that was not erased is untouched.
  expect(data[0]).toBe(200)
  // No mask at all changes nothing.
  const before = new Uint8ClampedArray(data)
  inpaint(data, w, h, new Uint8Array(w * h))
  expect(data).toEqual(before)
})

test("inpaint blends across a boundary", () => {
  const w = 6
  const h = 1
  const data = new Uint8ClampedArray(w * h * 4)
  for (let x = 0; x < w; x++) {
    const v = x < 3 ? 0 : 255
    data[x * 4] = v
    data[x * 4 + 1] = v
    data[x * 4 + 2] = v
    data[x * 4 + 3] = 255
  }
  const mask = new Uint8Array(w * h)
  mask[2] = 1
  mask[3] = 1
  inpaint(data, w, h, mask)
  expect(data[2 * 4]).toBeGreaterThan(0)
  expect(data[2 * 4]).toBeLessThan(255)
  expect(data[3 * 4]).toBeGreaterThan(data[2 * 4])
})

test("tileStarts covers the side with 256px tiles and a 32px overlap", () => {
  expect(tileStarts(100)).toEqual([0])
  expect(tileStarts(256)).toEqual([0])
  expect(tileStarts(512)).toEqual([0, 224, 256])
  expect(tileStarts(500)).toEqual([0, 224, 244])
  expect(UPSCALE_MODEL.scale).toBe(4)
})

function libraryWithPhoto(photoSrc: string) {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "fx-1",
        name: "Cutout design",
        templateId: "modern",
        format: "flyer-4x5",
        style: {},
        content: { photo: { src: photoSrc } },
        hidden: [],
        elements: [],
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

async function openPhotoPanel(page: Page, photoSrc: string) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", libraryWithPhoto(photoSrc))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Cutout design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Photo", exact: true }).click()
  await expect(page.getByRole("button", { name: "Remove background" })).toBeVisible()
}

async function previewSrc(page: Page) {
  return page.evaluate(() => (document.querySelector(".px-5 img") as HTMLImageElement).src)
}

test("the Photo panel offers upscaling and erasing, and the Adjust panel has a Cutout section", async ({ page }) => {
  const photo = `data:image/png;base64,${readFileSync("tests/fixtures/small-photo.png").toString("base64")}`
  await openPhotoPanel(page, photo)
  await expect(page.getByRole("button", { name: "Upscale 4x" })).toBeEnabled()
  await expect(page.getByRole("button", { name: "Erase an object" })).toBeEnabled()
  await expect(page.getByRole("button", { name: "Cutout", exact: true })).toBeVisible()
})

test("a missing upscaler fails in the open, with the photo untouched", async ({ page }) => {
  const photo = `data:image/png;base64,${readFileSync("tests/fixtures/small-photo.png").toString("base64")}`
  await page.route(UPSCALE_MODEL.url, (route) => route.fulfill({ status: 404, body: "not found" }))
  await openPhotoPanel(page, photo)
  await page.getByRole("button", { name: "Upscale 4x" }).click()
  await expect(page.getByText("Couldn’t download the upscaler (404)")).toBeVisible()
  expect(await previewSrc(page)).toBe(photo)
})

test("painting over a photo and applying the erase changes it", async ({ page }) => {
  const photo = `data:image/png;base64,${readFileSync("tests/fixtures/two-tone.png").toString("base64")}`
  await openPhotoPanel(page, photo)
  await page.getByRole("button", { name: "Erase an object" }).click()
  await expect(page.getByRole("button", { name: "Apply erase" })).toBeVisible()
  const canvas = page.getByRole("complementary").locator("canvas")
  await canvas.scrollIntoViewIfNeeded()
  const box = await canvas.boundingBox()
  expect(box).not.toBeNull()
  const cx = box!.x + box!.width / 2
  const cy = box!.y + box!.height / 2
  await page.mouse.move(cx - 30, cy)
  await page.mouse.down()
  // Let the pointerdown handler run before the moves arrive, or they are lost.
  await page.waitForTimeout(300)
  await page.mouse.move(cx + 30, cy, { steps: 20 })
  await page.mouse.up()
  await expect(page.getByRole("button", { name: "Apply erase" })).toBeEnabled()
  await page.getByRole("button", { name: "Apply erase" }).click()
  await expect.poll(async () => previewSrc(page), { timeout: 15_000 }).not.toBe(photo)
})
