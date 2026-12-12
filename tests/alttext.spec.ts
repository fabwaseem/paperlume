import { readFile } from "node:fs/promises"
import { test, expect, type Page } from "@playwright/test"
import {
  addJpegExif,
  addPngText,
  addWebpExif,
  assembleAltText,
  buildExifTiff,
  crc32,
  svgWithAlt,
} from "../src/lib/alttext"

/**
 * Alt text is embedded where each format allows it: a PNG text chunk, a
 * JPEG/WebP EXIF tag, an SVG title and description. The byte-level work is
 * tested directly on small real files; the dialog and the export round
 * trip are tested in the browser.
 */

// A 1x1 transparent PNG.
const PNG_1PX = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
)

function pngChunks(bytes: Uint8Array): { type: string; data: Uint8Array; crc: number }[] {
  const out: { type: string; data: Uint8Array; crc: number }[] = []
  let at = 8
  while (at + 8 <= bytes.length) {
    const len = new DataView(bytes.buffer, bytes.byteOffset + at, 4).getUint32(0, false)
    const type = new TextDecoder().decode(bytes.slice(at + 4, at + 8))
    const data = bytes.slice(at + 8, at + 8 + len)
    const crc = new DataView(bytes.buffer, bytes.byteOffset + at + 8 + len, 4).getUint32(0, false)
    out.push({ type, data, crc })
    at += 12 + len
  }
  return out
}

test("crc32 matches the known check value", () => {
  expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926)
})

test("assembleAltText joins the design's words and caps the length", () => {
  expect(assembleAltText("Flyer", "A4", ["Hello", "World"])).toBe("Flyer, A4. Hello World")
  const long = assembleAltText("Flyer", "A4", ["x".repeat(600)])
  expect(long.length).toBeLessThanOrEqual(500)
  expect(long.endsWith("…")).toBe(true)
})

test("addPngText inserts a valid Description chunk", () => {
  const out = addPngText(new Uint8Array(PNG_1PX), "My first flyer. Hello.")
  expect(out.slice(0, 8)).toEqual(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  const chunks = pngChunks(out)
  const text = chunks.find((c) => c.type === "tEXt")
  expect(text).toBeDefined()
  expect(new TextDecoder().decode(text!.data)).toBe("Description\0My first flyer. Hello.")
  // Every chunk's stored CRC matches its contents.
  for (const c of chunks) {
    const typeBytes = new TextEncoder().encode(c.type)
    const joined = new Uint8Array(typeBytes.length + c.data.length)
    joined.set(typeBytes, 0)
    joined.set(c.data, typeBytes.length)
    expect(c.crc).toBe(crc32(joined))
  }
  expect(chunks.at(-1)!.type).toBe("IEND")
})

test("buildExifTiff carries an ImageDescription tag", () => {
  const tiff = buildExifTiff("Hello there")
  expect(new TextDecoder().decode(tiff.slice(0, 4))).toBe("II*\0")
  expect(new TextDecoder().decode(tiff)).toContain("Hello there")
  const view = new DataView(tiff.buffer)
  expect(view.getUint16(8 + 2, true)).toBe(0x010e)
})

test("addJpegExif inserts an APP1 segment after SOI", () => {
  // A minimal JPEG: SOI, then SOS with no scan data. Enough for the container.
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00])
  const out = addJpegExif(jpeg, "Hello there")
  expect(out[0]).toBe(0xff)
  expect(out[1]).toBe(0xd8)
  expect(out[2]).toBe(0xff)
  expect(out[3]).toBe(0xe1)
  expect(new TextDecoder().decode(out.slice(6, 12))).toBe("Exif\0\0")
  expect(new TextDecoder().decode(out)).toContain("Hello there")
})

test("addWebpExif inserts an EXIF chunk and fixes the RIFF size", () => {
  const vp8 = new Uint8Array([0x01, 0x02, 0x03, 0x04])
  const riff = new Uint8Array(12 + 8 + vp8.length)
  riff.set(new TextEncoder().encode("RIFF"), 0)
  new DataView(riff.buffer).setUint32(4, riff.length - 8, true)
  riff.set(new TextEncoder().encode("WEBP"), 8)
  riff.set(new TextEncoder().encode("VP8 "), 12)
  new DataView(riff.buffer).setUint32(16, vp8.length, true)
  riff.set(vp8, 20)
  const out = addWebpExif(riff, "Hello there")
  expect(new TextDecoder().decode(out.slice(0, 4))).toBe("RIFF")
  expect(new DataView(out.buffer).getUint32(4, true)).toBe(out.length - 8)
  expect(new TextDecoder().decode(out)).toContain("EXIF")
  expect(new TextDecoder().decode(out)).toContain("Hello there")
})

test("svgWithAlt adds a title and description", () => {
  const out = svgWithAlt('<svg xmlns="http://www.w3.org/2000/svg"><rect /></svg>', "My <flyer>", "Hello & goodbye")
  expect(out).toContain("<title>My &lt;flyer&gt;</title>")
  expect(out).toContain("<desc>Hello &amp; goodbye</desc>")
})

/** The header shows the design name once the store has hydrated. */
async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

async function openExport(page: Page) {
  await page.getByRole("button", { name: "Export", exact: true }).click()
  await expect(page.getByText("Preflight")).toBeVisible()
}

test("the export dialog shows the generated alt text", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await openExport(page)
  await expect(page.getByLabel("Alt text")).toHaveValue(/Software that does real work/)
})

test("a PNG export carries the description", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await openExport(page)

  const downloadPromise = page.waitForEvent("download")
  await page.getByRole("button", { name: "Export PNG" }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/\.png$/)
  const path = await download.path()
  const bytes = new Uint8Array(await readFile(path!))
  const chunks = pngChunks(bytes)
  const text = chunks.find((c) => c.type === "tEXt" || c.type === "iTXt")
  expect(text).toBeDefined()
  const decoded = new TextDecoder().decode(text!.data)
  expect(decoded).toContain("Description")
  expect(decoded).toContain("My first flyer")
  expect(decoded).toContain("Software that does real work")
})

test("an SVG export carries a title and description", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await openExport(page)

  await page.getByRole("button", { name: "SVG" }).click()
  const downloadPromise = page.waitForEvent("download")
  await page.getByRole("button", { name: "Export SVG" }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/\.svg$/)
  const text = await readFile(await download.path()!, "utf8")
  expect(text).toContain("<title>My first flyer</title>")
  expect(text).toContain("<desc>")
  expect(text).toContain("Software that does real work")
})
