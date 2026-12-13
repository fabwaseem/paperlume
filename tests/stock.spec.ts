import { readFileSync } from "fs"
import { expect, test, type Page } from "@playwright/test"
import { parsePexelsPhoto, parseUnsplashPhoto } from "../src/lib/stock"

/**
 * Stock photo search (Stage 3, Feature 8): Unsplash and Pexels through
 * their APIs, free with attribution. The user brings their own key,
 * stored in this browser only; the suite mocks the APIs, so no real
 * key is ever used.
 */

test("an Unsplash result becomes a photo with its credit", () => {
  const photo = parseUnsplashPhoto({
    id: "abc",
    urls: { thumb: "https://images.unsplash.com/thumb", regular: "https://images.unsplash.com/regular" },
    alt_description: "A mountain at dawn",
    description: null,
    user: { name: "Jane Doe", links: { html: "https://unsplash.com/@jane" } },
    links: { html: "https://unsplash.com/photos/abc" },
  })
  expect(photo).toMatchObject({
    id: "abc",
    source: "unsplash",
    thumb: "https://images.unsplash.com/thumb",
    full: "https://images.unsplash.com/regular",
    alt: "A mountain at dawn",
    photographer: "Jane Doe",
    attribution: "Photo by Jane Doe on Unsplash",
  })
})

test("a Pexels result becomes a photo with its credit", () => {
  const photo = parsePexelsPhoto({
    id: 42,
    src: { tiny: "https://images.pexels.com/tiny", large: "https://images.pexels.com/large" },
    alt: "A city street",
    photographer: "John Smith",
    photographer_url: "https://www.pexels.com/@john",
    url: "https://www.pexels.com/photo/42",
  })
  expect(photo).toMatchObject({
    id: "42",
    source: "pexels",
    thumb: "https://images.pexels.com/tiny",
    full: "https://images.pexels.com/large",
    alt: "A city street",
    photographer: "John Smith",
    attribution: "Photo by John Smith on Pexels",
  })
})

const UNSPLASH_RESULTS = {
  results: [
    {
      id: "abc",
      urls: { thumb: "https://images.unsplash.com/thumb-abc", regular: "https://images.unsplash.com/regular-abc" },
      alt_description: "A mountain at dawn",
      description: null,
      user: { name: "Jane Doe", links: { html: "https://unsplash.com/@jane" } },
      links: { html: "https://unsplash.com/photos/abc" },
    },
    {
      id: "def",
      urls: { thumb: "https://images.unsplash.com/thumb-def", regular: "https://images.unsplash.com/regular-def" },
      alt_description: "A lake",
      description: null,
      user: { name: "Sam Lee", links: { html: "https://unsplash.com/@sam" } },
      links: { html: "https://unsplash.com/photos/def" },
    },
  ],
}

const PEXELS_RESULTS = {
  photos: [
    {
      id: 42,
      src: { tiny: "https://images.pexels.com/tiny-42", large: "https://images.pexels.com/large-42" },
      alt: "A city street",
      photographer: "John Smith",
      photographer_url: "https://www.pexels.com/@john",
      url: "https://www.pexels.com/photo/42",
    },
  ],
}

function library() {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "st-1",
        name: "Stock design",
        templateId: "modern",
        format: "flyer-4x5",
        style: {},
        content: {},
        hidden: [],
        elements: [],
        updatedAt: Date.now(),
      },
    ],
    currentId: "st-1",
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

async function openStockSection(page: Page) {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", library())
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Stock design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Photo", exact: true }).click()
  await expect(page.getByRole("button", { name: "Remove background" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Stock photos", exact: true })).toBeVisible()
}

async function mockImages(page: Page) {
  const png = readFileSync("tests/fixtures/small-photo.png")
  await page.route("https://images.unsplash.com/**", (route) => route.fulfill({ status: 200, body: png, contentType: "image/png" }))
  await page.route("https://images.pexels.com/**", (route) => route.fulfill({ status: 200, body: png, contentType: "image/png" }))
}

test("the Stock section asks for a key when none is saved", async ({ page }) => {
  await openStockSection(page)
  await expect(page.getByLabel("Unsplash API key")).toBeVisible()
  await expect(page.getByRole("button", { name: "Save key" })).toBeVisible()
})

test("an Unsplash search shows results, and picking one sets the photo with its credit", async ({ page }) => {
  await mockImages(page)
  await page.route("https://api.unsplash.com/search/photos*", (route) => route.fulfill({ status: 200, body: JSON.stringify(UNSPLASH_RESULTS), contentType: "application/json" }))
  await openStockSection(page)
  await page.getByLabel("Unsplash API key").fill("test-key")
  await page.getByRole("button", { name: "Save key" }).click()
  await expect(page.getByLabel("Search stock photos")).toBeVisible()
  await page.getByLabel("Search stock photos").fill("mountain")
  await page.getByRole("button", { name: "Search", exact: true }).click()
  await expect(page.getByRole("button", { name: /Jane Doe/ })).toBeVisible()
  await expect(page.getByRole("button", { name: /Sam Lee/ })).toBeVisible()
  await page.getByRole("button", { name: /Jane Doe/ }).click()
  await expect(page.getByText("Photo by Jane Doe on Unsplash")).toBeVisible({ timeout: 15_000 })
  const src = await page.evaluate(() => (document.querySelector(".px-5 img") as HTMLImageElement).src)
  expect(src.startsWith("data:image/")).toBe(true)
})

test("a saved key survives a reload", async ({ page }) => {
  await openStockSection(page)
  await page.getByLabel("Unsplash API key").fill("test-key")
  await page.getByRole("button", { name: "Save key" }).click()
  await expect(page.getByLabel("Search stock photos")).toBeVisible()
  await page.reload()
  await waitForStudio(page)
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Photo", exact: true }).click()
  await expect(page.getByLabel("Search stock photos")).toBeVisible()
})

test("a Pexels search shows results under its own key", async ({ page }) => {
  await mockImages(page)
  await page.route("https://api.pexels.com/v1/search*", (route) => route.fulfill({ status: 200, body: JSON.stringify(PEXELS_RESULTS), contentType: "application/json" }))
  await openStockSection(page)
  await page.getByRole("radio", { name: "Pexels" }).click()
  await expect(page.getByLabel("Pexels API key")).toBeVisible()
  await page.getByLabel("Pexels API key").fill("pexels-key")
  await page.getByRole("button", { name: "Save key" }).click()
  await page.getByLabel("Search stock photos").fill("city")
  await page.getByRole("button", { name: "Search", exact: true }).click()
  await expect(page.getByRole("button", { name: /John Smith/ })).toBeVisible()
})

test("a rejected key says so plainly", async ({ page }) => {
  await page.route("https://api.unsplash.com/search/photos*", (route) => route.fulfill({ status: 401, body: "{}" }))
  await openStockSection(page)
  await page.getByLabel("Unsplash API key").fill("bad-key")
  await page.getByRole("button", { name: "Save key" }).click()
  await page.getByLabel("Search stock photos").fill("mountain")
  await page.getByRole("button", { name: "Search", exact: true }).click()
  await expect(page.getByText("That Unsplash key was rejected. Check it and try again.")).toBeVisible()
})
