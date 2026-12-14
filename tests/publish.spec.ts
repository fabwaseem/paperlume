import { expect, test, type Page } from "@playwright/test"
import { createDesign } from "../src/lib/design"
import { bioLinks, ogMetaTags } from "../src/lib/publish"

/**
 * Publishing (Stage 8, Feature 6): a design as a public page with an
 * Open Graph image, and a link-in-bio page from the design's own links.
 */

test("bio links come from the design's own contact and socials, de-duplicated", () => {
  const design = createDesign("editorial", "Waseem")
  design.content.contact.website = "fabwaseem.com"
  design.content.contact.email = "waseem@example.com"
  design.content.socials.github = "fabwaseem"
  design.content.socials.x = "@fabwaseeem"
  const links = bioLinks(design)
  expect(links.map((l) => l.url)).toContain("https://fabwaseem.com")
  expect(links.map((l) => l.url)).toContain("https://github.com/fabwaseem")
  expect(links.map((l) => l.url)).toContain("https://x.com/fabwaseeem")
  expect(links.map((l) => l.url)).toContain("mailto:waseem@example.com")
  expect(new Set(links.map((l) => l.url)).size).toBe(links.length)
})

test("the OG tags carry title, description, page and image", () => {
  const design = createDesign("editorial", "Bakery launch")
  const tags = ogMetaTags(design, "https://example.com/page", "https://example.com/og.png")
  expect(tags).toContain('property="og:title" content="Bakery launch"')
  expect(tags).toContain('property="og:image" content="https://example.com/og.png"')
  expect(tags).toContain('name="twitter:card" content="summary_large_image"')
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("publish a public page and a bio page, and download the OG image", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Share", exact: true }).click()
  const panel = page.locator("aside")

  await panel.getByRole("button", { name: "Copy public page link" }).click()
  const pageLink = await panel.getByLabel("Public page").inputValue()
  expect(pageLink).toContain("#/page/")
  await page.goto(pageLink)
  await expect(page.getByRole("heading", { name: "My first flyer" })).toBeVisible()
  await page.goto("/")
  await waitForStudio(page)

  await page.getByRole("button", { name: "Share", exact: true }).click()
  await panel.getByRole("button", { name: "Copy link-in-bio link" }).click()
  const bioLink = await panel.getByLabel("Link in bio").inputValue()
  expect(bioLink).toContain("#/bio/")
  await page.goto(bioLink)
  await expect(page.getByText("Waseem Anjum")).toBeVisible()

  await page.goto("/")
  await waitForStudio(page)
  await page.getByRole("button", { name: "Share", exact: true }).click()
  const download = page.waitForEvent("download")
  await panel.getByRole("button", { name: "Download OG image" }).click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/og.*\.png$/)
  await expect(panel.getByLabel("Open Graph tags")).toBeVisible()
})
