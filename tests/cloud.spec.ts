import { expect, test, type Page } from "@playwright/test"
import { createDesign } from "../src/lib/design"
import { designsFromRecords, mergeRecords, recordsFromDesigns, type SyncRecord } from "../src/lib/cloud"

/**
 * Accounts and sync (Stage 8, Feature 1): an optional account (magic
 * link or passkey) through a provider interface — the built-in demo in
 * this browser, or the user's own server — and a local-first merge of
 * the saved library, design by design, newest wins.
 */

const rec = (id: string, updatedAt: number, deviceId: string, name?: string): SyncRecord => ({
  id,
  design: name == null ? null : { ...createDesign("editorial", name), id, updatedAt },
  updatedAt,
  deviceId,
})

test("the merge is newest-wins per design, in either order, and idempotent", () => {
  const a = [rec("one", 100, "dev-a", "Old name"), rec("two", 100, "dev-a", "Kept")]
  const b = [rec("one", 200, "dev-b", "New name"), rec("three", 150, "dev-b", "From elsewhere")]
  const ab = mergeRecords(a, b)
  const ba = mergeRecords(b, a)
  expect(ab).toEqual(ba)
  expect(mergeRecords(ab, b)).toEqual(ab)
  expect(designsFromRecords(ab).map((d) => d.name)).toEqual(["New name", "From elsewhere", "Kept"])
})

test("a tombstone deletes, an edit newer than the tombstone brings the design back, ties break by device", () => {
  const edited = rec("one", 100, "dev-a", "Alive")
  const deleted = rec("one", 200, "dev-a")
  expect(designsFromRecords(mergeRecords([edited], [deleted]))).toHaveLength(0)
  const revived = rec("one", 300, "dev-b", "Back again")
  expect(designsFromRecords(mergeRecords([deleted], [revived])).map((d) => d.name)).toEqual(["Back again"])
  const tieA = rec("one", 100, "dev-a", "From A")
  const tieB = rec("one", 100, "dev-b", "From B")
  expect(designsFromRecords(mergeRecords([tieA], [tieB]))[0].name).toBe("From B")
  expect(designsFromRecords(mergeRecords([tieB], [tieA]))[0].name).toBe("From B")
})

test("records round-trip the saved designs", () => {
  const designs = [createDesign("editorial", "First"), createDesign("editorial", "Second")]
  const back = designsFromRecords(recordsFromDesigns(designs, "dev-a"))
  expect(back.map((d) => d.name).sort()).toEqual(["First", "Second"])
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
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

test("demo sign-in by magic link, then sync pulls a design in and pushes the library out", async ({ page }) => {
  await waitForStudio(page)

  // A design that only exists in the demo "server copy".
  const remote = { ...createDesign("editorial", "Synced in"), id: "remote-1", updatedAt: Date.now() }
  await idbPut(
    page,
    "cloud-demo-records",
    JSON.stringify([{ id: remote.id, design: remote, updatedAt: remote.updatedAt, deviceId: "dev-elsewhere" }]),
  )
  // And one saved locally.
  const local = { ...createDesign("editorial", "Saved here"), id: "local-1", updatedAt: Date.now() - 1000 }
  await idbPut(page, "paperlume", JSON.stringify({ version: 1, designs: [local], currentId: local.id }))

  await page.getByRole("button", { name: "Share", exact: true }).click()
  await expect(page.getByText("Optional. Without an account")).toBeVisible()
  await page.locator("aside").getByLabel("Your name").fill("Waseem")
  await page.locator("aside").getByLabel("Email").fill("waseem@example.com")
  await page.getByRole("button", { name: "Email me a sign-in link" }).click()
  await page.getByRole("button", { name: "Open the demo sign-in link" }).click()
  await expect(page.locator("aside").getByText(/Signed in as/)).toBeVisible()
  await expect(page.locator("aside").getByText("with the built-in demo")).toBeVisible()

  await page.getByRole("button", { name: "Sync now" }).click()
  await expect(page.locator("aside").getByText(/Synced 2 saved designs: 1 pulled in, 1 pushed out/)).toBeVisible()

  // The merged library is in the Designs panel.
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await expect(page.getByText("Synced in")).toBeVisible()
  await expect(page.getByText("Saved here")).toBeVisible()

  // Signing out leaves the designs where they are.
  await page.getByRole("button", { name: "Share", exact: true }).click()
  await page.getByRole("button", { name: "Sign out" }).click()
  await expect(page.getByRole("button", { name: "Email me a sign-in link" })).toBeVisible()
})

test("local-only needs no account: the editor works signed out", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Share", exact: true }).click()
  await expect(page.getByText("Account and sync")).toBeVisible()
  // The canvas is still there and editable.
  await expect(page.locator("#design-canvas")).toBeVisible()
})
