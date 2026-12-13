import { expect, test, type Page } from "@playwright/test"
import { applyRow, autoMap, designHasQr, parseCsv, prepareSheetImages } from "../src/lib/bulk"
import { createDesign } from "../src/lib/design"

/**
 * Bulk images, QR codes and long text (Stage 6, Feature 2): a photo
 * column holds a URL or a file name, a QR link column gives every row
 * its own code, and long values shrink to their box.
 */

test("photo and logo headers auto-map to the image targets", () => {
  expect(autoMap(["Name", "Photo", "Logo"])).toEqual({ 0: "greeting.title", 1: "__photo", 2: "brand.logo" })
  expect(autoMap(["Headshot"])).toEqual({ 0: "__photo" })
})

test("image cells resolve by file name, by URL, and report what they cannot", async () => {
  const sheet = parseCsv(
    "Name,Photo\nAyesha,ayesha.png\nBilal,https://example.com/bilal.jpg\nFatima,missing.png\nOmar,https://example.com/gone.jpg\n",
  )
  const files = new Map([["ayesha.png", "data:image/png;base64,AAA"]])
  const fetched: string[] = []
  const { sheet: prepared, problems } = await prepareSheetImages(sheet, { 1: "__photo" }, files, async (url) => {
    fetched.push(url)
    if (url.includes("gone")) throw new Error("the server answered 404")
    return "data:image/jpeg;base64,BBB"
  })
  expect(prepared.rows.map((r) => r[1])).toEqual(["data:image/png;base64,AAA", "data:image/jpeg;base64,BBB", "", ""])
  expect(fetched).toHaveLength(2)
  expect(problems).toHaveLength(2)
  expect(problems[0]).toMatchObject({ row: 3, header: "Photo", value: "missing.png" })
  expect(problems[1].reason).toContain("404")
  // The original sheet is untouched.
  expect(sheet.rows[0][1]).toBe("ayesha.png")
})

test("the same image URL is fetched once, however many rows use it", async () => {
  const sheet = parseCsv("Photo\nhttps://example.com/a.jpg\nhttps://example.com/a.jpg\n")
  let calls = 0
  const { sheet: prepared } = await prepareSheetImages(sheet, { 0: "__photo" }, new Map(), async () => {
    calls++
    return "data:image/jpeg;base64,CCC"
  })
  expect(calls).toBe(1)
  expect(prepared.rows[1][0]).toBe("data:image/jpeg;base64,CCC")
})

test("a photo cell sets the design photo, and long text is told to fit", () => {
  const design = createDesign("certificate")
  const row = applyRow(
    design,
    ["A very long recipient name that would spill", "data:image/png;base64,AAA"],
    { 0: "greeting.title", 1: "__photo" },
    { fitText: true },
  )
  expect(row.content.photo.src).toBe("data:image/png;base64,AAA")
  const name = row.elements.find((el) => el.binding === "greeting.title")
  expect(name?.style?.layout?.fit).toBe("shrink")
  const course = row.elements.find((el) => el.binding === "badge")
  expect(course?.style?.layout?.fit).toBeUndefined()

  const unfitted = applyRow(design, ["Short"], { 0: "greeting.title" }, { fitText: false })
  expect(unfitted.elements.find((el) => el.binding === "greeting.title")?.style?.layout?.fit).toBeUndefined()
})

test("a design knows whether it can show a QR code", () => {
  expect(designHasQr(createDesign("editorial"))).toBe(true)
  const cert = createDesign("certificate")
  expect(designHasQr(cert)).toBe(false)
  cert.elements.push({ id: "q1", name: "QR code", type: "qr", x: 0, y: 0, w: 120, h: 120 })
  expect(designHasQr(cert)).toBe(true)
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

/** An 8×8 red PNG. */
const RED_PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFElEQVR4nGO8o6bGgA0wYRUdtBIA7K4BOPI6KcUAAAAASUVORK5CYII=", "base64")

test("a photo file name matches an added image, and a missing one is reported", async ({ page }) => {
  await openBulkPanel(page)
  await page.getByLabel("Spreadsheet file").setInputFiles({
    name: "people.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("Name,Photo\nAyesha Khan,ayesha.png\nBilal Ahmed,bilal.png\n"),
  })
  await expect(page.locator("aside").getByLabel("Photo", { exact: true })).toContainText("Photo (URL or file name)")
  await expect(page.getByText(/Row 1: Photo “ayesha\.png” was not among/)).toBeVisible()

  await page.getByLabel("Image files").setInputFiles({ name: "ayesha.png", mimeType: "image/png", buffer: RED_PNG })
  await expect(page.getByText("1 file added: ayesha.png")).toBeVisible()
  await expect(page.getByText(/Row 2: Photo “bilal\.png” was not among/)).toBeVisible()
  await expect(page.getByText(/Row 1:/)).toHaveCount(0)

  await page.getByRole("radio", { name: "PNG ZIP" }).click()
  await page.getByLabel("Width", { exact: true }).fill("480")
  await page.keyboard.press("Enter")
  const downloadPromise = page.waitForEvent("download", { timeout: 60_000 })
  await page.getByRole("button", { name: "Export 2 designs" }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe("my-first-flyer-bulk.zip")
})

test("a mapped QR link on a design without a QR code says so", async ({ page }) => {
  await openBulkPanel(page)
  // The certificate template has no QR element or section.
  await page.getByTitle("Templates (1)").click()
  await page.locator("aside section").getByRole("button", { name: /^Certificate/ }).first().click()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Bulk", exact: true }).click()
  await page.getByRole("button", { name: "Try sample data" }).click()
  await expect(page.getByText(/this design has no QR code/)).toBeVisible()
})
