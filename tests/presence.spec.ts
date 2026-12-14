import { expect, test, type Page } from "@playwright/test"
import { createDesign } from "../src/lib/design"
import { colorFor, stampNewer } from "../src/lib/presence"

/**
 * Real-time co-editing (Stage 8, Feature 4): presence, cursors, and
 * whole-design updates converging by stamp. The demo room is a
 * BroadcastChannel, so two tabs of one browser genuinely co-edit.
 */

test("stamps order by counter, then sender, the same way everywhere", () => {
  expect(stampNewer({ counter: 2, id: "a" }, { counter: 1, id: "z" })).toBe(true)
  expect(stampNewer({ counter: 1, id: "b" }, { counter: 1, id: "a" })).toBe(true)
  expect(stampNewer({ counter: 1, id: "a" }, { counter: 1, id: "a" })).toBe(false)
  expect(colorFor("peer-x")).toBe(colorFor("peer-x"))
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("two tabs co-edit: presence shows, and an edit in one lands in the other", async ({ context }) => {
  const a = await context.newPage()
  const b = await context.newPage()
  await waitForStudio(a)
  await waitForStudio(b)

  // Both tabs open the same saved design, then turn co-editing on.
  const shared = { ...createDesign("editorial", "Shared flyer"), id: "shared-1", updatedAt: Date.now() }
  for (const page of [a, b]) {
    await page.evaluate(async (design) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open("paperlume")
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
      })
      await new Promise<void>((resolve, reject) => {
        const req = db
          .transaction("kv", "readwrite")
          .objectStore("kv")
          .put(JSON.stringify({ version: 1, designs: [design], currentId: design.id }), "paperlume")
        req.onsuccess = () => resolve()
        req.onerror = () => reject(req.error)
      })
      db.close()
    }, shared)
    await page.getByRole("button", { name: "Designs", exact: true }).click()
    await page.locator("aside").getByText("Shared flyer").click()
    await expect(page.locator("header").getByText("Shared flyer")).toBeVisible()
  }
  for (const page of [a, b]) {
    await page.getByRole("button", { name: "Share", exact: true }).click()
    await page.locator("aside").getByRole("switch", { name: "Co-edit this design" }).click()
  }
  await expect(a.locator("aside").getByText(/also here|1 other person/)).toBeVisible({ timeout: 15_000 })

  // Rename in A; B sees the new name without touching anything.
  await a.locator("header").getByTitle("Rename").click()
  await a.getByRole("textbox", { name: "Name", exact: true }).fill("Co-edited flyer")
  await a.keyboard.press("Enter")
  await expect(b.locator("header").getByText("Co-edited flyer")).toBeVisible({ timeout: 15_000 })
})
