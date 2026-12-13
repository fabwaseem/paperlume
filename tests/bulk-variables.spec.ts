import { expect, test, type Page } from "@playwright/test"
import { applyRow } from "../src/lib/bulk"
import { createDesign } from "../src/lib/design"
import { designVariables, findVariables, rowValues, substituteVariables } from "../src/lib/variables"

/**
 * Variables and conditional sections (Stage 6, Feature 3): {name} in
 * the design's words fills from the column of that name, {date} and
 * {row} are built in, {#if vip}…{#else}…{/if} shows what a row earns,
 * and a column can hide what it fills when its cell is empty.
 */

test("variables are found in text, conditionals included, without repeats", () => {
  expect(findVariables("Welcome, {name}! Issued {date}. {#if vip}VIP{/if} {Name}")).toEqual(["name", "date", "vip"])
  expect(findVariables("No variables here")).toEqual([])
})

test("substitution fills known variables and leaves unknown ones visible", () => {
  const values = rowValues(["Name", "Course"], ["Ayesha Khan", "Design"], 0, new Date(2026, 11, 14))
  expect(substituteVariables("Welcome, {name}, to {course}.", values)).toBe("Welcome, Ayesha Khan, to Design.")
  expect(substituteVariables("Issued {date}, row {row}.", values)).toBe("Issued 14 December 2026, row 1.")
  expect(substituteVariables("Hello {nickname}", values)).toBe("Hello {nickname}")
})

test("a column named Date wins over the built-in", () => {
  const values = rowValues(["Date"], ["1 January 2027"], 0, new Date(2026, 11, 14))
  expect(substituteVariables("{date}", values)).toBe("1 January 2027")
})

test("conditionals show the part a row earns, and nest", () => {
  const vip = rowValues(["Vip"], ["yes"], 0)
  const plain = rowValues(["Vip"], [""], 0)
  const text = "{#if vip}VIP lounge access.{#else}General entry.{/if}"
  expect(substituteVariables(text, vip)).toBe("VIP lounge access.")
  expect(substituteVariables(text, plain)).toBe("General entry.")
  expect(substituteVariables("{#if vip}VIP{#if vip} plus guest{/if}{/if}", vip)).toBe("VIP plus guest")
  expect(substituteVariables("{#if vip}VIP{/if} entry", plain)).toBe(" entry")
  for (const no of ["no", "false", "0", "off", " "]) {
    expect(substituteVariables(text, rowValues(["Vip"], [no], 0))).toBe("General entry.")
  }
})

test("a design's variables are scanned from content and free text", () => {
  const design = createDesign("certificate")
  design.content.headline.lead = "Certificate for {name}"
  design.elements.push({ id: "v1", name: "Note", type: "text", x: 0, y: 0, w: 300, h: 40, text: "Issued {date} · {name}" })
  expect(designVariables(design)).toEqual(["name", "date"])
})

test("a row fills variables everywhere and hides empty sections", () => {
  const design = createDesign("certificate")
  design.content.headline.lead = "Welcome, {name}"
  const values = rowValues(["Name", "Course"], ["Ayesha Khan", ""], 2, new Date(2026, 11, 14))
  const row = applyRow(design, ["Ayesha Khan", ""], { 0: "greeting.title", 1: "badge" }, { variables: values, hideWhenEmpty: [1] })
  expect(row.content.headline.lead).toBe("Welcome, Ayesha Khan")
  expect(row.hidden).toContain("badge")
  expect(row.elements.find((el) => el.binding === "badge")?.hidden).toBe(true)
  expect(row.elements.find((el) => el.binding === "greeting.title")?.hidden).toBeUndefined()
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

test("variables in a saved design fill from the sheet, matched in the panel", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(
    page,
    "paperlume",
    JSON.stringify({
      version: 1,
      designs: [
        {
          id: "vars-1",
          name: "Welcome card",
          templateId: "editorial",
          format: "flyer-4x5",
          style: {},
          content: {
            headline: { lead: "Welcome, {name}!", accent: "Issued {date}" },
            lede: "{#if vip}VIP lounge access is yours.{#else}General entry, doors at seven.{/if}",
          },
          hidden: [],
          elements: [],
          updatedAt: Date.now(),
        },
      ],
      currentId: "vars-1",
    }),
  )
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: "Welcome card" }).locator("button").first().click()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Bulk", exact: true }).click()
  await expect(page.getByRole("heading", { name: "Bulk create" })).toBeVisible()

  await page.getByRole("button", { name: "Paste rows instead" }).click()
  await page.getByLabel("Pasted rows").fill("Name,Vip\nAyesha Khan,yes\nBilal Ahmed,\n")
  await page.getByRole("button", { name: "Use pasted rows" }).click()

  await expect(page.getByText("Variables in this design")).toBeVisible()
  await expect(page.getByText("from the Name column")).toBeVisible()
  await expect(page.getByText("from the Vip column")).toBeVisible()
  await expect(page.getByText("built in")).toBeVisible()
  await expect(page.getByText("welcome-card-2")).toBeVisible()

  await page.getByLabel("Width", { exact: true }).fill("600")
  await page.keyboard.press("Enter")
  const downloadPromise = page.waitForEvent("download", { timeout: 60_000 })
  await page.getByRole("button", { name: "Export 2 designs" }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe("welcome-card-bulk.pdf")
  const { readFile } = await import("node:fs/promises")
  const bytes = await readFile((await download.path())!)
  expect((bytes.toString("latin1").match(/\/Type\s*\/Page\b(?!s)/g) ?? []).length).toBe(2)
})
