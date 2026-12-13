import { expect, test, type Page } from "@playwright/test"

/**
 * Asset library (Stage 3, Feature 9): uploads, recently used,
 * favourites and folders, kept in this browser and reusable across
 * designs.
 */

function library() {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "as-1",
        name: "Assets design",
        templateId: "modern",
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements: [],
        updatedAt: Date.now(),
      },
    ],
    currentId: "as-1",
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

async function openAssets(page: Page) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", library())
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Assets design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Assets", exact: true }).click()
  await expect(page.getByRole("button", { name: "Upload images" })).toBeVisible()
}

async function upload(page: Page, file: string) {
  await page.getByRole("complementary").locator('input[type="file"]').setInputFiles(file)
  await expect(page.getByRole("button", { name: "Use small photo as the photo" })).toBeVisible({ timeout: 10_000 })
}

test("the library starts empty and takes an upload", async ({ page }) => {
  await openAssets(page)
  await expect(page.getByText("Nothing here yet. Upload an image and it will be kept for every design.")).toBeVisible()
  await upload(page, "tests/fixtures/small-photo.png")
  await expect(page.getByRole("button", { name: "Use small photo as the photo" })).toBeVisible()
})

test("clicking an asset makes it the design's photo", async ({ page }) => {
  await openAssets(page)
  await upload(page, "tests/fixtures/small-photo.png")
  await page.getByRole("button", { name: "Use small photo as the photo" }).click()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Photo", exact: true }).click()
  const src = await page.evaluate(() => (document.querySelector(".px-5 img") as HTMLImageElement | null)?.src ?? "")
  expect(src.startsWith("data:image/")).toBe(true)
})

test("a favourite shows under Favourites, and a used asset under Recent", async ({ page }) => {
  await openAssets(page)
  await upload(page, "tests/fixtures/small-photo.png")
  await page.getByRole("button", { name: "Favourite small photo" }).click()
  await page.getByRole("button", { name: "Favourites", exact: true }).click()
  await expect(page.getByRole("button", { name: "Use small photo as the photo" })).toBeVisible()
  await page.getByRole("button", { name: "All", exact: true }).click()
  await page.getByRole("button", { name: "Use small photo as the photo" }).click()
  await page.getByRole("button", { name: "Recent", exact: true }).click()
  await expect(page.getByRole("button", { name: "Use small photo as the photo" })).toBeVisible()
})

test("a folder holds the asset moved into it", async ({ page }) => {
  await openAssets(page)
  await upload(page, "tests/fixtures/small-photo.png")
  await page.getByLabel("New folder name").fill("Test folder")
  await page.getByRole("complementary").getByRole("button", { name: "Add", exact: true }).click()
  await expect(page.getByRole("button", { name: "Test folder", exact: true })).toBeVisible()
  await page.getByRole("button", { name: "More for small photo" }).click()
  await page.getByRole("button", { name: "Test folder", exact: true }).nth(1).click()
  await page.getByRole("button", { name: "Test folder", exact: true }).click()
  await expect(page.getByRole("button", { name: "Use small photo as the photo" })).toBeVisible()
  await page.getByRole("button", { name: "All", exact: true }).click()
  await expect(page.getByRole("button", { name: "Use small photo as the photo" })).toBeVisible()
})

test("an asset inserts as an image element from its menu", async ({ page }) => {
  await openAssets(page)
  await upload(page, "tests/fixtures/small-photo.png")
  await page.getByRole("button", { name: "More for small photo" }).click()
  await page.getByRole("button", { name: "Insert as an element" }).click()
  await expect(page.locator('.desk [data-el-type="image"]')).toBeVisible()
})

test("deleting an asset removes it from the library", async ({ page }) => {
  await openAssets(page)
  await upload(page, "tests/fixtures/small-photo.png")
  await page.getByRole("button", { name: "More for small photo" }).click()
  await page.getByRole("button", { name: "Delete from the library" }).click()
  await expect(page.getByRole("button", { name: "Use small photo as the photo" })).toHaveCount(0)
  await expect(page.getByText("Nothing here yet. Upload an image and it will be kept for every design.")).toBeVisible()
})
