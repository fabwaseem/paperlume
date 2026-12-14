import { expect, test, type Page } from "@playwright/test"
import { ONBOARDING_CHOICES, startDesign } from "../src/lib/onboarding"
import { TEMPLATES } from "../src/templates/registry"

/**
 * Onboarding (Stage 9, Growth): what are you making, and your name,
 * and the right template opens with the name already in it.
 */

test("every choice opens a real template", () => {
  expect(ONBOARDING_CHOICES.length).toBeGreaterThanOrEqual(6)
  for (const choice of ONBOARDING_CHOICES) {
    expect(TEMPLATES.some((t) => t.id === choice.templateId)).toBe(true)
  }
})

test("the name is filled into the design before a word is typed", () => {
  const design = startDesign("menu", "Sunrise Bakery")
  expect(design.templateId).toBe("menu")
  expect(design.content.brand.name).toBe("Sunrise Bakery")
  expect(design.name).toContain("Sunrise Bakery")
  const anonymous = startDesign("flyer", "  ")
  expect(anonymous.content.brand.name).not.toBe("")
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("the welcome card starts a named design and then stays out of the way", async ({ page }) => {
  await waitForStudio(page)
  const panel = page.locator("aside")
  await expect(panel.getByText("What are you making?")).toBeVisible()

  await panel.getByRole("group", { name: "What are you making" }).getByRole("button", { name: "A menu" }).click()
  await panel.getByLabel("Your name or business").fill("Sunrise Bakery")
  await panel.getByRole("button", { name: "Start designing" }).click()
  await expect(panel.getByText("What are you making?")).toHaveCount(0)
  await expect(page.getByText("Sunrise Bakery").first()).toBeVisible()

  await page.reload()
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  await expect(panel.getByText("What are you making?")).toHaveCount(0)
  await panel.getByRole("button", { name: "Help me start something" }).click()
  await expect(panel.getByText("What are you making?")).toBeVisible()
})
