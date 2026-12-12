import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const waitForStudio = async (page: import("@playwright/test").Page) => {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("the studio has no accessibility issues", async ({ page }) => {
  await waitForStudio(page)
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations).toEqual([])
})

test("the export dialog has no accessibility issues", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Export", exact: true }).click()
  await expect(page.getByText("Preflight")).toBeVisible()
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations).toEqual([])
})

test("keyboard alone reaches the canvas and edits a field", async ({ page }) => {
  await waitForStudio(page)
  await page.locator(".desk [data-k='headline.lead']").click()
  // Tab moves to the next named field on the canvas, not out of the editor.
  await page.keyboard.press("Tab")
  const next = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    return el ? { k: el.getAttribute("data-k"), label: el.getAttribute("aria-label") } : null
  })
  expect(next?.k).toBeTruthy()
  expect(next?.label).toBeTruthy()
  await page.locator(".desk [data-k='headline.lead']").focus()
  await page.keyboard.press("End")
  await page.keyboard.type(" — now with keyboard")
  await expect(page.locator(".desk [data-k='headline.lead']")).toContainText("now with keyboard")
})

test("the skip link jumps to the canvas", async ({ page }) => {
  await waitForStudio(page)
  await page.keyboard.press("Tab")
  await expect(page.getByRole("link", { name: "Skip to design canvas" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.locator("#design-canvas")).toBeFocused()
})

test("every canvas text field has a spoken name", async ({ page }) => {
  await waitForStudio(page)
  const names = await page.locator(".desk [data-k][contenteditable]").evaluateAll((els) =>
    els.map((el) => el.getAttribute("aria-label")),
  )
  expect(names.length).toBeGreaterThan(0)
  expect(names.every((n) => n && n.length > 0)).toBe(true)
})

test("reduced motion stops the save pulse", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await waitForStudio(page)
  // The pulse only exists on the Saved state, so save first.
  await page.locator("header").getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("Saved", { exact: true })).toBeVisible({ timeout: 5000 })
  const duration = await page.evaluate(() => {
    const el = document.querySelector(".save-pulse i")
    return el ? getComputedStyle(el).animationDuration : "none"
  })
  expect(duration).not.toBe("0.5s")
})
