import { expect, test, type Page } from "@playwright/test"
import { FORMATS } from "@/lib/formats"
import { KINDS, templateFormats, type Kind } from "@/templates/types"
import { TEMPLATES, templatesOf } from "@/templates/registry"

/**
 * Visual regression: every template at every size its kind allows, through
 * the real editor (switch template, switch size, photograph the canvas).
 * 618 combinations in total (each template at the sizes it is built for).
 *
 * Google Fonts are blocked here on purpose: the sandbox has no route to
 * them, and a baseline made with fallback type must match a run made with
 * real type. These shots assert layout and composition, not typography.
 * Baselines live in tests/visual.spec.ts-snapshots/ and are committed;
 * regenerate them with `playwright test tests/visual.spec.ts
 * --update-snapshots` after an intentional visual change, and look at the
 * new shots before committing them.
 */

test.use({ viewport: { width: 1440, height: 900 } })
test.setTimeout(1_200_000)

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

async function waitForStudio(page: Page) {
  await page.route("**/fonts.googleapis.com/**", (route) => route.abort())
  await page.route("**/fonts.gstatic.com/**", (route) => route.abort())
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  // The first-run hint floats over the canvas; dismiss it once.
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

async function pickTemplate(page: Page, name: string) {
  await page.getByTitle("Templates (1)").click()
  // Cards live inside the kind sections; the category chips above them
  // share names with templates ("Events" vs "Event"), so scope to sections.
  await page
    .locator("aside section")
    .getByRole("button", { name: new RegExp(`^${escapeRegExp(name)}`) })
    .first()
    .click()
}

async function pickFormat(page: Page, label: string) {
  await page.getByTitle("Size (6)").click()
  // "Business card" must not pick "Business card (portrait)", which starts the same way.
  const card = page.locator("aside").getByRole("button", { name: new RegExp(`^${escapeRegExp(label)}(?! \\()`) }).first()
  await card.click()
  await expect(card).toHaveAttribute("aria-pressed", "true", { timeout: 5000 })
}

async function shoot(page: Page, templateId: string, formatId: string) {
  const canvas = page.locator(".desk [data-template]")
  await expect(canvas).toBeVisible({ timeout: 5000 })
  // The fit recalculates on resize; let it settle.
  await page.waitForTimeout(400)
  await expect(canvas).toHaveScreenshot(`${templateId}--${formatId}.png`, { animations: "disabled", caret: "hide" })
}

for (const kind of Object.keys(KINDS) as Kind[]) {
  test(`every ${kind} template at every ${kind} size`, async ({ page }) => {
    await waitForStudio(page)
    for (const t of templatesOf(kind)) {
      await pickTemplate(page, t.name)
      for (const formatId of templateFormats(t)) {
        const format = FORMATS.find((f) => f.id === formatId)!
        await pickFormat(page, format.label)
        await shoot(page, t.id, format.id)
      }
    }
    // The loop above proves the count; keep it visible in the output.
    expect(templatesOf(kind).length).toBeGreaterThan(0)
  })
}

test("the catalogue is fully covered", () => {
  const combos = TEMPLATES.reduce((n, t) => n + templateFormats(t).length, 0)
  expect(TEMPLATES.length).toBe(164)
  expect(combos).toBe(618)
})
