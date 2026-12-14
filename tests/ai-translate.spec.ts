import { expect, test, type Page } from "@playwright/test"
import { demoProvider } from "../src/lib/ai"
import { createDesign } from "../src/lib/design"
import { longerBy, mayOverflow, translateDesignFields } from "../src/lib/ai-translate"

/**
 * Translate a design (Stage 5): every word goes to the provider in
 * the language picked, and the result comes back side by side with
 * the original, so text that grew too long to fit is spotted before
 * it is applied. After applying, a live check reads the rendered
 * canvas and names the fields that actually overflow.
 */

test("the demo translates every field and marks the language", async () => {
  const d = createDesign("editorial")
  d.content.headline.lead = "Fresh bakes daily."
  const rows = await translateDesignFields(d, "es", demoProvider)
  const head = rows.find((r) => r.field.kind === "content" && r.field.path === "headline.lead")
  expect(head).toBeDefined()
  expect(head!.original).toBe("Fresh bakes daily.")
  expect(head!.translated.startsWith("[es]")).toBe(true)
  expect(rows.length).toBeGreaterThan(5)
})

test("a translation that grew by more than a quarter is flagged", () => {
  expect(mayOverflow({ field: { kind: "content", path: "lede", label: "Intro", text: "x" }, original: "Short text.", translated: "A much longer translation of the short text." })).toBe(true)
  expect(longerBy({ field: { kind: "content", path: "lede", label: "Intro", text: "x" }, original: "aaaa", translated: "aaaaa" })).toBeCloseTo(0.25, 5)
  expect(mayOverflow({ field: { kind: "content", path: "lede", label: "Intro", text: "x" }, original: "aaaa", translated: "aaaaa" })).toBe(false)
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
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

function library() {
  return JSON.stringify({
    version: 1,
    designs: [
      {
        id: "translate-1",
        name: "Translate design",
        templateId: "editorial",
        format: "flyer-4x5",
        style: {},
        content: { headline: { lead: "Fresh bakes every morning.", accent: "Warm bread daily." } },
        hidden: [],
        elements: [],
        updatedAt: Date.now(),
      },
    ],
    currentId: "translate-1",
  })
}

test("translating shows the side-by-side, applies, and checks the fit", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", library())
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Translate design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Smart help", exact: true }).click()
  await page.getByRole("button", { name: "Translate", exact: true }).click()
  await page.getByRole("button", { name: "Language" }).click()
  await page.getByRole("option", { name: "Spanish" }).click()
  await page.getByRole("button", { name: "Translate the design", exact: true }).click()
  await expect(page.getByText("→ [es] Fresh bakes every morning.")).toBeVisible()
  await expect(page.getByText(/longer — check it fits after applying/).first()).toBeVisible()
  await page.getByRole("button", { name: "Apply translation", exact: true }).click()
  await expect(page.getByText("Translated into Spanish.")).toBeVisible()
  await page.getByRole("button", { name: "Check for overflowing text", exact: true }).click()
  await expect(page.getByText("Everything fits.")).toBeVisible()
})
