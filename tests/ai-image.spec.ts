import { readFileSync } from "fs"
import { expect, test, type Page } from "@playwright/test"
import { addJpegAiLabel, addPngAiLabel, addWebpExif, embedAltText, svgWithAiLabel } from "../src/lib/alttext"
import { createDesign } from "../src/lib/design"
import { designHasAIImages, generateAIImage, newAIImageElement } from "../src/lib/ai-image"
import { demoProvider } from "../src/lib/ai"

/**
 * AI images (Stage 5): generate an image from a prompt, restyle one
 * that is already there, or grow a photo's edges locally. Every image
 * AI makes is marked on the element itself, and the export labels it
 * in the file's metadata, so it is never passed off as a photo.
 */

test("a design with no AI image is unmarked, and one with is marked", () => {
  const d = createDesign("editorial")
  expect(designHasAIImages(d)).toBe(false)
  d.content.photo.aiGenerated = true
  expect(designHasAIImages(d)).toBe(true)
  d.content.photo.aiGenerated = false
  d.elements = [newAIImageElement("data:image/svg+xml,x", "a loaf")]
  expect(designHasAIImages(d)).toBe(true)
})

test("a generated image element carries its prompt and the AI mark", () => {
  const el = newAIImageElement("data:image/svg+xml,x", "a loaf of bread")
  expect(el.type).toBe("image")
  expect(el.aiGenerated).toBe(true)
  expect(el.aiPrompt).toBe("a loaf of bread")
  expect(el.photo).toBe(false)
})

test("the demo generates a placeholder image", async () => {
  const img = await generateAIImage("a loaf of bread", demoProvider)
  expect(img.src.startsWith("data:image/svg+xml,")).toBe(true)
  expect(img.label).toBe("a loaf of bread")
})

test("a PNG export labels an AI-made image, and an ordinary one is untouched", async () => {
  const png = readFileSync("tests/fixtures/small-photo.png")
  const plain = await embedAltText(new Blob([png as BlobPart], { type: "image/png" }), "png", "A design.")
  expect(Buffer.from(await plain.arrayBuffer()).toString("latin1")).not.toContain("AI-Generated")
  const labelled = await embedAltText(new Blob([png as BlobPart], { type: "image/png" }), "png", "A design.", true)
  const text = Buffer.from(await labelled.arrayBuffer()).toString("latin1")
  expect(text).toContain("AI-Generated")
  expect(text).toContain("Description")
})

test("the PNG, JPEG and WebP labellers write the mark", () => {
  const png = readFileSync("tests/fixtures/small-photo.png")
  expect(Buffer.from(addPngAiLabel(new Uint8Array(png))).toString("latin1")).toContain("AI-Generated")
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9])
  const labelledJpeg = addJpegAiLabel(jpeg)
  expect(labelledJpeg[0]).toBe(0xff)
  expect(labelledJpeg[1]).toBe(0xd8)
  expect(Buffer.from(labelledJpeg).toString("latin1")).toContain("AI-Generated")
  const webp = new Uint8Array([
    ...new TextEncoder().encode("RIFF"),
    16, 0, 0, 0,
    ...new TextEncoder().encode("WEBPVP8 "),
    4, 0, 0, 0, 1, 2, 3, 4,
  ])
  const labelledWebp = addWebpExif(webp, "A design.", true)
  expect(Buffer.from(labelledWebp).toString("latin1")).toContain("AI-generated image")
  expect(Buffer.from(labelledWebp).toString("latin1")).toContain("A design.")
})

test("an SVG export notes the AI images in a comment", () => {
  const out = svgWithAiLabel('<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>')
  expect(out).toContain("<!-- AI-generated images included -->")
})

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

test("expanding the design photo grows it, through the panel", async ({ page }) => {
  const png = readFileSync("tests/fixtures/small-photo.png")
  const src = `data:image/png;base64,${png.toString("base64")}`
  const library = JSON.stringify({
    version: 1,
    designs: [
      {
        id: "expand-1",
        name: "Expand design",
        templateId: "editorial",
        format: "flyer-4x5",
        style: {},
        content: { photo: { src, seed: 3, x: 50, y: 30, zoom: 1, flip: false, grayscale: 0, brightness: 1, contrast: 1, saturate: 1 } },
        hidden: [],
        elements: [],
        updatedAt: Date.now(),
      },
    ],
    currentId: "expand-1",
  })
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", library)
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Expand design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
  await page.locator('#design-canvas [data-k="photo"]').click()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Smart help", exact: true }).click()
  await page.getByRole("button", { name: "Images", exact: true }).click()
  await page.getByRole("button", { name: "Expand this photo", exact: true }).click()
  await expect(page.getByText("Photo expanded. Undo brings it back.")).toBeVisible()
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

test("generating an image adds it to the design, marked as AI-made", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Smart help", exact: true }).click()
  await page.getByRole("button", { name: "Images", exact: true }).click()
  await page.getByLabel("Describe an image").fill("a loaf of bread")
  await page.getByRole("button", { name: "Generate image", exact: true }).click()
  await expect(page.getByRole("img", { name: "a loaf of bread" })).toBeVisible()
  await page.getByRole("button", { name: "Add to design", exact: true }).click()
  await expect(page.getByText("AI image added. Undo removes it.")).toBeVisible()
  await expect(page.getByText("This design has AI-made images. Exports label them.")).toBeVisible()
})
