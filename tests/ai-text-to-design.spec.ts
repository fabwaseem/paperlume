import { expect, test, type Page } from "@playwright/test"
import { demoProvider, type TextToDesignResult } from "../src/lib/ai"
import { applyBrief, describeToDesign, matchTemplate, sanitizeBrief } from "../src/lib/ai-text-to-design"
import { createDesign } from "../src/lib/design"

/**
 * Text to design (Stage 5): describe a flyer and get a filled template
 * with content, palette and fonts. The template is picked from the
 * words in the description, and the palette and fonts are checked
 * before they touch the design.
 */

const BRIEF: TextToDesignResult = {
  kind: "flyer",
  headline: "Fresh bakes, every morning.",
  lede: "Warm bread, real butter, and a queue worth joining.",
  cta: "Come by today",
  palette: { accent: "#b45309", accent2: "#fde68a", paper: "#fdf8ef", ink: "#24170b" },
  headingFont: "urbanist",
  bodyFont: "urbanist",
}

test("a bakery description matches a flyer template", async () => {
  const { brief, template } = await describeToDesign("a flyer for a bakery", demoProvider)
  expect(brief.headline).toBe("Fresh bakes, every morning.")
  expect(template.kind).toBe("flyer")
  expect(matchTemplate(BRIEF, "a flyer for a bakery").kind).toBe("flyer")
})

test("a bad colour or font never reaches the design", () => {
  const clean = sanitizeBrief({
    ...BRIEF,
    kind: "poster",
    palette: { accent: "not a colour", accent2: "#zzz", paper: "#ffffff", ink: "#111111" },
    headingFont: "no-such-font",
    bodyFont: "also-not-a-font",
  })
  expect(clean.kind).toBe("flyer")
  expect(clean.palette.accent).toBe("#65a30d")
  expect(clean.palette.accent2).toBe("#bef264")
  expect(clean.headingFont).toBe("urbanist")
  expect(clean.bodyFont).toBe("urbanist")
})

test("applying a brief fills the design's words, colours and fonts", () => {
  const d = createDesign("editorial")
  applyBrief(d, BRIEF)
  expect(d.content.headline.lead).toBe("Fresh bakes, every morning.")
  expect(d.content.lede).toBe("Warm bread, real butter, and a queue worth joining.")
  expect(d.content.cta.title).toBe("Come by today")
  expect(d.style.accent).toBe("#b45309")
  expect(d.style.paper).toBe("#fdf8ef")
  expect(d.style.headingFont).toBe("urbanist")
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

test("describing a bakery flyer previews it, and creating it opens the design", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Smart help", exact: true }).click()
  await page.getByRole("button", { name: "Text to design", exact: true }).click()
  await page.getByLabel("Describe a design").fill("a flyer for a bakery")
  await page.getByRole("button", { name: "Make a design", exact: true }).click()
  await expect(page.getByText("Fresh bakes, every morning.")).toBeVisible()
  await expect(page.getByText(/^Template:/)).toBeVisible()
  await page.getByRole("button", { name: "Create this design", exact: true }).click()
  await expect(page.getByText("Design created. Undo brings back the template's own words.")).toBeVisible()
  await expect(page.locator("#design-canvas").getByText("Fresh bakes, every morning.")).toBeVisible()
})
