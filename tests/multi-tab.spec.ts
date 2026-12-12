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

  // "Saving…" lasts about 250 ms, shorter than a polling assertion can
  // reliably catch under load. Record every header state with a
  // MutationObserver instead, then assert on the recording.
  await page.evaluate(() => {
    const header = document.querySelector("header")!
    const seen: string[] = []
    const push = () => {
      const t = header.innerText
      const s = t.includes("Saving") ? "Saving" : t.includes("Saved") ? "Saved" : "other"
      if (seen[seen.length - 1] !== s) seen.push(s)
    }
    push()
    new MutationObserver(push).observe(header, { childList: true, subtree: true, characterData: true })
    ;(window as unknown as { __saveStates: string[] }).__saveStates = seen
  })

  await page.locator("header").getByTitle("Rename").click()
  await page.getByRole("textbox", { name: "Name" }).fill("Renamed for the save check")
  await page.getByRole("button", { name: "Save", exact: true }).click()
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __saveStates: string[] }).__saveStates), { timeout: 5000 })
    .toContain("Saving")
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
  // The goodbye arrives on pagehide; if it is ever lost, the stale entry
  // expires after 12 s, so allow past that before calling it a failure.
  await expect(page.getByRole("status")).toHaveCount(0, { timeout: 15_000 })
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
