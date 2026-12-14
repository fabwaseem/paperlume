import { expect, test, type Page } from "@playwright/test"
import { createDesign } from "../src/lib/design"
import { decodeShare, embedCode, encodeShare, parseShareHash } from "../src/lib/share"

/**
 * Share links (Stage 8, Feature 2): the design rides in the link
 * itself, deflated into the address hash. View is read-only, copy
 * hands over an editable design, template starts fresh, embed is the
 * design alone for an iframe.
 */

test("a share payload round-trips, and a damaged one reads as null", () => {
  const design = createDesign("editorial", "Shared flyer")
  const encoded = encodeShare({ v: 1, mode: "view", design, by: "Waseem", at: 1 })
  const back = decodeShare(encoded)
  expect(back?.mode).toBe("view")
  expect(back?.by).toBe("Waseem")
  expect(back?.design?.name).toBe("Shared flyer")
  expect(back?.design?.content.headline.lead).toBe(design.content.headline.lead)
  expect(decodeShare("not-a-payload")).toBeNull()
  expect(parseShareHash("#/view/" + encoded)?.mode).toBe("view")
  // The mode in the address wins, so view can be re-aimed at embed.
  expect(parseShareHash("#/embed/" + encoded)?.mode).toBe("embed")
  expect(parseShareHash("#/auth/abc")).toBeNull()
})

test("the embed code is an iframe pointing at an embed link", () => {
  // embedCode reads the current address for its base; in Node there is
  // none, so this checks the shape through a stubbed location.
  const g = globalThis as { location?: { origin: string; pathname: string } }
  g.location = { origin: "https://paperlume.example", pathname: "/" }
  try {
    const code = embedCode(createDesign("editorial", "Bakery"))
    expect(code).toContain("<iframe")
    expect(code).toContain("https://paperlume.example/#\/embed\/")
    expect(code).toContain('title="Bakery"')
  } finally {
    delete g.location
  }
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("a view-only link opens read-only, and make a copy hands over an editable design", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Share", exact: true }).click()
  await page.getByRole("button", { name: "Copy view-only link" }).click()
  const link = await page.locator("aside").getByLabel("Link").inputValue()
  expect(link).toContain("#/view/")

  await page.goto(link)
  await expect(page.getByText(/view only/)).toBeVisible()
  await expect(page.getByRole("heading", { name: "My first flyer" })).toBeVisible()
  // No editor chrome on the shared page.
  await expect(page.getByRole("button", { name: "Templates", exact: true })).toHaveCount(0)

  await page.getByRole("button", { name: "Make a copy" }).click()
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  await expect(page.locator("header").getByText("My first flyer")).toBeVisible()
})

test("a template link starts a fresh design, and an embed link shows the design alone", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Share", exact: true }).click()
  await page.getByRole("button", { name: "Copy link to this template" }).click()
  const template = await page.locator("aside").getByLabel("Link").inputValue()
  expect(template).toContain("#/template/")
  await page.goto(template)
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })

  await page.getByRole("button", { name: "Share", exact: true }).click()
  await page.getByRole("button", { name: "Copy embed code" }).click()
  const code = await page.locator("aside").getByLabel("Embed code").inputValue()
  const src = code.match(/src="([^"]+)"/)?.[1] ?? ""
  expect(src).toContain("#/embed/")
  await page.goto(src)
  await expect(page.getByRole("img", { name: /./ }).first()).toBeVisible()
  await expect(page.getByRole("button", { name: "Make a copy" })).toHaveCount(0)
})

test("a damaged share link says so and offers the editor", async ({ page }) => {
  await page.goto("/#/view/AAAAbbbbCCCC")
  await expect(page.getByText(/share link looks damaged/)).toBeVisible()
  await page.getByRole("button", { name: "Open Paperlume" }).click()
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
})
