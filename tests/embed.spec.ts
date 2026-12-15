import { expect, test, type Page } from "@playwright/test"
import { embedSnippet, embedUrl, isEmbedMode, readEmbedMessage } from "../src/lib/embed"

/**
 * The embed SDK (Stage 10, Platform): the editor inside another app,
 * exports and saves back through callbacks.
 */

test("embed mode and host messages are checked", () => {
  expect(isEmbedMode("?embed=1", "/")).toBe(true)
  expect(isEmbedMode("", "/embed")).toBe(true)
  expect(isEmbedMode("?template=sale", "/")).toBe(false)

  expect(readEmbedMessage({ paperlume: "embed", type: "get-design" })).toEqual({ type: "get-design" })
  expect(readEmbedMessage({ paperlume: "embed", type: "export", format: "exe", width: 99999 })).toEqual({
    type: "export",
    format: "png",
    width: 4000,
  })
  expect(readEmbedMessage({ paperlume: "embed", type: "open", template: "sale", fields: { "headline.lead": "Hi", bad: 3 } })).toEqual({
    type: "open",
    template: "sale",
    fields: { "headline.lead": "Hi" },
    design: undefined,
  })
  expect(readEmbedMessage({ type: "export" })).toBeNull()
  expect(readEmbedMessage({ paperlume: "embed", type: "eval" })).toBeNull()

  expect(embedUrl("https://x.example/", "sale")).toBe("https://x.example/embed?template=sale")
  expect(embedSnippet("https://x.example")).toContain("paperlume-sdk.js")
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("a host page embeds the editor and receives an export", async ({ page }) => {
  await page.goto("/")
  const origin = new URL(page.url()).origin
  await page.setContent(`
    <div id="editor" style="height:640px"></div>
    <script src="${origin}/paperlume-sdk.js"></script>
    <script>
      window.events = [];
      window.editor = Paperlume.embed("#editor", {
        template: "sale",
        fields: { "headline.lead": "Embedded headline" },
        onReady: () => window.events.push("ready"),
        onExport: ({ filename }) => window.events.push("exported:" + filename),
        onDesign: ({ design }) => window.events.push("design:" + design.content.headline.lead),
      });
    </script>
  `)

  await page.waitForFunction(() => (window as unknown as { events: string[] }).events.includes("ready"), null, {
    timeout: 30_000,
  })
  // The embedded editor is the real editor, with the host's words in it.
  const frame = page.frameLocator("iframe[title='Paperlume editor']")
  await expect(frame.getByText("Embedded headline")).toBeVisible({ timeout: 20_000 })

  await page.evaluate(() => (window as unknown as { editor: { getDesign: () => void } }).editor.getDesign())
  await page.waitForFunction(
    () => (window as unknown as { events: string[] }).events.some((e) => e.startsWith("design:Embedded headline")),
    null,
    { timeout: 15_000 },
  )

  await page.evaluate(() =>
    (window as unknown as { editor: { exportImage: (f: string, w: number) => void } }).editor.exportImage("png", 600),
  )
  await page.waitForFunction(
    () => (window as unknown as { events: string[] }).events.some((e) => e.startsWith("exported:")),
    null,
    { timeout: 30_000 },
  )
})

test("the panel demo embeds the editor", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Platform", exact: true }).click()
  const panel = page.locator("aside")
  await panel.getByRole("button", { name: /Embed SDK/ }).click()
  await expect(panel.getByText(/Paperlume\.embed/)).toBeVisible()
  await panel.getByRole("button", { name: "Try the live embed" }).click()
  await expect(panel.locator("iframe[title='Paperlume editor demo']")).toBeVisible()
})
