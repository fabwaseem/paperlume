import { expect, test, type Page } from "@playwright/test"
import { isRtl, LANGUAGES, LOCALISED_SAMPLE, STRINGS, translate } from "../src/lib/i18n"

/**
 * Languages (Stage 9, Growth): the app in 11 languages, right-to-left
 * where the language reads that way, with localised starter words.
 */

test("eleven languages, every one with every string", () => {
  expect(LANGUAGES.length).toBeGreaterThanOrEqual(10)
  const keys = Object.keys(STRINGS.en)
  for (const lang of LANGUAGES) {
    expect(Object.keys(STRINGS[lang.id]).sort()).toEqual([...keys].sort())
    for (const key of keys) expect(STRINGS[lang.id][key as keyof typeof STRINGS.en].length).toBeGreaterThan(0)
  }
})

test("translations and direction follow the language", () => {
  expect(translate("es", "tab.templates")).toBe("Plantillas")
  expect(translate("ur", "save")).toBe("محفوظ کریں")
  expect(isRtl("ar")).toBe(true)
  expect(isRtl("ur")).toBe(true)
  expect(isRtl("es")).toBe(false)
  for (const lang of LANGUAGES.filter((l) => l.id !== "en")) {
    expect(LOCALISED_SAMPLE[lang.id]?.headline?.lead).toBeTruthy()
  }
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("switching language re-labels the studio and flips direction for Urdu", async ({ page }) => {
  await waitForStudio(page)
  await page.getByLabel("Language", { exact: true }).selectOption("es")
  await expect(page.getByRole("button", { name: "Plantillas" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Publicar" })).toBeVisible()

  await page.getByLabel("Idioma", { exact: true }).selectOption("ur")
  await expect(page.getByRole("button", { name: "ٹیمپلیٹس" })).toBeVisible()
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  await expect(page.locator("html")).toHaveAttribute("lang", "ur")

  await page.reload()
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  await expect(page.getByRole("button", { name: "ٹیمپلیٹس" })).toBeVisible()
})
