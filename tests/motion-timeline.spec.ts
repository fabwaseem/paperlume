import { expect, test, type Page } from "@playwright/test"
import { pageAtTime, storyTiming, transitionState } from "../src/lib/motion"

/**
 * The story timeline (Stage 7, Feature 2): adjustable page durations
 * and transitions between pages. The timing maths is pure, so it is
 * tested directly; the panel and the story preview are tested through
 * the real editor with a seeded two-page design.
 */

test("transitionState starts on the old page and ends on the new one", () => {
  const fade = transitionState("fade", 0)
  expect(fade.inOpacity).toBe(0)
  expect(transitionState("fade", 1).inOpacity).toBe(1)
  expect(transitionState("fade", 0.5).inOpacity).toBeCloseTo(0.5)

  const slide = transitionState("slide", 0)
  expect(slide.inDx).toBe(1)
  expect(slide.outDx).toBe(0)
  const slid = transitionState("slide", 1)
  expect(slid.inDx).toBe(0)
  expect(slid.outDx).toBe(-1)

  expect(transitionState("slide-up", 0).inDy).toBe(1)
  expect(transitionState("wipe", 0).inReveal).toBe(0)
  expect(transitionState("wipe", 1).inReveal).toBe(1)
  expect(transitionState("none", 0.5).inOpacity).toBe(1)
})

test("storyTiming and pageAtTime agree on where pages fall", () => {
  expect(storyTiming([2, 3, 1.5])).toEqual({ starts: [0, 2, 5], total: 6.5 })
  expect(pageAtTime([2, 3], 0)).toEqual({ index: 0, local: 0 })
  expect(pageAtTime([2, 3], 1.5)).toEqual({ index: 0, local: 1.5 })
  expect(pageAtTime([2, 3], 2)).toEqual({ index: 1, local: 0 })
  expect(pageAtTime([2, 3], 4.5)).toEqual({ index: 1, local: 2.5 })
  // Past the end clamps to the last page's end.
  expect(pageAtTime([2, 3], 99).index).toBe(1)
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

const box = (id: string, fill: string) => ({
  id,
  name: "Box",
  type: "shape",
  x: 300,
  y: 700,
  w: 600,
  h: 400,
  shape: "rect",
  style: { fill },
})

/** A two-page story: red page for 2s, blue page for 2s, fading between. */
async function seedStory(page: Page) {
  const pageState = (id: string, name: string, elements: unknown[], motion: unknown) => ({
    id,
    name,
    templateId: "blank",
    content: {},
    hidden: [],
    elements,
    motion,
  })
  const design = {
    id: "story-1",
    name: "Story design",
    templateId: "blank",
    format: "ig-story",
    style: {},
    content: {},
    hidden: [],
    elements: [box("el-red", "#ff0000")],
    motion: { duration: 2 },
    pages: [
      pageState("p1", "Page 1", [box("el-red", "#ff0000")], { duration: 2 }),
      pageState("p2", "Page 2", [box("el-blue", "#0000ff")], { duration: 2, transition: "fade", transitionDuration: 0.5 }),
    ],
    pageIndex: 0,
    updatedAt: Date.now(),
  }
  await page.goto("/")
  await waitForStudio(page)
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
  }, JSON.stringify({ version: 1, designs: [design], currentId: "story-1" }))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Story design" }).locator("button").first().click()
  await expect(page.getByText("Story design", { exact: true }).first()).toBeVisible()
}

async function centrePixel(page: Page) {
  const canvas = page.getByRole("dialog", { name: "Motion preview" }).getByRole("img", { name: /Animated preview/ })
  return canvas.evaluate((c: HTMLCanvasElement) => {
    const ctx = c.getContext("2d")!
    const px = ctx.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data
    return [px[0], px[1], px[2]]
  })
}

test("the timeline lists pages with durations, and the preview plays across the transition", async ({ page }) => {
  await seedStory(page)
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Motion", exact: true }).click()
  await expect(page.getByText(/whole story plays 4s/)).toBeVisible()
  await expect(page.getByLabel("Duration of Page 1 in seconds")).toHaveValue("2")
  await expect(page.getByLabel("Duration of Page 2 in seconds")).toHaveValue("2")
  await expect(page.getByLabel("Transition into Page 2")).toBeVisible()

  // Pinning page 1 to three seconds stretches the story.
  await page.getByLabel("Duration of Page 1 in seconds").fill("3")
  await page.getByLabel("Duration of Page 1 in seconds").press("Enter")
  await expect(page.getByText(/whole story plays 5s/)).toBeVisible()
  await page.keyboard.press("Control+z")
  await expect(page.getByText(/whole story plays 4s/)).toBeVisible()

  await page.getByRole("button", { name: "Play preview" }).click()
  const dialog = page.getByRole("dialog", { name: "Motion preview" })
  await expect(dialog.getByRole("img", { name: /Animated preview/ })).toBeVisible({ timeout: 30_000 })
  const pause = dialog.getByRole("button", { name: "Pause preview" })
  if (await pause.isVisible().catch(() => false)) await pause.click()
  const scrubber = dialog.getByLabel("Preview position")

  await scrubber.fill("0.5")
  await page.waitForTimeout(150)
  let px = await centrePixel(page)
  expect(px[0]).toBeGreaterThan(200) // red page
  expect(px[2]).toBeLessThan(80)

  // Mid-transition both pages show at the centre.
  await scrubber.fill("2.25")
  await page.waitForTimeout(150)
  px = await centrePixel(page)
  expect(px[0]).toBeGreaterThan(60)
  expect(px[2]).toBeGreaterThan(60)

  await scrubber.fill("3.5")
  await page.waitForTimeout(150)
  px = await centrePixel(page)
  expect(px[2]).toBeGreaterThan(200) // blue page
  expect(px[0]).toBeLessThan(80)
})
