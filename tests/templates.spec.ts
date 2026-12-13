import { expect, test, type Page } from "@playwright/test"
import { createDesign, isSampleContent, SAMPLE_CONTENT } from "@/lib/design"
import { applyPageResize } from "@/lib/elements"
import { categoriesInUse, getTemplate, searchTemplates, templatesOfCategory, TEMPLATES } from "@/templates/registry"
import { isNewTemplate } from "@/templates/types"
import { cloneTree } from "@/templates/tree"

/**
 * Template system v2: templates as element trees, with categories, tags,
 * search, a "new" badge and favourites.
 */

test("every template declares a category, tags, and either a component or a tree", () => {
  for (const t of TEMPLATES) {
    expect(t.category, `${t.id} category`).toBeTruthy()
    expect(t.tags.length, `${t.id} tags`).toBeGreaterThan(0)
    expect(Boolean(t.Component) !== Boolean(t.tree), `${t.id} has exactly one of Component/tree`).toBe(true)
  }
})

test("search matches names, descriptions, tags and categories", () => {
  expect(searchTemplates("").length).toBe(TEMPLATES.length)
  expect(searchTemplates("checklist").map((t) => t.id)).toContain("post-checklist")
  expect(searchTemplates("typography").map((t) => t.id)).toContain("post-quote")
  expect(searchTemplates("general").length).toBe(templatesOfCategory("general").length)
  expect(searchTemplates("restaurant").map((t) => t.id)).toEqual([
    "bistro",
    "daily-special",
    "menu",
    "brunch-menu",
    "pizza-night",
    "dessert-special",
    "happy-hour",
    "catering",
    "food-truck",
    "lunch-deal",
    "chef-special",
    "coffee-day",
    "todays-special",
  ])
  expect(searchTemplates("zzz-no-such-tag")).toHaveLength(0)
})

test("categories list only packs with templates", () => {
  expect(categoriesInUse().map((c) => c.id)).toEqual([
    "general",
    "bulk",
    "restaurant",
    "real-estate",
    "fitness",
    "events",
    "education",
    "retail",
    "saas",
    "creator",
    "wedding",
    "nonprofit",
    "seasonal",
  ])
  expect(templatesOfCategory("general").length).toBe(21)
  expect(templatesOfCategory("restaurant").map((t) => t.id)).toEqual([
    "bistro",
    "daily-special",
    "menu",
    "brunch-menu",
    "pizza-night",
    "dessert-special",
    "happy-hour",
    "catering",
    "food-truck",
    "lunch-deal",
    "chef-special",
    "coffee-day",
    "todays-special",
  ])
  expect(templatesOfCategory("seasonal").map((t) => t.id)).toEqual([
    "black-friday",
    "halloween",
    "back-to-school",
    "new-year",
    "valentines",
    "ramadan",
    "eid",
    "holi",
    "st-patricks",
    "mothers-day",
    "fathers-day",
    "summer-sale",
    "diwali",
    "thanksgiving",
    "cyber-monday",
    "christmas",
  ])
})

test("a template is new for 30 days after it was added", () => {
  const studio = getTemplate("studio")
  expect(studio.addedAt).toBeTruthy()
  expect(isNewTemplate(studio, Date.parse("2026-12-20"))).toBe(true)
  expect(isNewTemplate(studio, Date.parse("2027-02-01"))).toBe(false)
  expect(isNewTemplate(getTemplate("editorial"))).toBe(false)
})

test("a tree template materialises into the design and survives a resize", () => {
  const d = createDesign("studio")
  expect(d.elements.length).toBeGreaterThan(5)
  expect(d.elements.every((el) => el.fromTemplate)).toBe(true)
  // The headline is bound to the design's own words.
  const lead = d.elements.find((el) => el.binding === "headline.lead")
  expect(lead).toBeTruthy()
  // Cloning gives fresh ids: two designs from one tree never share one.
  const again = createDesign("studio")
  expect(new Set([...d.elements, ...again.elements].map((el) => el.id)).size).toBe(d.elements.length + again.elements.length)
  // A tree keeps its shape when the page changes size: the call to action
  // pinned to the bottom moves down with the taller page.
  const resized = applyPageResize(cloneTree(getTemplate("studio").tree!), 1200, 1500, 1200, 1697)
  const resizedCta = resized.find((el) => el.binding === "cta.button")
  expect(resizedCta!.y).toBeGreaterThan(d.elements.find((el) => el.binding === "cta.button")!.y)
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("picking a tree template shows its words, and the new badge shows", async ({ page }) => {
  await waitForStudio(page)
  await page.getByTitle("Templates (1)").click()
  const aside = page.locator("aside")
  await expect(aside.getByText("New", { exact: true }).first()).toBeVisible()
  await aside.getByRole("button", { name: /^Studio/ }).first().click()
  await expect(page.locator(".desk [data-template='studio']")).toBeVisible()
  await expect(page.locator(".desk").getByText("Software that does real work.").first()).toBeVisible()
})

test("favourites stick: starring a template filters to it, and it survives a reload", async ({ page }) => {
  await waitForStudio(page)
  await page.getByTitle("Templates (1)").click()
  const aside = page.locator("aside")
  await aside.getByRole("button", { name: "Save Editorial to favourites" }).click()
  await aside.getByRole("button", { name: "Favourites", exact: true }).click()
  await expect(aside.getByRole("button", { name: /^Editorial/ }).first()).toBeVisible()
  await expect(aside.getByRole("button", { name: /^Bento/ })).toHaveCount(0)
  await page.reload()
  await waitForStudio(page)
  await page.getByTitle("Templates (1)").click()
  await page.locator("aside").getByRole("button", { name: "Favourites", exact: true }).click()
  await expect(page.locator("aside").getByRole("button", { name: /^Editorial/ }).first()).toBeVisible()
})

test("search by tag finds the template", async ({ page }) => {
  await waitForStudio(page)
  await page.getByTitle("Templates (1)").click()
  const aside = page.locator("aside")
  await aside.getByPlaceholder("Search templates, tags, packs").fill("typography")
  await expect(aside.getByRole("button", { name: /^Statement/ }).first()).toBeVisible()
  await expect(aside.getByRole("button", { name: /^Bento/ })).toHaveCount(0)
})

test("an industry template brings its own sample words on a fresh design", () => {
  const d = createDesign("bistro")
  expect(d.content.headline.lead).toBe("Dinner, the way")
  expect(d.content.brand.name).toBe("Olive & Ember")
  expect(d.content.areas[0].items[0].name).toBe("Charred hummus")
  // A template without sample words keeps the shared sample copy.
  const plain = createDesign("studio")
  expect(plain.content.headline.lead).not.toBe("Dinner, the way")
})

test("sample words give way to the next template's sample, your own words never do", () => {
  const samples = TEMPLATES.map((t) => t.sampleContent)
  expect(isSampleContent(SAMPLE_CONTENT, samples)).toBe(true)
  expect(isSampleContent(createDesign("bistro").content, samples)).toBe(true)
  const edited = createDesign("bistro")
  edited.content.headline.lead = "My own headline"
  expect(isSampleContent(edited.content, samples)).toBe(false)
})

test("switching industry templates swaps in the new template's own words", async ({ page }) => {
  await waitForStudio(page)
  await page.getByTitle("Templates (1)").click()
  const aside = page.locator("aside")
  await aside.getByRole("button", { name: "Restaurant", exact: true }).click()
  await aside.getByRole("button", { name: /^Bistro/ }).first().click()
  await expect(page.locator(".desk").getByText("Dinner, the way").first()).toBeVisible()
  await page.getByTitle("Templates (1)").click()
  await aside.getByRole("button", { name: "Retail", exact: true }).click()
  await aside.getByRole("button", { name: /^Winter Sale/ }).first().click()
  await expect(page.locator(".desk").getByText("Warm up,").first()).toBeVisible()
  await expect(page.locator(".desk").getByText("Dinner, the way")).toHaveCount(0)
})

test("picking an industry template shows its own words in the editor", async ({ page }) => {
  await waitForStudio(page)
  await page.getByTitle("Templates (1)").click()
  const aside = page.locator("aside")
  await aside.getByRole("button", { name: "Restaurant", exact: true }).click()
  await aside.getByRole("button", { name: /^Bistro/ }).first().click()
  await expect(page.locator(".desk").getByText("Dinner, the way").first()).toBeVisible()
  await expect(page.locator(".desk").getByText("Charred hummus").first()).toBeVisible()
})
