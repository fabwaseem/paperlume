import { expect, test, type Page } from "@playwright/test"
import { createDesign } from "../src/lib/design"
import { reviewModel } from "../src/lib/design-review"

/**
 * The design review assistant (Stage 5): a score before export, and
 * tips that make the design more readable. Every fix is one undo
 * step, and the score is a guide, not a gate.
 */

test("faint text is flagged high, and the fix makes it readable", () => {
  const d = createDesign("editorial")
  d.style.ink = "#888888"
  d.style.paper = "#ffffff"
  d.content.photo.src = "data:image/png;base64,x"
  const before = reviewModel(d)
  const issue = before.issues.find((i) => i.title === "Text is hard to read")
  expect(issue).toBeDefined()
  expect(issue!.severity).toBe("high")
  expect(before.score).toBeLessThan(100)
  issue!.fix!.apply(d)
  const after = reviewModel(d)
  expect(after.issues.find((i) => i.title === "Text is hard to read")).toBeUndefined()
  expect(after.score).toBe(100)
})

test("a long headline is flagged, and the fix keeps the first sentence", () => {
  const d = createDesign("editorial")
  d.content.headline.lead = "Software that does real work for busy teams. No hiring, no waiting, no handover meetings."
  d.content.photo.src = "data:image/png;base64,x"
  const before = reviewModel(d)
  const issue = before.issues.find((i) => i.title === "The headline is long")
  expect(issue).toBeDefined()
  issue!.fix!.apply(d)
  expect(d.content.headline.lead).toBe("Software that does real work for busy teams.")
  expect(reviewModel(d).issues.find((i) => i.title === "The headline is long")).toBeUndefined()
})

test("a clean design scores 100 and earns praise", () => {
  const d = createDesign("editorial")
  d.content.photo.src = "data:image/png;base64,x"
  const result = reviewModel(d)
  expect(result.score).toBe(100)
  expect(result.issues).toEqual([])
  expect(result.praise.length).toBeGreaterThan(0)
})

test("three fonts in one design is flagged, and the fix unifies them", () => {
  const d = createDesign("editorial")
  d.style.textStyles = {
    h1: { id: "h1", name: "H1", font: "playfair" },
    h2: { id: "h2", name: "H2", font: "lora" },
    body: { id: "body", name: "Body", font: "urbanist" },
    caption: { id: "caption", name: "Caption", font: "urbanist" },
  }
  d.content.photo.src = "data:image/png;base64,x"
  const before = reviewModel(d)
  const issue = before.issues.find((i) => i.title.includes("fonts in one design"))
  expect(issue).toBeDefined()
  issue!.fix!.apply(d)
  expect(d.style.bodyFont).toBe(d.style.headingFont)
  expect(reviewModel(d).issues.find((i) => i.title.includes("fonts in one design"))).toBeUndefined()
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
        id: "review-1",
        name: "Review design",
        templateId: "editorial",
        format: "flyer-4x5",
        style: { ink: "#888888", paper: "#ffffff" },
        content: { photo: { src: "data:image/png;base64,x", seed: 3, x: 50, y: 30, zoom: 1, flip: false, grayscale: 0, brightness: 1, contrast: 1, saturate: 1 } },
        hidden: [],
        elements: [],
        updatedAt: Date.now(),
      },
    ],
    currentId: "review-1",
  })
}

test("reviewing flags faint text, the fix clears it, and the export shows the score", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", library())
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Review design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Smart help", exact: true }).click()
  await page.getByRole("button", { name: "Review", exact: true }).click()
  await page.getByRole("button", { name: "Review this design", exact: true }).click()
  await expect(page.getByText("Text is hard to read")).toBeVisible()
  await expect(page.getByText("Design score")).toBeVisible()
  await page.getByRole("button", { name: "Use dark text on a light page", exact: true }).click()
  await expect(page.getByText("Fix applied. Undo brings it back.")).toBeVisible()
  await expect(page.getByText("Text is hard to read")).toHaveCount(0)
  await page.getByRole("button", { name: "Export", exact: true }).click()
  await expect(page.getByText("Design score", { exact: true })).toBeVisible()
  await expect(page.getByText("Ready to share.")).toBeVisible()
})
