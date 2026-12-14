import { expect, test, type Page } from "@playwright/test"
import { createDesign } from "../src/lib/design"
import { defaultAnimation, defaultPageDuration, enterState, pageEnterState } from "../src/lib/motion"
import { collectAnimated } from "../src/lib/motion-scene"

/**
 * Motion (Stage 7, Feature 1): elements enter their page with presets
 * and timing, and the page itself can arrive as a whole. The timing
 * maths is pure, so it is tested directly; the panel and the preview
 * are tested through the real editor.
 */

test("enterState waits, enters and settles", () => {
  const fade = { preset: "fade" as const, delay: 0.5, duration: 1, ease: "linear" as const }
  expect(enterState(fade, 0.25).opacity).toBe(0)
  expect(enterState(fade, 1).opacity).toBeCloseTo(0.5)
  expect(enterState(fade, 1.5)).toMatchObject({ opacity: 1, done: true })

  const rise = { preset: "rise" as const, delay: 0, duration: 1, ease: "linear" as const }
  expect(enterState(rise, 0).dy).toBeGreaterThan(0)
  expect(enterState(rise, 0.5).dy).toBeCloseTo(enterState(rise, 0).dy / 2)
  expect(enterState(rise, 1).dy).toBe(0)

  // The spring ease overshoots, so a pop grows past its size then settles.
  const pop = defaultAnimation("pop")
  const scales = [0.5, 0.6, 0.7, 0.8].map((p) => enterState(pop, p * pop.duration).scale)
  expect(Math.max(...scales)).toBeGreaterThan(1)
  expect(enterState(pop, pop.duration).scale).toBe(1)

  const wipe = { preset: "wipe" as const, delay: 0, duration: 2, ease: "linear" as const }
  expect(enterState(wipe, 0).reveal).toBe(0)
  expect(enterState(wipe, 1).reveal).toBeCloseTo(0.5)

  const type = { preset: "typewriter" as const, delay: 1, duration: 2, ease: "linear" as const }
  expect(enterState(type, 0.5).chars).toBe(0)
  expect(enterState(type, 2).chars).toBeCloseTo(0.5)
  expect(enterState(type, 3).chars).toBe(1)
})

test("a page plays long enough for everything to enter and rest", () => {
  expect(defaultPageDuration([])).toBe(3)
  expect(defaultPageDuration([{ preset: "fade", delay: 2, duration: 1 }])).toBeCloseTo(3.6)
  expect(pageEnterState(undefined, 0).done).toBe(true)
  expect(pageEnterState({ preset: "fade", duration: 1, ease: "linear" }, 0.5).opacity).toBeCloseTo(0.5)
})

test("collectAnimated lists slots before elements and skips what rides along", () => {
  const design = createDesign("blank")
  design.overrides = {
    "headline.lead": { animation: defaultAnimation("rise") },
    lede: { animation: defaultAnimation("fade"), hidden: true },
    "cta.title": { animation: defaultAnimation("pop") },
  }
  design.elements = [
    { id: "a", name: "A", type: "shape", x: 0, y: 0, w: 10, h: 10, animation: defaultAnimation("fade") },
    {
      id: "g",
      name: "G",
      type: "group",
      x: 0,
      y: 0,
      w: 10,
      h: 10,
      animation: defaultAnimation("pop"),
      children: [{ id: "c", name: "C", type: "shape", x: 0, y: 0, w: 5, h: 5, animation: defaultAnimation("wipe") }],
    },
    // Bound to cta.title: the element owns that animation, not the slot.
    { id: "b", name: "B", type: "text", x: 0, y: 0, w: 10, h: 10, binding: "cta.title", animation: defaultAnimation("typewriter") },
    { id: "h", name: "H", type: "shape", x: 0, y: 0, w: 10, h: 10, hidden: true, animation: defaultAnimation("fade") },
  ]
  expect(collectAnimated(design).map((a) => a.key)).toEqual(["headline.lead", "el:a", "el:g", "el:b"])
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

async function openMotion(page: Page) {
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Motion", exact: true }).click()
  await expect(page.getByRole("heading", { name: "Motion" })).toBeVisible()
}

test("picking a preset animates the selected text, and undo takes it back", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await page.locator('.desk [data-k="headline.lead"]').first().click()
  await openMotion(page)
  await expect(page.getByRole("complementary").getByText("Headline", { exact: true })).toBeVisible()

  await page.getByRole("group", { name: "Enter preset", exact: true }).getByRole("button", { name: "Rise" }).click()
  await expect(page.getByLabel("Delay", { exact: true })).toBeVisible()
  await expect(page.getByLabel("Duration", { exact: true })).toBeVisible()

  // The page as a whole can arrive too.
  await page.getByRole("group", { name: "Page enter preset" }).getByRole("button", { name: "Fade" }).click()
  await expect(page.getByLabel("Page duration", { exact: true })).toBeVisible()

  await page.getByRole("button", { name: "Play preview" }).click()
  const dialog = page.getByRole("dialog", { name: "Motion preview" })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole("img", { name: /Animated preview/ })).toBeVisible({ timeout: 30_000 })
  await expect(dialog.getByLabel("Preview position")).toBeEnabled()
  await dialog.getByRole("button", { name: "Close preview" }).click()
  await expect(dialog).toBeHidden()

  // Two edits, two undos: the page enter, then the element enter.
  await page.keyboard.press("Control+z")
  await expect(page.getByLabel("Page duration", { exact: true })).toBeHidden()
  await page.keyboard.press("Control+z")
  await expect(page.getByLabel("Duration", { exact: true })).toBeHidden()
})

test("the preview composites the enter: absent at the start, settled at the end", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  const design = {
    id: "motion-1",
    name: "Motion design",
    templateId: "blank",
    format: "ig-story",
    style: {},
    content: {},
    hidden: [],
    elements: [
      {
        id: "el-box",
        name: "Box",
        type: "shape",
        x: 300,
        y: 700,
        w: 600,
        h: 400,
        shape: "rect",
        style: { fill: "#ff0000" },
        animation: { preset: "fade", delay: 0.5, duration: 1, ease: "linear" },
      },
    ],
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
  }, JSON.stringify({ version: 1, designs: [design], currentId: "motion-1" }))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Motion design" }).locator("button").first().click()
  await expect(page.getByText("Motion design", { exact: true }).first()).toBeVisible()

  await openMotion(page)
  await page.getByRole("button", { name: "Play preview" }).click()
  const dialog = page.getByRole("dialog", { name: "Motion preview" })
  const canvas = dialog.getByRole("img", { name: /Animated preview/ })
  await expect(canvas).toBeVisible({ timeout: 30_000 })

  // Pause, scrub to the start: the red box has not entered yet.
  const pause = dialog.getByRole("button", { name: "Pause preview" })
  if (await pause.isVisible().catch(() => false)) await pause.click()
  const scrubber = dialog.getByLabel("Preview position")
  await scrubber.fill("0")
  await page.waitForTimeout(150)
  const atStart = await canvas.evaluate((c: HTMLCanvasElement) => {
    const ctx = c.getContext("2d")!
    const px = ctx.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data
    return [px[0], px[1], px[2]]
  })
  // The paper is near-white; the green channel tells paper from the red box.
  expect(atStart[1]).toBeGreaterThan(200)

  // Scrub past the enter: the box is settled, solid red at the centre.
  await scrubber.fill("2")
  await page.waitForTimeout(150)
  const atEnd = await canvas.evaluate((c: HTMLCanvasElement) => {
    const ctx = c.getContext("2d")!
    const px = ctx.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data
    return [px[0], px[1], px[2]]
  })
  expect(atEnd[0]).toBeGreaterThan(200)
  expect(atEnd[1]).toBeLessThan(80)
})
