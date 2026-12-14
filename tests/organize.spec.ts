import { expect, test, type Page } from "@playwright/test"
import { createDesign, type Design } from "../src/lib/design"
import { cleanTags, foldersOf, purgeTrash, searchDesigns, tagsOf, trashDaysLeft, trashedDesigns } from "../src/lib/organize"

/**
 * Organising the library (Stage 8, Feature 5): folders, tags, starred
 * designs, search across all designs, and trash with 30-day restore.
 */

const d = (name: string, patch: Partial<Design> = {}): Design => ({ ...createDesign("editorial", name), ...patch })
const name = () => "Editorial"

test("search matches name, folder, tags and the words on the design; trash never matches", () => {
  const designs = [
    d("Bakery flyer", { folder: "Clients", tags: ["food"] }),
    d("Gym poster", { tags: ["fitness"], starred: true }),
    d("Old draft", { deletedAt: Date.now() }),
  ]
  expect(searchDesigns(designs, { query: "bakery" }, name).map((x) => x.name)).toEqual(["Bakery flyer"])
  expect(searchDesigns(designs, { query: "clients food" }, name)).toHaveLength(1)
  expect(searchDesigns(designs, { query: "software" }, name)).toHaveLength(2)
  expect(searchDesigns(designs, { starredOnly: true }, name).map((x) => x.name)).toEqual(["Gym poster"])
  expect(searchDesigns(designs, { folder: "Clients" }, name)).toHaveLength(1)
  expect(searchDesigns(designs, { query: "draft" }, name)).toHaveLength(0)
  expect(foldersOf(designs)).toEqual(["Clients"])
  expect(tagsOf(designs)).toEqual(["fitness", "food"])
  expect(cleanTags([" Food ", "food", "", "Sale"])).toEqual(["food", "sale"])
})

test("trash keeps designs 30 days, then purges", () => {
  const now = Date.now()
  const fresh = d("Fresh trash", { deletedAt: now - 2 * 86400_000 })
  const stale = d("Stale trash", { deletedAt: now - 31 * 86400_000 })
  const kept = d("Kept")
  expect(trashedDesigns([fresh, stale, kept], now).map((x) => x.name)).toEqual(["Fresh trash"])
  expect(purgeTrash([fresh, stale, kept], now).map((x) => x.name)).toEqual(["Fresh trash", "Kept"])
  expect(trashDaysLeft(fresh, now)).toBe(28)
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

test("star, folder, tag, search, trash and restore through the Designs panel", async ({ page }) => {
  await waitForStudio(page)
  const one = { ...createDesign("editorial", "Bakery flyer"), id: "org-1", updatedAt: Date.now() }
  const two = { ...createDesign("editorial", "Gym poster"), id: "org-2", updatedAt: Date.now() - 1000 }
  await idbPut(page, "paperlume", JSON.stringify({ version: 1, designs: [one, two], currentId: one.id }))

  await page.getByRole("button", { name: "Designs", exact: true }).click()
  const panel = page.locator("aside")
  await expect(panel.getByText("Bakery flyer")).toBeVisible()
  await panel.getByText("Bakery flyer").click()
  await expect(page.locator("header").getByText("Bakery flyer")).toBeVisible()

  // Organise the open design: star it, file it, tag it.
  await panel.getByRole("button", { name: "Star this design" }).click()
  await panel.getByLabel("Folder").fill("Clients")
  await panel.getByLabel("Folder").blur()
  await panel.getByLabel("Tags").fill("food, sale")
  await panel.getByLabel("Tags").blur()

  // Search finds it by tag; the folder filter narrows to it.
  await panel.getByPlaceholder(/Search/).fill("food")
  await expect(panel.getByText("Bakery flyer")).toBeVisible()
  await expect(panel.getByText("Gym poster")).toHaveCount(0)
  await panel.getByPlaceholder(/Search/).fill("")
  await panel.getByRole("button", { name: "Clients", exact: true }).click()
  await expect(panel.getByText("Gym poster")).toHaveCount(0)
  await panel.getByRole("button", { name: "All designs" }).click()

  // Delete sends it to the trash, where it can be restored.
  await panel.getByRole("button", { name: "Delete Gym poster" }).click()
  await expect(panel.getByText("Gym poster")).toHaveCount(0)
  await panel.getByRole("button", { name: /Trash/ }).click()
  await expect(panel.getByText("Gym poster")).toBeVisible()
  await expect(panel.getByText(/days left/)).toBeVisible()
  await panel.getByRole("button", { name: "Restore Gym poster" }).click()
  await panel.getByRole("button", { name: "All designs" }).click()
  await expect(panel.getByText("Gym poster")).toBeVisible()
})
