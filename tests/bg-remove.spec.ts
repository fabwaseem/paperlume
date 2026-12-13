import { readFileSync } from "fs"
import { expect, test, type Page } from "@playwright/test"
import { BG_MODEL, maskToAlpha, toModelInput } from "../src/lib/bg-remove"

/**
 * Background removal (Stage 3, Feature 5): U2NetP cuts the subject out
 * of a photo in the browser. The pure pieces are tested directly; the
 * full run is verified against the real model outside the suite, and
 * the UI test covers the failure path, so a missing model never hangs
 * the panel.
 */

test("toModelInput normalizes 320x320 RGBA to NCHW with the ImageNet mean and std", () => {
  const pixels = new Uint8ClampedArray(320 * 320 * 4)
  // Pure red at the first pixel, pure green at the second.
  pixels[0] = 255
  pixels[4 + 1] = 255
  const input = toModelInput(pixels)
  expect(input.length).toBe(3 * 320 * 320)
  const n = 320 * 320
  expect(input[0]).toBeCloseTo((1 - 0.485) / 0.229, 3)
  expect(input[n]).toBeCloseTo((0 - 0.456) / 0.224, 3)
  expect(input[2 * n]).toBeCloseTo((0 - 0.406) / 0.225, 3)
  expect(input[1]).toBeCloseTo((0 - 0.485) / 0.229, 3)
  expect(input[n + 1]).toBeCloseTo((1 - 0.456) / 0.224, 3)
})

test("maskToAlpha upscales a mask bilinearly and clamps it to 0..255", () => {
  const mask = new Float32Array([0, 1, 1, 0])
  const alpha = maskToAlpha(mask, 2, 2, 4, 4)
  expect(alpha.length).toBe(16)
  expect(alpha[0]).toBe(0)
  expect(alpha[3]).toBe(255)
  expect(alpha[12]).toBe(255)
  expect(alpha[15]).toBe(0)
  // The centre is a blend of all four corners, so it sits near the middle.
  expect(alpha[5]).toBeGreaterThan(80)
  expect(alpha[5]).toBeLessThan(175)
  const wild = new Float32Array([2, -1, 0.5, 0.5])
  const clamped = maskToAlpha(wild, 2, 2, 2, 2)
  expect(clamped[0]).toBe(255)
  expect(clamped[1]).toBe(0)
})

function libraryWithPhoto(photoSrc: string) {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "bg-1",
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
    currentId: "bg-1",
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

test("the Photo panel offers background removal only when there is a photo", async ({ page }) => {
  await openPhotoPanel(page, "")
  await expect(page.getByRole("button", { name: "Remove background" })).toBeDisabled()
})

test("a missing cutout model fails in the open, with the photo untouched", async ({ page }) => {
  const photo = `data:image/png;base64,${readFileSync("tests/fixtures/small-photo.png").toString("base64")}`
  await page.route(BG_MODEL.url, (route) => route.fulfill({ status: 404, body: "not found" }))
  await openPhotoPanel(page, photo)
  await page.getByRole("button", { name: "Remove background" }).click()
  await expect(page.getByText("Couldn’t download the cutout model (404)")).toBeVisible()
  // The photo is still the one that was there.
  await expect(page.locator("img").first()).toHaveAttribute("src", photo)
})
