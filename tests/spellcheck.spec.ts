import { expect, test, type Page } from "@playwright/test"
import { createDesign } from "../src/lib/design"
import { applySpellingFix, checkDesignSpelling, checkSpelling, replaceWord, suggest } from "../src/lib/spellcheck"

/**
 * Spell check (Stage 5, browser-free): a dictionary check over the
 * design's own words. Names, numbers, links and acronyms are never
 * flagged. Every fix is a normal edit, so it is one undo step.
 */

test("a transposed word suggests the right word first", () => {
  expect(suggest("teh")[0]).toBe("the")
  expect(suggest("recieve")[0]).toBe("receive")
  expect(suggest("seperate")[0]).toBe("separate")
})

test("common words pass and typos are flagged in order", () => {
  expect(checkSpelling("Fresh bakes every morning.")).toEqual([])
  const found = checkSpelling("Fresh bakes, teh best in town. Recieve our newletter.")
  expect(found.map((f) => f.word)).toEqual(["teh", "Recieve", "newletter"])
  expect(found[0].suggestions[0]).toBe("the")
  expect(found[1].suggestions[0]).toBe("receive")
  expect(found[2].suggestions[0]).toBe("newsletter")
})

test("numbers, links, emails, acronyms and names are never flagged", () => {
  expect(checkSpelling("Call 0300 1234567 or visit fabwaseem.com, email waseemaofficial@gmail.com.")).toEqual([])
  expect(checkSpelling("The NASA team and Waseem met in Lahore.")).toEqual([])
  expect(checkSpelling("Don't stop, we've got this.")).toEqual([])
})

test("a word added to the dictionary stops flagging", () => {
  expect(checkSpelling("Zqxford opens today.")).toHaveLength(1)
  expect(checkSpelling("Zqxford opens today.", ["zqxford"])).toEqual([])
})

test("replacing a flagged word keeps the rest of the text", () => {
  const field = { kind: "content" as const, path: "headline.lead", label: "Headline", text: "Fresh bakes, teh best in town." }
  const issue = checkSpelling(field.text)[0]
  expect(replaceWord(field, issue, "the")).toBe("Fresh bakes, the best in town.")
})

test("a design's misspellings are found in its fields, and the fix lands", () => {
  const d = createDesign("editorial")
  d.content.headline.lead = "Fresh bakes, teh best in town."
  d.content.lede = "Warm bread daily."
  d.elements = [{ id: "t1", name: "Note", type: "text", x: 100, y: 100, w: 300, h: 60, text: "Opne from seven." }]
  const found = checkDesignSpelling(d)
  expect(found.map((f) => f.word)).toEqual(["teh", "Opne"])
  const fix = found[1]
  applySpellingFix(d, fix.field, fix, "Open")
  expect(d.elements[0].text).toBe("Open from seven.")
  const head = found[0]
  applySpellingFix(d, head.field, head, "the")
  expect(d.content.headline.lead).toBe("Fresh bakes, the best in town.")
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
        id: "spell-1",
        name: "Spelling design",
        templateId: "editorial",
        format: "flyer-4x5",
        style: {},
        content: { headline: { lead: "Fresh bakes, teh best in town.", accent: "Built end to end." } },
        hidden: [],
        elements: [],
        updatedAt: Date.now(),
      },
    ],
    currentId: "spell-1",
  })
}

test("checking spelling lists the typo, and picking a suggestion fixes it", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", library())
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Spelling design" }).locator("button").first().click()
  await expect(page.getByLabel("Headline", { exact: true })).toBeVisible()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Smart help", exact: true }).click()
  await page.getByRole("button", { name: "Spelling", exact: true }).click()
  await page.getByRole("button", { name: "Check spelling", exact: true }).click()
  await expect(page.getByText("Headline: “teh”")).toBeVisible()
  await page.locator("li", { hasText: "Headline: “teh”" }).getByRole("button", { name: "the", exact: true }).click()
  await expect(page.getByText("Headline: “teh”")).toHaveCount(0)
  await expect(page.getByText("No misspellings found.")).toBeVisible()
})
