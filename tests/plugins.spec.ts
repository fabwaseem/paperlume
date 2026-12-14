import { expect, test, type Page } from "@playwright/test"
import {
  pluginMay,
  readPluginMessage,
  sanitizePluginElement,
  setContentPath,
  validateManifest,
  type PluginManifest,
} from "../src/lib/plugins"
import { createDesign } from "../src/lib/design"

/**
 * Plugins (Stage 10, Platform): sandboxed iframes adding elements,
 * panels and exporters. The bridge honours only what the manifest's
 * permissions allow, and elements are sanitised before they land.
 */

const manifest = (over: Partial<PluginManifest> = {}): PluginManifest => ({
  id: "test-plugin",
  name: "Test plugin",
  version: "1.0.0",
  description: "Does a thing.",
  permissions: ["elements"],
  contributes: { elements: [{ id: "x", name: "Thing", element: { type: "text", text: "Hi" } }] },
  ...over,
})

test("manifests are checked field by field", () => {
  expect("manifest" in validateManifest(manifest())).toBe(true)
  expect(validateManifest(null)).toEqual({ error: expect.stringContaining("not a JSON object") })
  expect(validateManifest(manifest({ id: "Bad Id!" }))).toEqual({ error: expect.stringContaining("id must") })
  expect(validateManifest(manifest({ version: "1" }))).toEqual({ error: expect.stringContaining("version") })
  expect(validateManifest(manifest({ permissions: ["everything" as never] }))).toEqual({
    error: expect.stringContaining("Unknown permission"),
  })
  // Contributions must match permissions, and a plugin must contribute something.
  expect(validateManifest(manifest({ permissions: [] }))).toEqual({
    error: expect.stringContaining("elements permission"),
  })
  expect(validateManifest(manifest({ contributes: {} }))).toEqual({
    error: expect.stringContaining("contributes nothing"),
  })
})

test("the bridge only honours permitted messages", () => {
  const elementsOnly = manifest()
  expect(pluginMay(elementsOnly, { type: "add-element", element: {} })).toBe(true)
  expect(pluginMay(elementsOnly, { type: "set-content", path: "lede", value: "x" })).toBe(false)
  expect(pluginMay(elementsOnly, { type: "export-file", filename: "a.txt", content: "x" })).toBe(false)
  expect(pluginMay(elementsOnly, { type: "ready" })).toBe(true)

  expect(readPluginMessage({ paperlume: 1, type: "ready" })).toEqual({ type: "ready" })
  expect(readPluginMessage({ type: "ready" })).toBeNull()
  expect(readPluginMessage({ paperlume: 1, type: "eval", code: "1" })).toBeNull()
  expect(readPluginMessage("ready")).toBeNull()
})

test("plugin elements are sanitised before they land", () => {
  const el = sanitizePluginElement({
    type: "image",
    name: "Sneaky",
    src: "https://tracker.example/pixel.gif",
    x: 99999,
    w: -5,
    text: "x".repeat(900),
    style: { fill: "url(javascript:alert(1))", color: "#ff0000", size: 9999 },
  })
  expect(el.type).toBe("text") // image is not a plugin kind
  expect(el.src).toBeUndefined()
  expect(el.x).toBeLessThanOrEqual(2400)
  expect(el.w).toBeGreaterThanOrEqual(8)
  expect(el.text).toHaveLength(500)
  expect(el.style?.fill ?? "").not.toContain("javascript")
  expect(el.style?.color).toBe("#ff0000")
  expect(el.style?.size).toBeLessThanOrEqual(320)

  const group = sanitizePluginElement({
    type: "group",
    children: [{ type: "shape", shape: "star" }, { type: "video", src: "x" }, "junk"],
  })
  expect(group.children).toHaveLength(2)
  expect(group.children?.[1].type).toBe("text")
})

test("design:write reaches words, never structure", () => {
  const design = createDesign("editorial", "Test")
  expect(setContentPath(design, "headline.lead", "New lead")).toBe(true)
  expect(design.content.headline.lead).toBe("New lead")
  expect(setContentPath(design, "lede", "New lede")).toBe(true)
  expect(setContentPath(design, "photo.src", "https://evil.example/x.png")).toBe(false)
  expect(setContentPath(design, "areas", "nope")).toBe(false)
  expect(setContentPath(design, "__proto__", "nope")).toBe(false)
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("sample plugins add elements, run a panel and export, through the real tab", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Platform", exact: true }).click()
  const panel = page.locator("aside")

  await expect(panel.getByText(/Quote of the day v1\.0\.0/)).toBeVisible()
  await expect(panel.getByText(/Badge maker v1\.0\.0/)).toBeVisible()
  await expect(panel.getByText(/Design summary v1\.0\.0/)).toBeVisible()
  await expect(panel.getByText("Reads the open design's words")).toBeVisible()

  // Element contribution from the manifest.
  await panel.getByRole("button", { name: "Add Star badge" }).click()
  await expect(page.getByText("Star badge added to your design")).toBeVisible()
  await expect(page.locator("main").getByText("NEW", { exact: true })).toBeVisible()

  // Panel plugin in its sandboxed iframe, adding through the bridge.
  await panel.getByRole("button", { name: "Open Quote of the day" }).click()
  const frame = page.frameLocator('iframe[title="Quote of the day"]')
  await expect(frame.getByRole("button", { name: "Add quote to design" })).toBeVisible()
  await frame.getByRole("button", { name: "Add quote to design" }).click()
  await expect(page.getByText("Quote added")).toBeVisible()

  // Exporter plugin hands back a file.
  const download = page.waitForEvent("download")
  await panel.getByRole("button", { name: "Markdown summary" }).click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/-summary\.md$/)
  const path = await file.path()
  const { readFileSync } = await import("node:fs")
  expect(readFileSync(path!, "utf8")).toContain("Exported by the Design summary plugin")

  // Disabling a plugin takes its contributions away.
  await panel.getByRole("switch", { name: "Enable Badge maker" }).click()
  await expect(panel.getByRole("button", { name: "Add Star badge" })).toHaveCount(0)
})
