import { expect, test, type Page } from "@playwright/test"
import { BULK_TARGETS, parseCsv, sampleSheetCsv } from "../src/lib/bulk"
import { FORMATS } from "../src/lib/formats"
import { getTemplate, templatesOfCategory } from "../src/templates/registry"

/**
 * First-class bulk templates (Stage 6, Feature 4): certificate, name
 * badge, price tag and event ticket live on the Bulk & print shelf,
 * each declaring the sheet columns one row fills. The panel hands out
 * a sample sheet with those headers and maps them straight back.
 */

test("the bulk shelf holds the four bulk templates, each with its columns", () => {
  const bulk = templatesOfCategory("bulk")
  expect(bulk.map((t) => t.id).sort()).toEqual(["certificate", "event-ticket", "name-badge", "price-tag"])
  const targetIds = new Set(BULK_TARGETS.map((t) => t.id))
  for (const template of bulk) {
    expect(template.bulk, template.id).toBeTruthy()
    for (const field of template.bulk!.fields) {
      expect(targetIds.has(field.path), `${template.id} field ${field.label} -> ${field.path}`).toBe(true)
      expect(field.sample.length, `${template.id} ${field.label} sample`).toBeGreaterThan(0)
    }
  }
})

test("the new print sizes exist at their real dimensions", () => {
  const byId = (id: string) => FORMATS.find((f) => f.id === id)
  expect(byId("name-badge")).toMatchObject({ unit: "mm", w: 90, h: 60 })
  expect(byId("price-tag")).toMatchObject({ unit: "mm", w: 70, h: 100 })
  expect(byId("event-ticket")).toMatchObject({ unit: "mm", w: 210, h: 90 })
})

test("a sample sheet round-trips through the CSV reader", () => {
  const fields = getTemplate("event-ticket").bulk!.fields
  const sheet = parseCsv(sampleSheetCsv(fields), "sample")
  expect(sheet.headers).toEqual(fields.map((f) => f.label))
  expect(sheet.rows).toEqual([fields.map((f) => f.sample)])
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

test("the name badge hands out its sample sheet and maps it straight back", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Templates", exact: true }).click()
  await page.getByRole("button", { name: "Bulk & print", exact: true }).click()
  await page.getByRole("button", { name: /Name Badge/ }).first().click()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Bulk", exact: true }).click()
  await expect(page.getByRole("heading", { name: "Bulk create" })).toBeVisible()

  const downloadPromise = page.waitForEvent("download", { timeout: 30_000 })
  await page.getByRole("button", { name: "Sample sheet for this template" }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe("name-badge-sample-sheet.csv")
  const { readFile } = await import("node:fs/promises")
  const csv = await readFile((await download.path())!, "utf8")
  expect(csv.split("\n")[0]).toBe("Name,Role,Organisation,Event,Pass type,Photo,QR link")

  // Feed the sample sheet back in: every column lands on its field.
  await page.getByLabel("Spreadsheet file").setInputFiles({
    name: "name-badge-sample-sheet.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(csv),
  })
  await expect(page.getByText("1 row · 7 columns")).toBeVisible()
  const panel = page.locator("aside")
  await expect(panel.getByLabel("Pass type", { exact: true })).toContainText("Badge")
  await expect(panel.getByLabel("Organisation", { exact: true })).toContainText("Headline")
  await expect(panel.getByLabel("Photo", { exact: true })).toContainText("Photo (URL or file name)")
  await expect(page.getByText(/my-first-flyer-1/)).toBeVisible()
})
