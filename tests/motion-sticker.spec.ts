import { expect, test, type Page } from "@playwright/test"
import { isLottieData, stickerFrameAt } from "../src/lib/lottie"
import { BUILTIN_STICKERS } from "../src/lib/stickers"

/**
 * Animated stickers and the phone mockup (Stage 7, Feature 5):
 * built-in Lottie stickers authored in the app, a person's own
 * Lottie JSON, and the preview framed as the phone it will play on.
 */

test("every built-in sticker is a Lottie animation", () => {
  expect(BUILTIN_STICKERS.length).toBeGreaterThanOrEqual(6)
  for (const sticker of BUILTIN_STICKERS) {
    expect(isLottieData(sticker.data), sticker.name).toBe(true)
  }
  expect(isLottieData({ hello: "world" })).toBe(false)
  expect(isLottieData(null)).toBe(false)
})

test("stickerFrameAt loops, speeds and holds", () => {
  // 2s loop, 60 frames.
  expect(stickerFrameAt(2, 60, 1, true, 0)).toBe(0)
  expect(stickerFrameAt(2, 60, 1, true, 1)).toBe(30)
  expect(stickerFrameAt(2, 60, 1, true, 2.5)).toBe(15)
  expect(stickerFrameAt(2, 60, 2, true, 0.5)).toBe(30)
  expect(stickerFrameAt(2, 60, 1, false, 9)).toBe(59)
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

test("a sticker drops on the page, plays in the phone preview, and exports", async ({ page }) => {
  test.setTimeout(600_000)
  await page.goto("/")
  await waitForStudio(page)

  const design = {
    id: "sticker-1",
    name: "Sticker story",
    templateId: "blank",
    format: "ig-story",
    style: {},
    content: {},
    hidden: [],
    elements: [],
    motion: { duration: 2 },
    updatedAt: Date.now(),
  }
  await page.evaluate(async (value) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open("paperlume")
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
    await new Promise<void>((resolve, reject) => {
      const req = db.transaction("kv", "readwrite").objectStore("kv").put(value, "paperlume")
      req.onsuccess = () => resolve()
      req.onerror = () => reject(req.error)
    })
    db.close()
  }, JSON.stringify({ version: 1, designs: [design], currentId: "sticker-1" }))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Sticker story" }).locator("button").first().click()
  await expect(page.getByText("Sticker story", { exact: true }).first()).toBeVisible()

  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Motion", exact: true }).click()
  await page.getByRole("button", { name: "Add Pulsing heart sticker" }).click()
  // The sticker lands on the canvas, playing.
  await expect(page.locator('.desk [data-el-type="sticker"] canvas')).toBeVisible({ timeout: 20_000 })
  await expect(page.getByLabel("Sticker speed", { exact: true })).toBeVisible()

  // The preview frames a story on a phone by default.
  await page.getByRole("button", { name: "Play preview" }).click()
  const dialog = page.getByRole("dialog", { name: "Motion preview" })
  await expect(dialog.getByRole("img", { name: /Animated preview/ })).toBeVisible({ timeout: 30_000 })
  await expect(dialog.locator("[data-phone]")).toBeVisible()
  const pause = dialog.getByRole("button", { name: "Pause preview" })
  if (await pause.isVisible().catch(() => false)) await pause.click()
  await dialog.getByLabel("Preview position").fill("0.5")
  await page.waitForTimeout(400)
  const px = await dialog.getByRole("img", { name: /Animated preview/ }).evaluate((c: HTMLCanvasElement) => {
    const data = c.getContext("2d")!.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data
    return [data[0], data[1], data[2]]
  })
  expect(px[0]).toBeGreaterThan(150) // the heart, mid-pulse
  expect(px[1]).toBeLessThan(110)

  // The phone frame toggles off.
  await dialog.getByRole("button", { name: "Phone" }).click()
  await expect(dialog.locator("[data-phone]")).toHaveCount(0)
  await dialog.getByRole("button", { name: "Close preview" }).click()

  // And it exports: a GIF of the pulsing heart.
  await page.getByRole("group", { name: "Motion export format" }).getByRole("button", { name: "GIF", exact: true }).click()
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 300_000 }),
    page.getByRole("button", { name: /Export GIF/ }).click(),
  ])
  const { readFileSync } = await import("fs")
  const bytes = new Uint8Array(readFileSync((await download.path())!))
  expect(new TextDecoder().decode(bytes.subarray(0, 6))).toBe("GIF89a")
  expect(bytes.length).toBeGreaterThan(20_000)
  await expect(page.getByText(/GIF saved/)).toBeVisible()
})
