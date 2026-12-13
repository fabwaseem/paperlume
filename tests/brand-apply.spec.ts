import { expect, test, type Page } from "@playwright/test"

/**
 * "Apply my brand" and the brand lock (Stage 3, Feature 11): one click
 * puts a kit's colours, fonts and logo on the design, and a locked kit
 * keeps off-brand colours and fonts out.
 */

function library() {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "ba-1",
        name: "Apply design",
        templateId: "modern",
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements: [],
        updatedAt: Date.now(),
      },
    ],
    currentId: "ba-1",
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
  await page.locator("li", { hasText: "Apply design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Brand", exact: true }).click()
  await expect(page.getByRole("button", { name: "Create kit" })).toBeVisible()
}

async function createKit(page: Page, name: string) {
  await page.getByLabel("New kit name").fill(name)
  await page.getByRole("button", { name: "Create kit" }).click()
  await expect(page.getByLabel("Kit name", { exact: true })).toHaveValue(name)
}

async function setKitAccent(page: Page, hex: string) {
  await page.getByRole("button", { name: /^#[0-9a-f]{6}$/ }).first().click()
  await page.getByLabel("Hex colour").fill(hex)
  await page.keyboard.press("Escape")
  await expect(page.getByRole("button", { name: hex })).toBeVisible()
}

function canvas(page: Page) {
  return page.locator(".desk [data-template]")
}

test("apply my brand restyles the design and sets the logo", async ({ page }) => {
  await openBrand(page)
  await createKit(page, "Acme")
  await page.getByRole("complementary").locator('input[type="file"]').setInputFiles("tests/fixtures/small-photo.png")
  await expect(page.getByRole("img", { name: "small photo" })).toBeVisible({ timeout: 10_000 })
  await setKitAccent(page, "#e11d74")
  await page.getByRole("button", { name: "Apply my brand" }).click()
  await expect(page.getByText("Brand applied")).toBeVisible()

  // The style follows the kit, and the logo sits in the template's logo slot.
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Style", exact: true }).click()
  await expect(page.getByRole("button", { name: "#e11d74", exact: true })).toBeVisible()
  const logo = canvas(page).locator("img[width]")
  await expect(logo).toBeVisible()
  await expect(logo).toHaveAttribute("src", /^data:image\//)
})

test("brand lock blocks off-brand colours and fonts, and keeps the brand on a template switch", async ({ page }) => {
  await openBrand(page)
  await createKit(page, "Acme")
  await setKitAccent(page, "#e11d74")
  await page.getByRole("button", { name: "Apply my brand" }).click()
  await expect(page.getByText("Brand applied")).toBeVisible()
  await page.getByRole("switch", { name: "Brand lock" }).click()

  // An off-brand colour is refused, and the kit colour stays.
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Style", exact: true }).click()
  await expect(page.getByText("Brand lock is on — colours and fonts follow Acme.")).toBeVisible()
  await page.getByRole("button", { name: "#e11d74", exact: true }).click()
  await page.getByLabel("Hex colour").fill("#000000")
  await page.keyboard.press("Escape")
  await expect(page.getByText("Brand lock is on — that colour or font is not in the kit")).toBeVisible()
  await expect(page.getByRole("button", { name: "#e11d74", exact: true })).toBeVisible()

  // An off-brand font is refused too.
  const headings = page.getByRole("button", { name: "Headings", exact: true })
  const before = await headings.textContent()
  await headings.click()
  await page.getByRole("option", { name: "Anton" }).click()
  // The colour toast may still be showing, so the newest one is the font refusal.
  await expect(page.getByText("Brand lock is on — that colour or font is not in the kit").last()).toBeVisible()
  await expect(headings).toHaveText(before ?? "")

  // Switching templates keeps the brand colours.
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Templates", exact: true }).click()
  await page.locator("aside").getByRole("button", { name: /^Bento/ }).first().click()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Style", exact: true }).click()
  await expect(page.getByRole("button", { name: "#e11d74", exact: true })).toBeVisible()
})

test("apply my brand without a logo shows the monogram", async ({ page }) => {
  await openBrand(page)
  await expect(canvas(page).getByText("WA", { exact: true })).toBeVisible()
  await createKit(page, "Acme")
  await page.getByRole("button", { name: "Apply my brand" }).click()
  await expect(page.getByText("Brand applied")).toBeVisible()
  await expect(canvas(page).getByText("WA", { exact: true })).toHaveCount(0)
  await expect(canvas(page).locator("img[width]")).toHaveCount(0)
})
