import { expect, test, type Page } from "@playwright/test"
import { fontDefFromMeta, searchGoogleFonts, type GoogleFontMeta } from "../src/lib/google-fonts"
import { familyNameFromFile } from "../src/lib/font-library"
import { otfSettings, variationSettings } from "../src/lib/fonts"

/**
 * Fonts (Stage 3, Feature 2): uploaded fonts stored in the browser, the
 * full Google Fonts catalogue searched in the app, variable font axes
 * and OpenType features on template and free text.
 */

test("fontDefFromMeta builds the css2 axis spec from the variants", () => {
  const def = fontDefFromMeta({
    id: "roboto",
    family: "Roboto",
    variants: ["100", "regular", "700", "italic", "700italic"],
    subsets: ["latin"],
    category: "sans-serif",
  })
  expect(def.id).toBe("gf:roboto")
  expect(def.family).toBe("Roboto")
  expect(def.category).toBe("Sans")
  expect(def.weights).toEqual([100, 400, 700])
  expect(def.axes).toBe("ital,wght@0,100;0,400;0,700;1,100;1,400;1,700")
})

test("fontDefFromMeta falls back to 400 when a font ships no weights", () => {
  const def = fontDefFromMeta({ id: "x", family: "X", variants: [], subsets: [], category: "display" })
  expect(def.weights).toEqual([400])
  expect(def.axes).toBe("wght@400")
})

test("searchGoogleFonts matches by family name, most popular first", () => {
  const list = [
    { id: "roboto", family: "Roboto", variants: [], subsets: [], category: "sans-serif" },
    { id: "roboto-flex", family: "Roboto Flex", variants: [], subsets: [], category: "sans-serif" },
    { id: "inter", family: "Inter", variants: [], subsets: [], category: "sans-serif" },
  ] as GoogleFontMeta[]
  expect(searchGoogleFonts(list, "rob").map((f) => f.family)).toEqual(["Roboto", "Roboto Flex"])
  expect(searchGoogleFonts(list, "").length).toBe(3)
  expect(searchGoogleFonts(list, "zzz")).toEqual([])
})

test("familyNameFromFile turns a file name into a family name", () => {
  expect(familyNameFromFile("DejaVuSans.ttf")).toBe("DejaVuSans")
  expect(familyNameFromFile("my-cool-font_v2.woff2")).toBe("my cool font v2")
})

test("variationSettings and otfSettings only write what is set", () => {
  expect(variationSettings(undefined)).toBeUndefined()
  expect(variationSettings({})).toBeUndefined()
  expect(variationSettings({ opsz: 48 })).toBe('"opsz" 48')
  expect(variationSettings({ opsz: 48, wdth: 100 })).toBe('"opsz" 48, "wdth" 100')
  expect(otfSettings(undefined)).toBeUndefined()
  expect(otfSettings({})).toBeUndefined()
  expect(otfSettings({ smcp: true, tnum: true })).toBe('"smcp" 1, "tnum" 1')
  expect(otfSettings({ liga: false })).toBe('"liga" 0')
  expect(otfSettings({ liga: true })).toBeUndefined()
})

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

async function openStylePanel(page: Page) {
  await page.getByRole("button", { name: "Style", exact: true }).click()
  await expect(page.getByRole("button", { name: "Headings", exact: true })).toBeVisible()
}

/** The headline's computed font-family, polled until the style lands. */
async function headlineFont(page: Page) {
  return page.evaluate(() => getComputedStyle(document.querySelector('[data-k="headline.lead"]')!).fontFamily)
}

/** A Modern design whose headings are Fraunces, which has an optical-size axis. */
function modernLibrary() {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "fonts-1",
        name: "Fonts design",
        templateId: "modern",
        format: "flyer-4x5",
        style: { headingFont: "fraunces" },
        content: {},
        hidden: [],
        elements: [],
        updatedAt: Date.now(),
      },
    ],
    currentId: "fonts-1",
  })
}

async function openSeed(page: Page) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", modernLibrary())
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Fonts design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
}

/** Presses a key on a slider that many times. */
async function stepSlider(page: Page, name: string, key: string, times: number) {
  const slider = page.getByRole("slider", { name })
  await slider.focus()
  for (let i = 0; i < times; i++) await page.keyboard.press(key)
}

test("an uploaded font is saved and can be picked as the heading font", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await openStylePanel(page)
  await page.setInputFiles('input[aria-label="Upload a font file"]', "tests/fixtures/DejaVuSans.ttf")
  await expect(page.getByText("DejaVuSans", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Headings", exact: true }).click()
  await page.getByRole("option", { name: "DejaVuSans" }).click()
  await expect.poll(async () => headlineFont(page), { timeout: 10_000 }).toContain("DejaVuSans")
})

test("the Google Fonts browser adds a catalogue font as the heading font", async ({ page }) => {
  await page.route("https://gwfh.mranftl.com/api/fonts", async (route) => {
    await route.fulfill({
      json: [
        { id: "roboto", family: "Roboto", variants: ["regular", "700"], subsets: ["latin"], category: "sans-serif" },
        { id: "inter", family: "Inter", variants: ["regular"], subsets: ["latin"], category: "sans-serif" },
      ],
    })
  })
  await page.route("https://fonts.googleapis.com/css2**", async (route) => {
    await route.fulfill({ contentType: "text/css", body: "" })
  })
  await page.goto("/")
  await waitForStudio(page)
  await openStylePanel(page)
  await page.getByRole("button", { name: "Browse all Google Fonts" }).click()
  await expect(page.getByLabel("Search fonts")).toBeVisible()
  await page.getByLabel("Search fonts").fill("rob")
  await expect(page.locator("li", { hasText: "Roboto" })).toBeVisible()
  await page.locator("li", { hasText: "Roboto" }).getByRole("button", { name: "Headings" }).click()
  await expect.poll(async () => headlineFont(page), { timeout: 10_000 }).toContain("Roboto")
})

test("a variable axis slides the headline's optical size", async ({ page }) => {
  await openSeed(page)
  await page.getByLabel("Headline", { exact: true }).click()
  await expect(page.getByRole("toolbar", { name: "Edit Headline" })).toBeVisible()
  await page.getByRole("button", { name: "All style options" }).click()
  const slider = page.getByRole("slider", { name: "Optical size" })
  await expect(slider).toBeVisible()
  await stepSlider(page, "Optical size", "ArrowRight", 2)
  await expect(page.locator('[data-k="headline.lead"]').first()).toHaveCSS("font-variation-settings", /"opsz" 16/)
})

test("small caps writes the OpenType feature on the headline", async ({ page }) => {
  await openSeed(page)
  await page.getByLabel("Headline", { exact: true }).click()
  await expect(page.getByRole("toolbar", { name: "Edit Headline" })).toBeVisible()
  await page.getByRole("button", { name: "All style options" }).click()
  await page.getByRole("switch", { name: "Small caps" }).click()
  await expect(page.locator('[data-k="headline.lead"]').first()).toHaveCSS("font-feature-settings", /"smcp"/)
})

test("a free text element takes a font from its toolbar", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(
    page,
    "paperlume",
    JSON.stringify({
      version: 1,
      designs: [
        {
          id: "fonts-2",
          name: "Free font design",
          templateId: "blank",
          format: "flyer-4x5",
          style: {},
          content: {},
          hidden: [],
          elements: [{ id: "el-text-1", name: "Text", type: "text", text: "Hello", x: 240, y: 900, w: 480, h: 80, style: { size: 48 } }],
          updatedAt: Date.now(),
        },
      ],
      currentId: "fonts-2",
    }),
  )
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Free font design" }).locator("button").first().click()
  const fit = await page.evaluate(() => {
    const r = document.querySelector(".desk .pl-fit")!.getBoundingClientRect()
    return { x: r.x, y: r.y, w: r.width, h: r.height }
  })
  await page.mouse.click(fit.x + (480 * fit.w) / 1200, fit.y + (940 * fit.h) / 1500)
  await expect(page.getByRole("toolbar", { name: "Edit Text" })).toBeVisible()
  await page.getByRole("button", { name: "Font", exact: true }).click()
  await page.getByLabel("Text font").click()
  await page.getByRole("option", { name: "Inter" }).click()
  await expect(page.locator('.desk [data-el-type="text"] > div')).toHaveCSS("font-family", /Inter/)
})
