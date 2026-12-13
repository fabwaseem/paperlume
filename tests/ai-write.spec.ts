import { expect, test, type Page } from "@playwright/test"
import { applyTextToTarget, targetText } from "../src/lib/ai-targets"
import { createDesign } from "../src/lib/design"

/**
 * Write and rewrite (Stage 5): a headline, a caption, a call to action,
 * in the brand's voice. The result is previewed first, applied as one
 * undo step, and never sent anywhere except the text it needs.
 */

test("a content field is read and rewritten in place", () => {
  const d = createDesign("editorial")
  d.content.headline.lead = "Software that does real work."
  expect(targetText(d, { kind: "content", path: "headline.lead" })).toBe("Software that does real work.")
  expect(applyTextToTarget(d, { kind: "content", path: "headline.lead" }, "Software that ships.")).toBe(true)
  expect(d.content.headline.lead).toBe("Software that ships.")
  expect(targetText(d, { kind: "content", path: "headline.lead" })).toBe("Software that ships.")
})

test("a bound element rewrites its content field, a free one its own text", () => {
  const d = createDesign("editorial")
  d.elements = [
    { id: "b1", name: "Bound", type: "text", x: 100, y: 100, w: 300, h: 60, binding: "headline.lead" },
    { id: "f1", name: "Free", type: "text", x: 100, y: 200, w: 300, h: 60, text: "Type here" },
  ]
  expect(targetText(d, { kind: "element", id: "b1" })).toBe(d.content.headline.lead)
  expect(applyTextToTarget(d, { kind: "element", id: "b1" }, "New headline.")).toBe(true)
  expect(d.content.headline.lead).toBe("New headline.")
  expect(applyTextToTarget(d, { kind: "element", id: "f1" }, "New words.")).toBe(true)
  expect(d.elements[1].text).toBe("New words.")
  expect(targetText(d, { kind: "element", id: "missing" })).toBeNull()
  expect(applyTextToTarget(d, { kind: "element", id: "missing" }, "x")).toBe(false)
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
        id: "write-1",
        name: "Rewrite design",
        templateId: "editorial",
        format: "flyer-4x5",
        style: {},
        content: { headline: { lead: "Software that does real work for busy teams every day", accent: "Built end to end." } },
        hidden: [],
        elements: [],
        updatedAt: Date.now(),
      },
    ],
    currentId: "write-1",
  })
}

test("a shorter rewrite previews, applies, and undoes", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", library())
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Rewrite design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Smart help", exact: true }).click()
  await page.getByRole("button", { name: "Write and rewrite", exact: true }).click()
  await expect(page.getByText("Free with the built-in demo").first()).toBeVisible()
  await page.getByLabel("Change").click()
  await page.getByRole("option", { name: "Shorter" }).click()
  await page.getByRole("button", { name: "Rewrite", exact: true }).click()
  await expect(page.getByText("Software that does real work for busy teams…")).toBeVisible()
  await page.getByRole("button", { name: "Use this", exact: true }).click()
  await expect(page.getByText("Rewrite applied. Undo brings it back.")).toBeVisible()
  await page.getByRole("button", { name: "Undo", exact: true }).click()
  await expect(page.locator("#design-canvas").getByText("Software that does real work for busy teams every day")).toBeVisible()
})
