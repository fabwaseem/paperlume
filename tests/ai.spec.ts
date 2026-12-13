import { expect, test, type Page } from "@playwright/test"
import {
  aiPrivacyNote,
  demoProvider,
  estimateCost,
  getAIProvider,
  getAISettings,
  type AISettings,
} from "../src/lib/ai"

/**
 * Smart help (Stage 5, Feature 1): the AI provider interface and
 * settings. The user picks the built-in demo (free, in this browser)
 * or their own key for an OpenAI-compatible API, stored in this
 * browser only. Every action shows its cost before it runs.
 */

const DEMO: AISettings = { provider: "demo", key: "", endpoint: "https://api.openai.com/v1", model: "gpt-4o-mini" }
const KEYED: AISettings = { provider: "openai", key: "sk-test", endpoint: "https://api.openai.com/v1", model: "gpt-4o-mini" }

test("the demo rewrites a headline, shorter and longer, deterministically", async () => {
  expect(await demoProvider.rewrite({ text: "Software that does real work for busy teams. Built end to end, from the first call to handover.", kind: "headline" })).toBe(
    "Software that does real work for busy teams.",
  )
  expect(await demoProvider.rewrite({ text: "One two three four five six seven eight nine ten eleven", kind: "shorter" })).toBe(
    "One two three four five six seven eight…",
  )
  expect(await demoProvider.rewrite({ text: "Warm bread daily.", kind: "longer" })).toBe("Warm bread daily. And more, in one place.")
})

test("the demo shifts tone and applies a brand voice", async () => {
  expect(await demoProvider.rewrite({ text: "Hey, come by.", kind: "friendlier" })).toBe("Hey, come by!")
  expect(await demoProvider.rewrite({ text: "Hey, come by!", kind: "formal" })).toBe("Hello, come by.")
  expect(await demoProvider.rewrite({ text: "Our coffee.", kind: "brand-voice", voice: "warm and plain" })).toBe("Our coffee. (warm and plain)")
  expect(await demoProvider.rewrite({ text: "Our coffee.", kind: "brand-voice" })).toBe("Our coffee.")
})

test("the demo translation marks the language and runs longer", async () => {
  const out = await demoProvider.translate({ text: "Fresh bakes daily.", lang: "es" })
  expect(out.startsWith("[es]")).toBe(true)
  expect(out.length).toBeGreaterThan("Fresh bakes daily.".length)
})

test("the demo text-to-design returns a complete brief", async () => {
  const brief = await demoProvider.textToDesign("a flyer for a bakery")
  expect(brief.kind).toBe("flyer")
  expect(brief.headline.length).toBeGreaterThan(0)
  expect(brief.lede.length).toBeGreaterThan(0)
  expect(brief.cta.length).toBeGreaterThan(0)
  expect(brief.palette.accent).toMatch(/^#[0-9a-f]{6}$/)
})

test("the demo draws a placeholder image and writes alt text and a caption", async () => {
  const img = await demoProvider.generateImage({ prompt: "a loaf of bread", width: 600, height: 400 })
  expect(img.src.startsWith("data:image/svg+xml,")).toBe(true)
  expect(img.label.length).toBeGreaterThan(0)
  expect(await demoProvider.altText({ context: "a bakery flyer" })).toBe("A design about a bakery flyer.")
  const social = await demoProvider.social({ context: "Fresh bakes every morning" })
  expect(social.caption.length).toBeGreaterThan(0)
  expect(social.hashtags.every((h) => h.startsWith("#"))).toBe(true)
})

test("the demo is free and a keyed run shows a small estimate", () => {
  expect(estimateCost("rewrite", 200, DEMO)).toEqual({ usd: 0, label: "Free with the built-in demo" })
  const keyed = estimateCost("rewrite", 200, KEYED)
  expect(keyed.usd).toBeGreaterThan(0)
  expect(keyed.usd).toBeLessThan(0.01)
  expect(keyed.label).toMatch(/cent/)
})

test("the privacy note says what leaves the browser, or that nothing does", () => {
  expect(aiPrivacyNote(DEMO)).toBe("Runs in this browser with the built-in demo. Nothing is sent anywhere.")
  expect(aiPrivacyNote(KEYED)).toContain("Sends only the text this action needs")
  expect(aiPrivacyNote(KEYED)).toContain("https://api.openai.com/v1")
})

test("no key means the demo, even when the provider is set to a keyed one", () => {
  expect(getAIProvider({ ...KEYED, key: "" }).id).toBe("demo")
  expect(getAIProvider(KEYED).id).toBe("openai")
  expect(getAISettings().provider).toBe("demo")
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

async function openAiPanel(page: Page) {
  await page.goto("/")
  await waitForStudio(page)
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Smart help", exact: true }).click()
  await expect(page.getByRole("heading", { name: "Smart help" })).toBeVisible()
}

test("the Smart help panel shows the settings and the demo note", async ({ page }) => {
  await openAiPanel(page)
  await expect(page.getByText("The built-in demo runs in this browser and needs no key.")).toBeVisible()
  await expect(page.getByText("Runs in this browser with the built-in demo. Nothing is sent anywhere.").first()).toBeVisible()
  await expect(page.getByText("Layout suggestions and spell check, free in this browser.")).toBeVisible()
})

test("a key can be saved, survives a reload, and can be removed", async ({ page }) => {
  await openAiPanel(page)
  await page.getByRole("radio", { name: "OpenAI-compatible API" }).click()
  await expect(page.getByLabel("AI API key")).toBeVisible()
  await page.getByLabel("AI API key").fill("sk-test-key")
  await page.getByRole("button", { name: "Save key" }).click()
  await expect(page.getByText("Key saved in this browser.")).toBeVisible()
  await page.reload()
  await waitForStudio(page)
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Smart help", exact: true }).click()
  await expect(page.getByText("Key saved in this browser.")).toBeVisible()
  await page.getByRole("button", { name: "Remove key" }).click()
  await expect(page.getByLabel("AI API key")).toBeVisible()
})
