import { expect, test, type Page } from "@playwright/test"
import { unzipSync } from "fflate"
import { batchPlan, batchSizesFor, designForBatchSize, expandPattern } from "../src/lib/batch"
import { createDesign } from "../src/lib/design"

// Rendering several designs to several formats is heavy on a slow machine.
test.setTimeout(240_000)

/**
 * Batch export (Stage 6, Feature 5): chosen designs × sizes ×
 * formats in one ZIP, named by a pattern with {design}, {size},
 * {format} and {n}.
 */

test("the naming pattern fills its tokens and adds the extension", () => {
  expect(expandPattern("{design}-{size}", { design: "Spring Sale!", size: "flyer-4x5", format: "png", n: 1 })).toBe("spring-sale-flyer-4x5.png")
  expect(expandPattern("{n}-{design}.{format}", { design: "Menu", size: "a4", format: "pdf", n: 3 })).toBe("3-menu.pdf")
  expect(expandPattern("{design}/{size}", { design: "Menu", size: "a4", format: "jpg", n: 1 })).toBe("menu-a4.jpg")
  expect(expandPattern("", { design: "Menu", size: "a4", format: "jpg", n: 2 })).toBe("menu-2.jpg")
})

test("the plan crosses designs, sizes and formats, and never repeats a name", () => {
  const a = createDesign("certificate")
  a.name = "Certificate"
  const b = createDesign("certificate")
  b.name = "Certificate"
  const files = batchPlan([a, b], "current", ["png", "pdf"], "{design}")
  expect(files.map((f) => f.filename)).toEqual(["certificate.png", "certificate.pdf", "certificate-2.png", "certificate-2.pdf"])
})

test("template sizes come from the template; linked falls back to current", () => {
  const badge = createDesign("name-badge")
  expect(batchSizesFor(badge, "template")).toEqual(["name-badge", "business-card"])
  expect(batchSizesFor(badge, "linked")).toEqual(["name-badge"])
  expect(batchSizesFor(badge, "current")).toEqual(["name-badge"])
})

test("a design at another batch size keeps its elements on the page", () => {
  const badge = createDesign("name-badge")
  const card = designForBatchSize(badge, "business-card")
  expect(card.format).toBe("business-card")
  expect(card.elements.length).toBe(badge.elements.length)
  expect(designForBatchSize(badge, "name-badge")).toBe(badge)
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

async function idbPut(page: Page, key: string, value: string): Promise<void> {
  await page.evaluate(
    async ([k, v]) => {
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
    },
    [key, value] as const,
  )
}

test("batch export zips the chosen designs in the chosen formats", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  const saved = (id: string, name: string) => ({
    id,
    name,
    templateId: "editorial",
    format: "flyer-4x5",
    style: {},
    content: { headline: { lead: name, accent: "" } },
    hidden: [],
    elements: [],
    updatedAt: Date.now(),
  })
  await idbPut(
    page,
    "paperlume",
    JSON.stringify({ version: 1, designs: [saved("batch-1", "Spring Sale"), saved("batch-2", "Autumn Menu")], currentId: null }),
  )
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Bulk", exact: true }).click()
  await expect(page.getByText("Batch export", { exact: true })).toBeVisible()

  const panel = page.locator("aside")
  await panel.getByLabel(/This design/).uncheck()
  await panel.getByLabel("Spring Sale", { exact: true }).check()
  await panel.getByLabel("Autumn Menu", { exact: true }).check()
  await panel.getByLabel("PDF", { exact: true }).check()
  await panel.getByLabel("File naming pattern").fill("{design}-{format}")
  await expect(page.getByText("spring-sale-png.png")).toBeVisible()

  const downloadPromise = page.waitForEvent("download", { timeout: 90_000 })
  await page.getByRole("button", { name: "Export batch (4 files)" }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe("paperlume-batch.zip")
  const { readFile } = await import("node:fs/promises")
  const entries = unzipSync(new Uint8Array(await readFile((await download.path())!)))
  expect(Object.keys(entries).sort()).toEqual([
    "autumn-menu-pdf.pdf",
    "autumn-menu-png.png",
    "spring-sale-pdf.pdf",
    "spring-sale-png.png",
  ])
  expect(entries["spring-sale-png.png"].length).toBeGreaterThan(1000)
  expect(new TextDecoder().decode(entries["spring-sale-pdf.pdf"].slice(0, 5))).toBe("%PDF-")
})
