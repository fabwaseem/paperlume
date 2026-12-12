import { test, expect, type Page } from "@playwright/test"
import { DamagedLibraryError, parseLibrary } from "../src/lib/library"

/**
 * The saved library lives in IndexedDB (database "paperlume", store "kv",
 * key "paperlume"). Nothing is written on load and nothing loads on its
 * own: an old localStorage save moves over when the Designs panel opens,
 * and only an explicit Save, a download, or a backup restore writes.
 * These tests drive the real app in a real browser, except for the
 * format checks, which are pure.
 */

async function idbValue(page: Page, key: string): Promise<string | null> {
  return page.evaluate(async (k) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open("paperlume")
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
    const value = await new Promise<unknown>((resolve, reject) => {
      const req = db.transaction("kv", "readonly").objectStore("kv").get(k)
      req.onsuccess = () => resolve(req.result ?? null)
      req.onerror = () => reject(req.error)
    })
    db.close()
    return typeof value === "string" ? value : null
  }, key)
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

/** The header shows the design name once the studio has mounted. */
async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

async function renameDesign(page: Page, name: string) {
  await page.locator("header").getByTitle("Rename").click()
  await page.getByRole("textbox", { name: "Name" }).fill(name)
  await page.getByRole("dialog", { name: "Rename design" }).getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText(name, { exact: true }).first()).toBeVisible()
}

/** The header Save button. Waits until the header says Saved. */
async function saveDesign(page: Page) {
  // The rename dialog lives inside the header, so wait until it has
  // closed: its Save button would otherwise match this selector too.
  await expect(page.getByRole("dialog", { name: "Rename design" })).toHaveCount(0)
  await page.locator("header").getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("Saved", { exact: true })).toBeVisible({ timeout: 5000 })
}

async function openSavedDesign(page: Page, name: string) {
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: name }).locator("button").first().click()
  await expect(page.getByText(name, { exact: true }).first()).toBeVisible()
}

test("parseLibrary reads the current shape and the old persist shape", () => {
  const design = { id: "d1", templateId: "editorial", name: "Flyer", content: {}, style: {}, format: "a4", updatedAt: 1 }
  const current = parseLibrary(JSON.stringify({ version: 1, designs: [design], currentId: "d1" }))
  expect(current.designs).toHaveLength(1)
  expect(current.designs[0].name).toBe("Flyer")
  // Sparse fields are filled in, the way the old migration did.
  expect(current.designs[0].elements).toEqual([])
  expect(current.designs[0].style.paper).toBeDefined()
  const old = parseLibrary(JSON.stringify({ state: { designs: [design], currentId: "d1" }, version: 2 }))
  expect(old.designs).toHaveLength(1)
  expect(old.currentId).toBe("d1")
})

test("parseLibrary rejects damaged saves", () => {
  expect(() => parseLibrary("not json")).toThrow(DamagedLibraryError)
  expect(() => parseLibrary(JSON.stringify({ designs: "oops" }))).toThrow(DamagedLibraryError)
  expect(() => parseLibrary(JSON.stringify({ designs: [{ id: 1 }] }))).toThrow(DamagedLibraryError)
})

test("nothing is written on load", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await page.waitForTimeout(1000)
  expect(await idbValue(page, "paperlume")).toBeNull()
  expect(await page.evaluate(() => localStorage.getItem("paperlume"))).toBeNull()
  // The default design is there, unsaved.
  await expect(page.getByText("Not saved yet")).toBeVisible()
})

test("an old localStorage save appears in the Designs list and opens", async ({ page }) => {
  // A v2 save, as the old version wrote it: sparse on purpose, so the
  // move also has to fill in the missing fields. It is written after
  // load, not with addInitScript: the service worker reloads the page
  // when it takes control, and an init script would re-seed the old
  // value on that reload after the move had already deleted it.
  const old = JSON.stringify({
    state: {
      designs: [
        {
          id: "migrated-1",
          name: "Migrated flyer",
          templateId: "editorial",
          format: "a4",
          style: {},
          content: {},
          hidden: [],
          updatedAt: Date.now(),
        },
      ],
      currentId: "migrated-1",
    },
    version: 2,
  })
  await page.goto("/")
  await waitForStudio(page)
  await page.evaluate((v) => localStorage.setItem("paperlume", v), old)
  // Load does not open it: the default design is showing instead.
  await expect(page.getByText("My first flyer", { exact: true }).first()).toBeVisible()
  await expect(page.getByText("Migrated flyer", { exact: true })).toHaveCount(0)

  await openSavedDesign(page, "Migrated flyer")

  const stored = await idbValue(page, "paperlume")
  expect(stored).toContain("Migrated flyer")
  await expect.poll(async () => page.evaluate(() => localStorage.getItem("paperlume"))).toBeNull()
})

test("an explicit Save persists a rename, and it opens from the list after a reload", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await renameDesign(page, "Summer sale")
  await expect(page.getByText("Unsaved changes")).toBeVisible()
  await saveDesign(page)

  await expect.poll(async () => idbValue(page, "paperlume")).toContain("Summer sale")
  await page.reload()
  await waitForStudio(page)
  // Reload shows the default again, not the saved design.
  await expect(page.getByText("My first flyer", { exact: true }).first()).toBeVisible()
  await expect(page.getByText("Summer sale", { exact: true })).toHaveCount(0)

  await openSavedDesign(page, "Summer sale")
})

test("a multi-megabyte design survives a restart", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await renameDesign(page, "Big photo flyer")
  await saveDesign(page)
  await expect.poll(async () => idbValue(page, "paperlume")).not.toBeNull()
  const stored = await idbValue(page, "paperlume")
  const lib = JSON.parse(stored!)
  const design = lib.designs[0]
  // One photo at about 2.5 MB, roughly twenty phone photos in one design.
  design.content.photo.src = `data:image/jpeg;base64,${"A".repeat(3_400_000)}`
  design.name = "Big photo flyer"
  await idbPut(page, "paperlume", JSON.stringify(lib))
  await page.reload()
  await waitForStudio(page)
  await openSavedDesign(page, "Big photo flyer")
  const after = await idbValue(page, "paperlume")
  expect(after).toContain("Big photo flyer")
  expect(after!.length).toBeGreaterThan(3_000_000)
})
