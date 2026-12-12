import { test, expect, type Page } from "@playwright/test"
import { normalize } from "../src/lib/design"
import { pruneVersions, type DesignVersion } from "../src/lib/versions"

/**
 * Version history: the pruning rule is pure, so it is tested directly, and
 * the save/restore/rename flow is tested through the real UI in the browser.
 */

const v = (id: string, auto: boolean, createdAt: number): DesignVersion => ({
  id,
  designId: "d",
  name: id,
  createdAt,
  auto,
  design: {} as never,
})

test("pruneVersions keeps named versions first, newest first", () => {
  const list = [v("a1", true, 300), v("a2", true, 200), v("m1", false, 100), v("a3", true, 400)]
  expect(pruneVersions(list, 2).map((x) => x.id)).toEqual(["a3", "m1"])
  expect(pruneVersions(list, 3).map((x) => x.id)).toEqual(["a3", "a1", "m1"])
  expect(pruneVersions(list, 10)).toHaveLength(4)
})

/** The header shows the design name once the store has hydrated. */
async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

function history(page: Page) {
  return page.getByRole("region", { name: "Version history" })
}

async function openHistory(page: Page) {
  await page.getByRole("button", { name: /Version history/ }).click()
  await expect(page.getByRole("dialog", { name: "Version history" })).toBeVisible()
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

test("save a version, rename the design, restore the version", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)

  await page.getByRole("button", { name: "Designs" }).click()
  await openHistory(page)
  await page.getByRole("button", { name: "Save a version" }).click()
  await page.getByPlaceholder("Version 1").fill("First draft")
  await page.getByRole("button", { name: "Save version", exact: true }).click()
  await expect(history(page).getByText("First draft")).toBeVisible()

  // Rename the design, then go back to the saved version.
  await page.keyboard.press("Escape")
  await page.locator("header").getByTitle("Rename").click()
  await page.getByRole("textbox", { name: "Name" }).fill("Changed name")
  await page.getByRole("dialog", { name: "Rename design" }).getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("Changed name", { exact: true }).first()).toBeVisible()

  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await openHistory(page)
  await page.getByRole("button", { name: "Restore First draft" }).click()
  await expect(page.getByText("My first flyer", { exact: true }).first()).toBeVisible()
  // Restoring left a safety snapshot of the pre-restore state behind,
  // named after the design, never after the version it replaced.
  await openHistory(page)
  await expect(history(page).getByText("Before restoring Changed name")).toBeVisible()
  await expect(history(page).getByText("Before restoring First draft")).toHaveCount(0)
})

test("switching templates saves a safety snapshot", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)

  // Templates is the default panel: pick a different template.
  await page.getByRole("button", { name: /Bento/ }).first().click()
  await page.getByRole("button", { name: "Designs" }).click()
  await openHistory(page)
  await expect(history(page).getByText("Before Bento")).toBeVisible()
})

test("rename and delete a version", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)

  await page.getByRole("button", { name: "Designs" }).click()
  await openHistory(page)
  await page.getByRole("button", { name: "Save a version" }).click()
  await page.getByPlaceholder("Version 1").fill("To rename")
  await page.getByRole("button", { name: "Save version", exact: true }).click()
  await expect(history(page).getByText("To rename")).toBeVisible()

  await page.getByRole("button", { name: "Rename To rename" }).click()
  await page.getByLabel("Version name").fill("Renamed")
  await page.getByRole("button", { name: "Save name for To rename" }).click()
  await expect(history(page).getByText("Renamed")).toBeVisible()

  await page.getByRole("button", { name: "Delete Renamed" }).click()
  await expect(history(page).getByText("Renamed")).toHaveCount(0)
})

test("restoring twice never stacks the auto-version name", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)

  await page.getByRole("button", { name: "Designs" }).click()
  await openHistory(page)
  await page.getByRole("button", { name: "Save a version" }).click()
  await page.getByPlaceholder("Version 1").fill("First draft")
  await page.getByRole("button", { name: "Save version", exact: true }).click()
  await expect(history(page).getByText("First draft")).toBeVisible()

  // Restore once: the safety snapshot is named after the design.
  await page.getByRole("button", { name: "Restore First draft" }).click()
  await openHistory(page)
  await expect(history(page).getByText("Before restoring My first flyer")).toBeVisible()

  // Restore that snapshot: the new safety snapshot must carry the same
  // design name, not the previous snapshot's name on top of it.
  await page.getByRole("button", { name: "Restore Before restoring My first flyer" }).click()
  await openHistory(page)
  await expect(history(page).getByText("Before restoring Before restoring")).toHaveCount(0)
  await expect(history(page).getByText("Before restoring My first flyer").first()).toBeVisible()
})

test("the modal shows only the latest 15 versions, each with a preview", async ({ page }) => {
  // Seed a known design straight into the saved library (the current
  // IndexedDB shape) so the versions can be written for its id, then
  // open it from the Designs list.
  const design = { ...normalize({ templateId: "editorial" } as never), id: "versions-1", name: "Seed design", updatedAt: Date.now() }
  await page.goto("/")
  await waitForStudio(page)
  await idbPut(page, "paperlume", JSON.stringify({ version: 1, designs: [design], currentId: "versions-1" }))
  const versions = Array.from({ length: 17 }, (_, i) => ({
    id: `v${i}`,
    designId: "versions-1",
    name: `Seed ${i + 1}`,
    createdAt: Date.now() - (17 - i) * 1000,
    auto: i % 2 === 0,
    design,
  }))
  await idbPut(page, "versions:versions-1", JSON.stringify(versions))
  await page.getByRole("button", { name: "Designs" }).click()
  await page.locator("li", { hasText: "Seed design" }).locator("button").first().click()
  await expect(page.getByText("Seed design", { exact: true }).first()).toBeVisible()

  await openHistory(page)
  const dialog = page.getByRole("dialog", { name: "Version history" })
  await expect(dialog.getByText("Showing the latest 15 of 17 versions.")).toBeVisible()
  // The two oldest seeds are not shown.
  await expect(dialog.getByText("Seed 1", { exact: true })).toHaveCount(0)
  await expect(dialog.getByText("Seed 2", { exact: true })).toHaveCount(0)
  await expect(dialog.getByText("Seed 17", { exact: true })).toBeVisible()

  // Every shown row carries a real preview: scroll through the list so
  // each thumbnail renders, then all 15 are raster images.
  const list = dialog.locator("div.overflow-y-auto")
  for (let i = 0; i <= 4; i++) {
    await list.evaluate((el, f) => {
      el.scrollTop = el.scrollHeight * f
    }, i / 4)
    await page.waitForTimeout(800)
  }
  await expect.poll(async () => dialog.locator("img").count(), { timeout: 30_000 }).toBe(15)
})
