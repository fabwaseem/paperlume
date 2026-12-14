import { expect, test, type Page } from "@playwright/test"
import { detectBpm } from "../src/lib/music"
import { videoTimeAt } from "../src/lib/video"

/**
 * Video and music (Stage 7, Feature 4): a clip as an element with
 * trim, mute, loop and a cover frame; background music from the
 * built-in generated loops or a person's own file; cuts snapped to
 * the beat. The timing maths is tested directly, the rest through
 * the real editor with a clip recorded in the test browser.
 */

test("videoTimeAt maps page time into the trim window", () => {
  const settings = { trimStart: 1, trimEnd: 3, duration: 10 }
  expect(videoTimeAt(settings, 10, 0)).toBe(1)
  expect(videoTimeAt(settings, 10, 1.5)).toBe(2.5)
  // Loops back to the trim start.
  expect(videoTimeAt(settings, 10, 2)).toBe(1)
  expect(videoTimeAt(settings, 10, 4.5)).toBe(1.5)
  // Without looping it holds the last frame.
  expect(videoTimeAt({ ...settings, loop: false }, 10, 9)).toBe(3)
  // No trim end plays to the clip's end.
  expect(videoTimeAt({ trimStart: 0, duration: 4 }, 4, 5)).toBe(1)
})

test("detectBpm hears the tempo of a click track", () => {
  const sampleRate = 44100
  const seconds = 12
  const data = new Float32Array(sampleRate * seconds)
  const bpm = 120
  for (let beat = 0; beat * (60 / bpm) < seconds; beat++) {
    const at = Math.floor(beat * (60 / bpm) * sampleRate)
    for (let i = 0; i < 2000 && at + i < data.length; i++) data[at + i] = Math.sin(i / 10) * (1 - i / 2000)
  }
  const buffer = { sampleRate, getChannelData: () => data } as unknown as AudioBuffer
  expect(detectBpm(buffer)).toBeGreaterThanOrEqual(116)
  expect(detectBpm(buffer)).toBeLessThanOrEqual(124)
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

/** Records a 1.8s clip in the browser: red, then green, then blue. */
async function recordClip(page: Page): Promise<{ src: string; cover: string }> {
  return page.evaluate(async () => {
    const canvas = Object.assign(document.createElement("canvas"), { width: 320, height: 240 })
    const ctx = canvas.getContext("2d")!
    const colours = ["#ff0000", "#00c800", "#0000ff"]
    ctx.fillStyle = colours[0]
    ctx.fillRect(0, 0, 320, 240)
    const cover = canvas.toDataURL("image/jpeg", 0.8)
    const stream = canvas.captureStream(30)
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp8" })
    const chunks: Blob[] = []
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data)
    const done = new Promise<void>((resolve) => (recorder.onstop = () => resolve()))
    recorder.start(100)
    const started = performance.now()
    await new Promise<void>((resolve) => {
      const draw = () => {
        const t = (performance.now() - started) / 1000
        ctx.fillStyle = colours[Math.min(2, Math.floor(t / 0.6))]
        ctx.fillRect(0, 0, 320, 240)
        if (t < 1.8) requestAnimationFrame(draw)
        else resolve()
      }
      draw()
    })
    recorder.stop()
    await done
    const blob = new Blob(chunks, { type: "video/webm" })
    const src = await new Promise<string>((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.readAsDataURL(blob)
    })
    return { src, cover }
  })
}

test("a video element trims and sounds, music snaps the cuts, and the export carries both", async ({ page }) => {
  test.setTimeout(600_000)
  await page.goto("/")
  await waitForStudio(page)
  const clip = await recordClip(page)

  const videoEl = {
    id: "vid-1",
    name: "Clip",
    type: "video",
    x: 300,
    y: 700,
    w: 600,
    h: 450,
    src: clip.src,
    video: { trimStart: 0, duration: 1.8, muted: true, loop: true, cover: clip.cover },
  }
  const boxEl = { id: "el-box", name: "Box", type: "shape", x: 300, y: 700, w: 600, h: 400, shape: "rect", style: { fill: "#2563eb" } }
  const design = {
    id: "video-1",
    name: "Video story",
    templateId: "blank",
    format: "ig-story",
    style: {},
    content: {},
    hidden: [],
    elements: [videoEl],
    motion: { duration: 2 },
    pages: [
      { id: "p1", name: "Page 1", templateId: "blank", content: {}, hidden: [], elements: [videoEl], motion: { duration: 2 } },
      { id: "p2", name: "Page 2", templateId: "blank", content: {}, hidden: [], elements: [boxEl], motion: { duration: 2, transition: "fade", transitionDuration: 0.5 } },
    ],
    pageIndex: 0,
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
  }, JSON.stringify({ version: 1, designs: [design], currentId: "video-1" }))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Video story" }).locator("button").first().click()
  await expect(page.getByText("Video story", { exact: true }).first()).toBeVisible()

  // The clip sits on the canvas as a playing video.
  await expect(page.locator('.desk [data-el-id="vid-1"] video')).toBeVisible()
  await page.locator('.desk [data-el-id="vid-1"]').click()

  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Motion", exact: true }).click()
  await expect(page.getByText(/of clip\. Trim it/)).toBeVisible()
  await expect(page.getByLabel("Trim start", { exact: true })).toBeVisible()

  // The preview plays the clip itself: red early, blue later.
  await page.getByRole("button", { name: "Play preview" }).click()
  const dialog = page.getByRole("dialog", { name: "Motion preview" })
  await expect(dialog.getByRole("img", { name: /Animated preview/ })).toBeVisible({ timeout: 30_000 })
  const pause = dialog.getByRole("button", { name: "Pause preview" })
  if (await pause.isVisible().catch(() => false)) await pause.click()
  const scrubber = dialog.getByLabel("Preview position")
  const centre = () =>
    dialog.getByRole("img", { name: /Animated preview/ }).evaluate((c: HTMLCanvasElement) => {
      const px = c.getContext("2d")!.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data
      return [px[0], px[1], px[2]]
    })
  await scrubber.fill("0.2")
  await page.waitForTimeout(500)
  let px = await centre()
  expect(px[0]).toBeGreaterThan(150) // red frame of the clip
  await scrubber.fill("1.5")
  await page.waitForTimeout(500)
  px = await centre()
  expect(px[2]).toBeGreaterThan(150) // blue frame
  expect(px[0]).toBeLessThan(100)
  await dialog.getByRole("button", { name: "Close preview" }).click()

  // Music: pick a built-in loop and snap the cuts to its beat.
  await page.getByRole("group", { name: "Background music" }).getByRole("button", { name: "Sunrise pop" }).click()
  await expect(page.getByLabel("Music tempo in beats per minute")).toHaveValue("112")
  await page.getByRole("button", { name: "Snap cuts to the beat" }).click()
  // 2s pages at 112 bpm snap to 4 beats = 2.14s each.
  await expect(page.getByText(/whole story plays 4\.28s/)).toBeVisible()

  // Export: the MP4 carries a sound track.
  const sizeButton = page.locator("button", { hasText: /^\d+ × \d+$/ })
  if (!(await sizeButton.textContent())?.includes("540 × 960")) {
    await sizeButton.click()
    await page.getByRole("option", { name: /540 × 960/ }).click()
  }
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 300_000 }),
    page.getByRole("button", { name: /Export MP4/ }).click(),
  ])
  const { readFileSync } = await import("fs")
  const bytes = new Uint8Array(readFileSync((await download.path())!))
  const text = new TextDecoder("latin1").decode(bytes)
  expect(text.slice(4, 8)).toBe("ftyp")
  expect(text).toContain("soun")
  expect(text.includes("Opus") || text.includes("mp4a")).toBe(true)
  await expect(page.getByText(/MP4 saved/)).toBeVisible()
})
