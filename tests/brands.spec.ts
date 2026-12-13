import { expect, test, type Page } from "@playwright/test"

/**
 * Brand kits (Stage 3, Feature 10): multiple kits with logos, colours,
 * fonts, voice notes and handles, kept in this browser.
 */

function library() {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "br-1",
        name: "Brand design",
        templateId: "modern",
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements: [],
        updatedAt: Date.now(),
      },
    ],
    currentId: "br-1",
  })
}

async function idbPut(page: Page, key: string, value: string): Promise<void> {
  await page.evaluate(async ([k, v]) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open("paperlume")
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
    await new Promise<void>((resolve, reject) => {
      const req = db.transaction("kv", "readwrite").objectStore("kv").put(v, k)
      req.onsuccess = () => resolve()
      req.onerror = () => reject(req.error)
    })
    db.close()
  }, [key, value] as const)
}

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

async function openBrand(page: Page) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", library())
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Brand design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Brand", exact: true }).click()
  await expect(page.getByRole("button", { name: "Create kit" })).toBeVisible()
}

async function createKit(page: Page, name: string) {
  await page.getByLabel("New kit name").fill(name)
  await page.getByRole("button", { name: "Create kit" }).click()
  await expect(page.getByLabel("Kit name", { exact: true })).toHaveValue(name)
}

test("a brand kit can be created, and its voice and handles are kept", async ({ page }) => {
  await openBrand(page)
  await expect(page.getByText("No brand kit yet. Create one and it will remember your logos, colours, fonts and voice, starting from this design.")).toBeVisible()
  await createKit(page, "Acme")
  await page.getByLabel("Voice notes").fill("Short, warm, plain words.")
  await page.getByRole("complementary").getByLabel("Website").fill("acme.example")
  await page.getByRole("complementary").getByLabel("Email").fill("hello@acme.example")

  // A reload keeps the kit: it lives in this browser.
  await page.reload()
  await waitForStudio(page)
  await idbPut(page, "paperlume", library())
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Brand design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Brand", exact: true }).click()
  await expect(page.getByRole("button", { name: "Acme", exact: true })).toBeVisible()
  await expect(page.getByLabel("Kit name", { exact: true })).toHaveValue("Acme")
  await expect(page.getByLabel("Voice notes")).toHaveValue("Short, warm, plain words.")
  await expect(page.getByRole("complementary").getByLabel("Website")).toHaveValue("acme.example")
  await expect(page.getByRole("complementary").getByLabel("Email")).toHaveValue("hello@acme.example")
})

test("two kits keep their own colours", async ({ page }) => {
  await openBrand(page)
  await createKit(page, "Acme")
  await page.getByRole("button", { name: /^#[0-9a-f]{6}$/ }).first().click()
  await page.getByLabel("Hex colour").fill("#e11d74")
  await page.keyboard.press("Escape")
  await expect(page.getByRole("button", { name: "#e11d74" })).toBeVisible()

  await createKit(page, "Beta")
  await expect(page.getByRole("button", { name: "#e11d74" })).toHaveCount(0)
  await page.getByRole("button", { name: "Acme", exact: true }).click()
  await expect(page.getByRole("button", { name: "#e11d74" })).toBeVisible()
})

test("a logo can be uploaded and its colours taken into the kit", async ({ page }) => {
  await openBrand(page)
  await createKit(page, "Acme")
  await page.getByRole("complementary").locator('input[type="file"]').setInputFiles("tests/fixtures/small-photo.png")
  await expect(page.getByRole("img", { name: "small photo" })).toBeVisible({ timeout: 10_000 })
  await page.getByRole("button", { name: "Use logo colours" }).click()
  await expect(page.getByText("Colours taken from the logo")).toBeVisible()
  await expect(page.getByRole("button", { name: /^#[0-9a-f]{6}$/ }).first()).toBeVisible()
})

test("deleting a kit removes it", async ({ page }) => {
  await openBrand(page)
  await createKit(page, "Acme")
  await page.getByRole("button", { name: "Delete this kit" }).click()
  await expect(page.getByText("No brand kit yet. Create one and it will remember your logos, colours, fonts and voice, starting from this design.")).toBeVisible()
})
