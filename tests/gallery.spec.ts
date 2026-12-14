import { expect, test } from "@playwright/test"
import { editorLink, USE_CASES, findUseCase } from "../src/lib/gallery"
import { TEMPLATES } from "../src/templates/registry"

/**
 * The public gallery and SEO pages (Stage 9, Growth): one page per
 * use case, each opening the right templates in the editor.
 */

test("every use case points at real templates", () => {
  expect(USE_CASES.length).toBeGreaterThanOrEqual(10)
  for (const u of USE_CASES) {
    expect(u.title).toMatch(/^Free .+ maker$/)
    for (const id of u.templateIds) expect(TEMPLATES.some((t) => t.id === id)).toBe(true)
  }
  expect(findUseCase("gym-flyer")?.title).toBe("Free gym flyer maker")
  expect(editorLink("gym-offer")).toBe("/?template=gym-offer")
})

test("the gallery lists use cases and links into the editor", async ({ page }) => {
  await page.goto("/templates")
  await expect(page.getByRole("heading", { name: "Free templates that look designed" })).toBeVisible()
  await expect(page.getByRole("link", { name: "gym flyer", exact: true })).toBeVisible()
  await expect(page).toHaveTitle(/Free design templates/)
})

test("a use-case page carries its own title and opens the editor", async ({ page }) => {
  await page.goto("/maker/gym-flyer")
  await expect(page).toHaveTitle(/Free gym flyer maker/)
  await expect(page.getByRole("heading", { name: "Free gym flyer maker" })).toBeVisible()
  const first = page.getByRole("link", { name: /Use this template/ }).first()
  await expect(first).toHaveAttribute("href", /\?template=/)
  await first.click()
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
})

test("the sitemap lists the gallery and every use case", async ({ request }) => {
  const res = await request.get("/sitemap.xml")
  expect(res.ok()).toBe(true)
  const body = await res.text()
  expect(body).toContain("/templates")
  expect(body).toContain("/maker/gym-flyer")
  expect(body).toContain("/maker/wedding-invitation")
})
