import { expect, test, type Page } from "@playwright/test"
import { enforceGovernance, useGovernance } from "../src/lib/governance"
import { createDesign } from "../src/lib/design"

/**
 * Brand governance (Stage 10, Teams and enterprise): locked
 * templates with editable regions, held in the editor's update path.
 */

test("locked regions hold; editable regions pass; template switches are exempt", () => {
  useGovernance.getState().savePolicy({
    templateId: "editorial",
    lockedFields: ["headline.lead", "brand.name"],
    styleLocked: true,
    elementsLocked: true,
    note: "Legal wording.",
  })
  const before = createDesign("editorial", "Governed")
  const next = structuredClone(before)
  next.content.headline.lead = "Changed!"
  next.content.lede = "A new intro is fine."
  next.style.accent = "#000000"
  next.elements = [...next.elements, { ...next.elements[0], id: "extra" } as never]

  const reverted = enforceGovernance(before, next)
  expect(reverted).toContain("headline.lead")
  expect(reverted).toContain("style")
  expect(reverted).toContain("elements")
  expect(next.content.headline.lead).toBe(before.content.headline.lead)
  expect(next.content.lede).toBe("A new intro is fine.")
  expect(next.style.accent).toBe(before.style.accent)
  expect(next.elements).toHaveLength(before.elements.length)

  // Switching templates brings its own words legitimately.
  const switched = structuredClone(before)
  switched.templateId = "sale"
  switched.content.headline.lead = "Sale words"
  expect(enforceGovernance(before, switched)).toEqual([])
  expect(switched.content.headline.lead).toBe("Sale words")

  useGovernance.getState().removePolicy("editorial")
  const free = structuredClone(before)
  free.content.headline.lead = "Free again"
  expect(enforceGovernance(before, free)).toEqual([])
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("lock the headline and watch the editor hold it", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Platform", exact: true }).click()
  const panel = page.locator("aside")
  await panel.getByRole("button", { name: /Brand governance/ }).click()

  // The open design starts on Editorial; lock its headline.
  await panel.getByRole("button", { name: "Headline", exact: true }).click()
  await panel.getByRole("button", { name: "Save policy" }).click()
  await expect(page.getByText(/Governance saved/)).toBeVisible()
  await expect(panel.getByText(/1 locked field/).first()).toBeVisible()

  // Editing the locked headline in Content is reverted and named.
  await page.getByRole("button", { name: "Content", exact: true }).click()
  const headline = panel.getByLabel("First part")
  const original = await headline.inputValue()
  await headline.fill("Trying to change legal wording")
  await expect(page.getByText(/Locked by brand governance: Headline/)).toBeVisible()
  await expect(headline).toHaveValue(original)

  // The intro is an editable region and changes freely.
  const intro = panel.getByLabel("Intro paragraph")
  await intro.fill("A brand-new intro the team wrote.")
  await expect(intro).toHaveValue("A brand-new intro the team wrote.")
})
