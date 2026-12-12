import { test, expect, type Page } from "@playwright/test"

/**
 * Storage lives in IndexedDB (database "paperlume", store "kv", key
 * "paperlume"). These tests drive the real app in a real browser: a save
 * written by an old version must move over, an edit must survive a reload,
 * and a multi-megabyte design must come back intact.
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

/** The header shows the design name once the store has hydrated. */
async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("migrates a localStorage save into IndexedDB", async ({ page }) => {
  // A v2 save, as the old version wrote it: sparse on purpose, so the
  // migration also has to fill in the missing fields. It is seeded before
  // the app first loads, so the app's own first save cannot beat it.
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
  await page.addInitScript((v) => localStorage.setItem("paperlume", v), old)
  await page.goto("/")
  await waitForStudio(page)
  await expect(page.getByText("Migrated flyer", { exact: true }).first()).toBeVisible()

  const stored = await idbValue(page, "paperlume")
  expect(stored).toContain("Migrated flyer")
  await expect.poll(async () => page.evaluate(() => localStorage.getItem("paperlume"))).toBeNull()
})

test("persists a rename in IndexedDB across a reload", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await page.getByTitle("Rename").click()
  await page.getByRole("textbox", { name: "Name" }).fill("Summer sale")
  await page.getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("Summer sale", { exact: true }).first()).toBeVisible()

  // The write is debounced, so wait until it lands before reloading.
  await expect.poll(async () => idbValue(page, "paperlume")).toContain("Summer sale")
  await page.reload()
  await waitForStudio(page)
  await expect(page.getByText("Summer sale", { exact: true }).first()).toBeVisible()
})

test("a multi-megabyte design survives a restart", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  // The store only writes on a change, so rename first to get a save on disk.
  await page.getByTitle("Rename").click()
  await page.getByRole("textbox", { name: "Name" }).fill("Big photo flyer")
  await page.getByRole("button", { name: "Save", exact: true }).click()
  await expect.poll(async () => idbValue(page, "paperlume")).not.toBeNull()
  const stored = await idbValue(page, "paperlume")
  const state = JSON.parse(stored!)
  const design = state.state.designs[0]
  // One photo at about 2.5 MB, roughly twenty phone photos in one design.
  design.content.photo.src = `data:image/jpeg;base64,${"A".repeat(3_400_000)}`
  design.name = "Big photo flyer"
  await idbPut(page, "paperlume", JSON.stringify(state))
  await page.reload()
  await waitForStudio(page)
  await expect(page.getByText("Big photo flyer", { exact: true }).first()).toBeVisible()
  const after = await idbValue(page, "paperlume")
  expect(after).toContain("Big photo flyer")
  expect(after!.length).toBeGreaterThan(3_000_000)
})
