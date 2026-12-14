import { expect, test, type Page } from "@playwright/test"
import {
  fillTemplate,
  hashApiKey,
  looksLikeApiKey,
  matchApiKey,
  newApiKey,
  templateCatalogue,
  validateRenderRequest,
  type ApiKey,
} from "../src/lib/rest-api"

/**
 * The REST API (Stage 10, Platform): fill a template, get an image.
 * Keys are stored as hashes; requests are validated before anything
 * renders; the playground runs the editor's own engine headless.
 */

test("keys look right, hash stably and match only in full", async () => {
  const key = newApiKey(() => 0.5)
  expect(looksLikeApiKey(key)).toBe(true)
  expect(looksLikeApiKey("pl_live_short")).toBe(false)
  expect(looksLikeApiKey("sk_live_" + "a".repeat(32))).toBe(false)

  const stored: ApiKey = {
    id: "1",
    name: "Site",
    prefix: key.slice(0, 12),
    hash: await hashApiKey(key),
    createdAt: 0,
  }
  expect(stored.hash).toMatch(/^[0-9a-f]{64}$/)
  expect(stored.hash).not.toContain(key.slice(8))
  expect((await matchApiKey([stored], key))?.id).toBe("1")
  expect(await matchApiKey([stored], newApiKey(() => 0.25))).toBeNull()
  expect(await matchApiKey([stored], key.slice(0, 20))).toBeNull()
})

test("render requests are validated before anything renders", () => {
  const ok = validateRenderRequest({
    template: "editorial",
    fields: { "headline.lead": "Sale ends Friday" },
    type: "jpg",
    width: 800,
  })
  expect("request" in ok && ok.request.type).toBe("jpg")

  expect(validateRenderRequest(null)).toEqual({ error: expect.any(String), status: 400 })
  expect(validateRenderRequest({ template: "nope" })).toEqual({ error: expect.stringContaining("Unknown template"), status: 404 })
  expect(validateRenderRequest({ template: "editorial", fields: { "photo.src": "x" } })).toEqual({
    error: expect.stringContaining("cannot be filled"),
    status: 400,
  })
  expect(validateRenderRequest({ template: "editorial", width: 50 })).toEqual({
    error: expect.stringContaining("width"),
    status: 400,
  })
  expect(validateRenderRequest({ template: "editorial", accent: "red" })).toEqual({
    error: expect.stringContaining("hex"),
    status: 400,
  })
})

test("filling a template puts the words in and keeps the rest", () => {
  const checked = validateRenderRequest({
    template: "editorial",
    fields: { "headline.lead": "Sale ends Friday", "brand.name": "Acme" },
    accent: "#123456",
  })
  if (!("request" in checked)) throw new Error("expected a valid request")
  const design = fillTemplate(checked.request)
  expect(design.content.headline.lead).toBe("Sale ends Friday")
  expect(design.content.brand.name).toBe("Acme")
  expect(design.style.accent).toBe("#123456")
  expect(design.templateId).toBe("editorial")

  const catalogue = templateCatalogue()
  expect(catalogue.length).toBeGreaterThan(100)
  expect(catalogue[0].fields).toContain("headline.lead")
})

test("the routes answer the contract", async ({ request }) => {
  const catalogue = await request.get("/api/v1/templates")
  expect(catalogue.ok()).toBe(true)
  const body = (await catalogue.json()) as { templates: { id: string }[] }
  expect(body.templates.some((t) => t.id === "editorial")).toBe(true)

  // No PAPERLUME_API_KEYS in this deployment: the API says it is off.
  const render = await request.post("/api/v1/render", { data: { template: "editorial" } })
  expect(render.status()).toBe(503)
  expect(((await render.json()) as { error: string }).error).toContain("not switched on")
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("create a key and render in the playground, through the real tab", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Platform", exact: true }).click()
  const panel = page.locator("aside")
  await panel.getByRole("button", { name: /REST API/ }).click()

  await panel.getByLabel("New key name").fill("My website")
  await panel.getByRole("button", { name: "Create key" }).click()
  await expect(panel.getByText(/shown once/)).toBeVisible()
  await expect(panel.getByText(/pl_live_[A-Za-z0-9]{32}/)).toBeVisible()
  await expect(panel.getByText(/hash for your server: [0-9a-f]{64}/)).toBeVisible()

  await panel.getByRole("button", { name: "Render here" }).click()
  await expect(panel.getByAltText("Rendered design")).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText(/Rendered with the editor's own engine/)).toBeVisible()

  const download = page.waitForEvent("download")
  await panel.getByRole("button", { name: "Download the image" }).click()
  expect((await download).suggestedFilename()).toBe("editorial.png")
})
