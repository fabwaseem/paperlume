import { test, expect, type Page } from "@playwright/test"

/**
 * Autosave state, crash recovery, and two tabs. The header must say what
 * the save is really doing, a tab that died without closing must be noticed
 * on the next start, and a second tab must be announced before edits
 * collide. Two pages in one context share the origin, so BroadcastChannel
 * and IndexedDB both reach across.
 */

/** The header shows the design name once the store has hydrated. */
async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("the header shows Saving then Saved after an edit", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await expect(page.getByText("Saved", { exact: true })).toBeVisible()

  await page.locator("header").getByTitle("Rename").click()
  await page.getByRole("textbox", { name: "Name" }).fill("Renamed for the save check")
  await page.getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("Saving…")).toBeVisible({ timeout: 3000 })
  await expect(page.getByText("Saved", { exact: true })).toBeVisible({ timeout: 5000 })
})

test("a second tab is announced in the first", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await expect(page.getByRole("status")).toHaveCount(0)

  const second = await page.context().newPage()
  await second.goto("/")
  await waitForStudio(second)

  await expect(page.getByRole("status")).toContainText("also open in another tab", { timeout: 10_000 })
  await second.close()
  await expect(page.getByRole("status")).toHaveCount(0, { timeout: 10_000 })
})

test("a crashed session is noticed on the next start", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)

  // Fake a tab that died without closing: a stale session flag from
  // another tab, written and reloaded in one breath so this tab's own
  // heartbeat cannot overwrite it first. The old page's clean-exit
  // handler leaves it alone, because the flag is not its own.
  await page
    .evaluate(async () => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open("paperlume")
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
      })
      await new Promise<void>((resolve, reject) => {
        const req = db
          .transaction("kv", "readwrite")
          .objectStore("kv")
          .put(JSON.stringify({ tabId: "crashed-tab", heartbeat: Date.now() - 60_000 }), "session:alive")
        req.onsuccess = () => resolve()
        req.onerror = () => reject(req.error)
      })
      db.close()
      location.reload()
    })
    .catch(() => {})
  await waitForStudio(page)
  await expect(page.getByText(/closed unexpectedly/)).toBeVisible()
})
