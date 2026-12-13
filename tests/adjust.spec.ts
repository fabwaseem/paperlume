import { readFileSync } from "fs"
import { expect, test, type Page } from "@playwright/test"
import { applyAdjustments, curveLut, hslToRgb, normalizeAdjust, parseCube, rgbToHsl } from "../src/lib/adjust"

/**
 * Adjustments (Stage 3, Feature 6): curves, levels, HSL, white
 * balance, vignette, sharpen and blur, LUTs and duotone, baked onto
 * the photo so the original is never lost.
 */

function pixels(w: number, h: number, rgb: [number, number, number]) {
  const data = new Uint8ClampedArray(w * h * 4)
  for (let i = 0; i < w * h; i++) {
    data[i * 4] = rgb[0]
    data[i * 4 + 1] = rgb[1]
    data[i * 4 + 2] = rgb[2]
    data[i * 4 + 3] = 255
  }
  return data
}

test("curveLut is identity for a straight line and lifts through its points", () => {
  const identity = curveLut(undefined)
  expect(identity[0]).toBe(0)
  expect(identity[128]).toBe(128)
  expect(identity[255]).toBe(255)
  const lifted = curveLut([[0, 0], [128, 200], [255, 255]])
  expect(lifted[128]).toBe(200)
  expect(lifted[64]).toBeGreaterThan(64)
  expect(lifted[64]).toBeLessThan(200)
  expect(lifted[255]).toBe(255)
})

test("normalizeAdjust drops neutral values and a vignette with no strength", () => {
  expect(normalizeAdjust({ levels: { black: 0, white: 255, gamma: 1 } })).toBeUndefined()
  expect(normalizeAdjust({ hsl: { hue: 0, saturation: 0, lightness: 0 } })).toBeUndefined()
  expect(normalizeAdjust({ vignette: { size: 0.7 } })).toBeUndefined()
  expect(normalizeAdjust({ levels: { black: 20, white: 255, gamma: 1 } })).toEqual({ levels: { black: 20 } })
  expect(normalizeAdjust({ curve: { rgb: [[0, 0], [255, 255]] } })).toBeUndefined()
  expect(normalizeAdjust({ sharpen: 0.5 })).toEqual({ sharpen: 0.5 })
})

test("parseCube reads a 3D LUT and rejects a bad one", () => {
  const cube = ["# a test LUT", "LUT_3D_SIZE 2", "0 0 0", "1 0 0", "0 1 0", "1 1 0", "0 0 1", "1 0 1", "0 1 1", "1 1 1"].join("\n")
  const lut = parseCube(cube)
  expect(lut.size).toBe(2)
  expect(lut.data).toEqual([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1])
  expect(() => parseCube("LUT_3D_SIZE 2\n0 0 0")).toThrow(/incomplete/)
  expect(() => parseCube("LUT_3D_SIZE 64")).toThrow(/between 2 and 32/)
})

test("rgbToHsl and hslToRgb round-trip", () => {
  expect(rgbToHsl(255, 0, 0)).toEqual([0, 1, 0.5])
  expect(rgbToHsl(128, 128, 128)).toEqual([0, 0, 128 / 255])
  expect(hslToRgb(0, 1, 0.5)).toEqual([255, 0, 0])
  expect(hslToRgb(120, 1, 0.5)).toEqual([0, 255, 0])
})

test("levels remap a grey pixel between the black and white points", () => {
  const data = pixels(1, 1, [128, 128, 128])
  applyAdjustments(data, 1, 1, { levels: { black: 100, white: 200 } })
  expect(data[0]).toBeCloseTo(71, 0)
  expect(data[1]).toBeCloseTo(71, 0)
})

test("saturation -1 turns a colour grey, and duotone maps luminance to two colours", () => {
  const red = pixels(1, 1, [200, 40, 40])
  applyAdjustments(red, 1, 1, { hsl: { saturation: -1 } })
  expect(red[0]).toBe(red[1])
  expect(red[1]).toBe(red[2])
  const grey = pixels(1, 1, [128, 128, 128])
  applyAdjustments(grey, 1, 1, { duotone: { shadow: "#000000", highlight: "#ffffff" } })
  expect(grey[0]).toBeGreaterThan(100)
  expect(grey[0]).toBeLessThan(160)
  expect(grey[0]).toBe(grey[1])
})

test("vignette darkens the corners and leaves the centre alone", () => {
  const data = pixels(10, 10, [200, 200, 200])
  applyAdjustments(data, 10, 10, { vignette: { strength: 0.8, size: 0.3 } })
  expect(data[0]).toBeLessThan(200)
  const centre = (5 * 10 + 5) * 4
  expect(data[centre]).toBe(200)
})

test("a uniform image is unchanged by sharpen and blur", () => {
  const data = pixels(4, 4, [90, 120, 60])
  applyAdjustments(data, 4, 4, { sharpen: 0.8, blur: 2 })
  for (let i = 0; i < 16; i++) {
    expect(data[i * 4]).toBe(90)
    expect(data[i * 4 + 1]).toBe(120)
    expect(data[i * 4 + 2]).toBe(60)
  }
})

function libraryWithPhoto(photoSrc: string) {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "adj-1",
        name: "Adjust design",
        templateId: "modern",
        format: "flyer-4x5",
        style: {},
        content: { photo: { src: photoSrc } },
        hidden: [],
        elements: [],
        updatedAt: Date.now(),
      },
    ],
    currentId: "adj-1",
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
  await page.locator("li", { hasText: "Adjust design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Photo", exact: true }).click()
  await expect(page.getByRole("button", { name: "Remove background" })).toBeVisible()
}

async function previewSrc(page: Page) {
  return page.evaluate(() => (document.querySelector(".px-5 img") as HTMLImageElement).src)
}

test("the Adjust section shows a note when there is no photo", async ({ page }) => {
  await openPhotoPanel(page, "")
  await expect(page.getByText("Add a photo to adjust it")).toBeVisible()
})

test("a preset bakes the photo, and Reset returns the original", async ({ page }) => {
  const photo = `data:image/png;base64,${readFileSync("tests/fixtures/small-photo.png").toString("base64")}`
  await openPhotoPanel(page, photo)
  // The Adjust section starts open.
  await expect(page.getByRole("button", { name: "Warm", exact: true })).toBeVisible()
  const before = await previewSrc(page)
  expect(before).toBe(photo)
  await page.getByRole("button", { name: "Warm", exact: true }).click()
  await expect.poll(async () => previewSrc(page), { timeout: 15_000 }).not.toBe(before)
  const baked = await previewSrc(page)
  expect(baked.startsWith("data:image/png;base64,")).toBe(true)
  await page.getByRole("button", { name: "Reset", exact: true }).click()
  await expect.poll(async () => previewSrc(page), { timeout: 15_000 }).toBe(before)
})
