import { expect, test, type Page } from "@playwright/test"
import { strToU8, zipSync } from "fflate"
import { applyRow, autoMap, googleSheetsCsvUrl, parseCsv, parseXlsx, rowDesigns } from "../src/lib/bulk"
import { createDesign } from "../src/lib/design"

/**
 * Bulk create (Stage 6, Feature 1): a CSV, Excel file or Google Sheets
 * link becomes one design per row. Columns map to the design's fields,
 * every row previews, and the export is a ZIP or one PDF.
 */

test("CSV parses quotes, commas inside fields, and any line ending", () => {
  const sheet = parseCsv('Name,Course,Note\r\n"Ayesha Khan","Design, Foundations","said ""yes"""\r\nBilal,Brand Systems,\r\n')
  expect(sheet.headers).toEqual(["Name", "Course", "Note"])
  expect(sheet.rows).toEqual([
    ["Ayesha Khan", "Design, Foundations", 'said "yes"'],
    ["Bilal", "Brand Systems", ""],
  ])
})

test("CSV sniffs semicolons and tabs, names blank headers, and numbers repeats", () => {
  const semi = parseCsv("Name;Name;\nAyesha;Khan;x\n")
  expect(semi.headers).toEqual(["Name", "Name 2", "Column 3"])
  const tabs = parseCsv("Name\tCourse\nAyesha\tDesign\n")
  expect(tabs.rows).toEqual([["Ayesha", "Design"]])
})

test("an empty sheet and a headers-only sheet are refused in plain words", () => {
  expect(() => parseCsv("")).toThrow(/empty/)
  expect(() => parseCsv("Name,Course\n")).toThrow(/no rows/)
})

/** A minimal .xlsx, built the way Excel writes one: shared strings, a date style, inline text. */
function xlsxFixture(): Uint8Array {
  return zipSync({
    "xl/workbook.xml": strToU8(
      `<?xml version="1.0"?><workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="People" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    ),
    "xl/_rels/workbook.xml.rels": strToU8(
      `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    ),
    "xl/sharedStrings.xml": strToU8(
      `<?xml version="1.0"?><sst count="6" uniqueCount="6"><si><t>Name</t></si><si><t>Course</t></si><si><t>Date</t></si><si><t>Score</t></si><si><t>Ayesha Khan</t></si><si><t>Design &amp; Brand</t></si></sst>`,
    ),
    "xl/styles.xml": strToU8(
      `<?xml version="1.0"?><styleSheet><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy-mm-dd"/></numFmts><cellXfs count="2"><xf numFmtId="0"/><xf numFmtId="164" applyNumberFormat="1"/></cellXfs></styleSheet>`,
    ),
    "xl/worksheets/sheet1.xml": strToU8(
      `<?xml version="1.0"?><worksheet><sheetData>` +
        `<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="s"><v>2</v></c><c r="D1" t="s"><v>3</v></c></row>` +
        `<row r="2"><c r="A2" t="s"><v>4</v></c><c r="B2" t="s"><v>5</v></c><c r="C2" s="1"><v>46035</v></c><c r="D2"><v>98.5</v></c></row>` +
        `<row r="3"><c r="A3" t="inlineStr"><is><t>Bilal Ahmed</t></is></c><c r="D3"><v>100</v></c></row>` +
        `</sheetData></worksheet>`,
    ),
  })
}

test("XLSX reads shared strings, inline text, numbers and dates", async () => {
  const sheet = await parseXlsx(xlsxFixture(), "people.xlsx")
  expect(sheet.headers).toEqual(["Name", "Course", "Date", "Score"])
  expect(sheet.rows[0]).toEqual(["Ayesha Khan", "Design & Brand", "2026-01-13", "98.5"])
  expect(sheet.rows[1]).toEqual(["Bilal Ahmed", "", "", "100"])
  await expect(parseXlsx(new Uint8Array([1, 2, 3]))).rejects.toThrow(/Excel/)
})

test("a Google Sheets link becomes its CSV export address", () => {
  expect(googleSheetsCsvUrl("https://docs.google.com/spreadsheets/d/abc-123_XYZ/edit#gid=42")).toBe(
    "https://docs.google.com/spreadsheets/d/abc-123_XYZ/export?format=csv&gid=42",
  )
  expect(googleSheetsCsvUrl("https://docs.google.com/spreadsheets/d/abc123/edit?usp=sharing")).toBe(
    "https://docs.google.com/spreadsheets/d/abc123/export?format=csv",
  )
  expect(googleSheetsCsvUrl("https://docs.google.com/spreadsheets/d/e/2PACX-abc/pubhtml")).toBe(
    "https://docs.google.com/spreadsheets/d/e/2PACX-abc/pub?output=csv",
  )
  expect(googleSheetsCsvUrl("https://example.com/sheet")).toBeNull()
})

test("columns auto-map by header, each target once", () => {
  const mapping = autoMap(["Name", "Course", "Date", "QR link", "Name", "Mystery"])
  expect(mapping).toEqual({ 0: "greeting.title", 1: "badge", 2: "event.date", 3: "qr.url" })
})

test("a row fills the mapped fields and switches the QR on", () => {
  const design = createDesign("certificate")
  const sheet = parseCsv("Name,Course,QR link\nMaryam Tariq,Design Foundations,https://example.com/a\n")
  const [row] = rowDesigns(design, sheet, autoMap(sheet.headers))
  expect(row.content.greeting.title).toBe("Maryam Tariq")
  expect(row.content.badge).toBe("Design Foundations")
  expect(row.content.qr.url).toBe("https://example.com/a")
  expect(row.hidden).not.toContain("qr")
  expect(row.id).not.toBe(design.id)
  // The open design is untouched.
  expect(design.content.greeting.title).not.toBe("Maryam Tariq")
})

test("a file-name column names the row design", () => {
  const design = createDesign("certificate")
  const row = applyRow(design, ["ayesha-certificate"], { 0: "__name" })
  expect(row.name).toBe("ayesha-certificate")
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

async function openBulkPanel(page: Page) {
  await page.goto("/")
  await waitForStudio(page)
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Bulk", exact: true }).click()
  await expect(page.getByRole("heading", { name: "Bulk create" })).toBeVisible()
}

test("sample data maps, previews every row, and exports one PDF", async ({ page }) => {
  await openBulkPanel(page)
  await page.getByRole("button", { name: "Try sample data" }).click()
  await expect(page.getByText("4 rows · 4 columns")).toBeVisible()
  await expect(page.getByLabel("Name", { exact: true })).toContainText("Greeting / name")
  await expect(page.getByLabel("Course", { exact: true })).toContainText("Badge")
  await expect(page.getByText("my-first-flyer-4")).toBeVisible()

  await page.getByLabel("Width", { exact: true }).fill("600")
  await page.keyboard.press("Enter")
  const downloadPromise = page.waitForEvent("download", { timeout: 60_000 })
  await page.getByRole("button", { name: "Export 4 designs" }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe("my-first-flyer-bulk.pdf")
  const path = await download.path()
  const { readFile } = await import("node:fs/promises")
  const bytes = await readFile(path!)
  expect((bytes.toString("latin1").match(/\/Type\s*\/Page\b(?!s)/g) ?? []).length).toBe(4)
})

test("a CSV file uploads, remaps, and exports a ZIP of images", async ({ page }) => {
  await openBulkPanel(page)
  await page.getByLabel("Spreadsheet file").setInputFiles({
    name: "people.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("Name,Course\nAyesha Khan,Design\nBilal Ahmed,Brand\n"),
  })
  await expect(page.getByText("2 rows · 2 columns")).toBeVisible()

  // Remap Course from Badge to Headline.
  await page.getByLabel("Course", { exact: true }).click()
  await page.getByRole("option", { name: "Headline", exact: true }).click()
  await expect(page.getByLabel("Course", { exact: true })).toContainText("Headline")

  await page.getByRole("radio", { name: "PNG ZIP" }).click()
  await page.getByLabel("Width", { exact: true }).fill("480")
  await page.keyboard.press("Enter")
  const downloadPromise = page.waitForEvent("download", { timeout: 60_000 })
  await page.getByRole("button", { name: "Export 2 designs" }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe("my-first-flyer-bulk.zip")
  const { readFile } = await import("node:fs/promises")
  const { unzipSync } = await import("fflate")
  const files = unzipSync(new Uint8Array(await readFile((await download.path())!)))
  expect(Object.keys(files).sort()).toEqual(["my-first-flyer-1.png", "my-first-flyer-2.png"])
  expect(files["my-first-flyer-1.png"].length).toBeGreaterThan(1000)
})
