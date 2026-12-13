import { expect, test, type Page } from "@playwright/test"
import type { Design } from "../src/lib/design"
import { defaultTextStyles, freeLinkProps, templateLinkProps, textStyles, updateTextStyle } from "../src/lib/text-styles"

/**
 * Text styles (Stage 3, Feature 4): H1, H2, body and caption are shared
 * across a design. Linking a text to a style copies the style's values
 * onto it; editing the style pushes the change to every linked text, and
 * editing a linked text's own type unlinks it.
 */

test("defaults draw H1 and H2 from the heading font and Body from the body font", () => {
  const styles = defaultTextStyles({ headingFont: "fraunces", bodyFont: "inter", ink: "#111111" } as never)
  expect(styles.h1).toMatchObject({ font: "fraunces", size: 2, weight: 800, color: "#111111" })
  expect(styles.h2).toMatchObject({ font: "fraunces", size: 1.4, weight: 700 })
  expect(styles.body).toMatchObject({ font: "inter", size: 1, weight: 400 })
  expect(styles.caption.color).toBeUndefined()
  expect(textStyles({ headingFont: "fraunces", bodyFont: "inter", ink: "#111111" } as never)).toEqual(styles)
})

test("link props copy the style, with the free size in px off a 32px base", () => {
  const h1 = defaultTextStyles({ headingFont: "fraunces", bodyFont: "inter", ink: "#111111" } as never).h1
  expect(templateLinkProps(h1)).toMatchObject({ textStyle: "h1", font: "fraunces", size: 2, weight: 800 })
  expect(freeLinkProps(h1)).toMatchObject({ textStyle: "h1", font: "fraunces", size: 64, weight: 800 })
  const body = defaultTextStyles({ headingFont: "fraunces", bodyFont: "inter", ink: "#111111" } as never).body
  // Body's size is 1, the template default: the patch carries it and the style writer strips it. The free size is cleared to the 32px default.
  expect(templateLinkProps(body).size).toBe(1)
  expect(freeLinkProps(body).size).toBeUndefined()
  const h2 = defaultTextStyles({ headingFont: "fraunces", bodyFont: "inter", ink: "#111111" } as never).h2
  expect(freeLinkProps(h2).size).toBe(45)
})

function fakeDesign(): Design {
  return {
    id: "ts-1",
    name: "Styles",
    templateId: "blank",
    format: "flyer-4x5",
    style: { headingFont: "fraunces", bodyFont: "inter", ink: "#111111" },
    content: {},
    hidden: [],
    elements: [
      { id: "free-1", name: "Linked", type: "text", text: "Hi", x: 0, y: 0, w: 100, h: 40, style: { textStyle: "h1", font: "fraunces", size: 64, weight: 800 } },
      { id: "free-2", name: "Plain", type: "text", text: "Yo", x: 0, y: 0, w: 100, h: 40, style: { font: "inter" } },
      {
        id: "group-1",
        name: "Group",
        type: "group",
        x: 0,
        y: 0,
        w: 100,
        h: 100,
        children: [{ id: "free-3", name: "In group", type: "text", text: "In", x: 0, y: 0, w: 100, h: 40, style: { textStyle: "h1", font: "fraunces", size: 64 } }],
      },
    ],
    overrides: {
      "headline.lead": { textStyle: "h1", font: "fraunces", size: 2, weight: 800 },
      "headline.sub": { font: "inter" },
    },
    updatedAt: Date.now(),
  } as unknown as Design
}

test("updateTextStyle pushes to linked template and free text, and leaves the rest alone", () => {
  const d = fakeDesign()
  updateTextStyle(d, "h1", { size: 2.5 })
  expect(d.style.textStyles?.h1.size).toBe(2.5)
  expect(d.overrides?.["headline.lead"].size).toBe(2.5)
  expect(d.overrides?.["headline.sub"].size).toBeUndefined()
  const free = d.elements.find((e) => e.id === "free-1")
  expect(free?.style?.size).toBe(80)
  const plain = d.elements.find((e) => e.id === "free-2")
  expect(plain?.style?.size).toBeUndefined()
  const group = d.elements.find((e) => e.id === "group-1")
  expect(group?.children?.[0].style?.size).toBe(80)
})

function modernLibrary() {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "ts-1",
        name: "Styles design",
        templateId: "modern",
        format: "flyer-4x5",
        style: { headingFont: "fraunces" },
        content: {},
        hidden: [],
        elements: [],
        updatedAt: Date.now(),
      },
    ],
    currentId: "ts-1",
  })
}

function blankLibrary() {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "ts-2",
        name: "Free style design",
        templateId: "blank",
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements: [{ id: "el-text-1", name: "Text", type: "text", text: "Hello", x: 240, y: 900, w: 480, h: 80, style: { size: 48 } }],
        updatedAt: Date.now(),
      },
    ],
    currentId: "ts-2",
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

async function openDesign(page: Page, library: string, name: string) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", library)
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: name }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true }).or(page.locator(".desk [data-el-type='text']"))).toBeVisible()
}

/** Presses a key on a slider that many times. */
async function stepSlider(page: Page, name: string, key: string, times: number) {
  const slider = page.getByRole("slider", { name, exact: true })
  await slider.focus()
  for (let i = 0; i < times; i++) await page.keyboard.press(key)
}

/** A template text's size is applied as CSS zoom, so the font size never moves: the zoom is what changes. */
async function headlineZoom(page: Page) {
  return parseFloat(await page.evaluate(() => getComputedStyle(document.querySelector('[data-k="headline.lead"]')!).zoom))
}

async function linkHeadlineTo(page: Page, style: string) {
  await page.getByLabel("Headline", { exact: true }).click()
  await expect(page.getByRole("toolbar", { name: "Edit Headline" })).toBeVisible()
  await page.getByRole("button", { name: "All style options" }).click()
  await page.getByLabel("Text style").click()
  await page.getByRole("option", { name: style, exact: true }).click()
}

async function openStyleEditor(page: Page, style: string) {
  await page.getByRole("button", { name: "Style", exact: true }).click()
  await page.getByRole("button", { name: new RegExp(`^${style} `) }).click()
}

test("editing H1 in the Style panel updates a headline linked to it", async ({ page }) => {
  await openDesign(page, modernLibrary(), "Styles design")
  await linkHeadlineTo(page, "H1")
  await expect.poll(async () => headlineZoom(page), { timeout: 10_000 }).toBe(2)
  await openStyleEditor(page, "H1")
  await stepSlider(page, "Size", "ArrowRight", 4)
  await expect.poll(async () => headlineZoom(page), { timeout: 10_000 }).toBeCloseTo(2.2, 2)
})

test("a free text element linked to Body takes the Body size and follows its font", async ({ page }) => {
  await openDesign(page, blankLibrary(), "Free style design")
  const fit = await page.evaluate(() => {
    const r = document.querySelector(".desk .pl-fit")!.getBoundingClientRect()
    return { x: r.x, y: r.y, w: r.width, h: r.height }
  })
  await page.mouse.click(fit.x + (480 * fit.w) / 1200, fit.y + (940 * fit.h) / 1500)
  await expect(page.getByRole("toolbar", { name: "Edit Text" })).toBeVisible()
  await page.getByRole("button", { name: "Font", exact: true }).click()
  await page.getByLabel("Text style").click()
  await page.getByRole("option", { name: "Body", exact: true }).click()
  await expect(page.locator('.desk [data-el-type="text"] > div')).toHaveCSS("font-size", "32px")
  await openStyleEditor(page, "Body")
  await page.getByRole("complementary").getByLabel("Font", { exact: true }).click()
  await page.getByRole("option", { name: "Space Grotesk", exact: true }).click()
  await expect(page.locator('.desk [data-el-type="text"] > div')).toHaveCSS("font-family", /Space Grotesk/)
})

test("editing a linked text's own font unlinks it, and the style stops pushing", async ({ page }) => {
  await openDesign(page, modernLibrary(), "Styles design")
  await linkHeadlineTo(page, "H1")
  await page.getByLabel("Font").click()
  await page.getByRole("option", { name: "Inter", exact: true }).click()
  await expect(page.getByLabel("Text style")).toContainText("None")
  await expect.poll(async () => headlineZoom(page), { timeout: 10_000 }).toBe(2)
  await openStyleEditor(page, "H1")
  await stepSlider(page, "Size", "ArrowRight", 4)
  await page.waitForTimeout(300)
  expect(await headlineZoom(page)).toBe(2)
})
