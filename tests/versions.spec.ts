import { test, expect, type Page } from "@playwright/test"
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

test("save a version, rename the design, restore the version", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)

  await page.getByRole("button", { name: "Designs" }).click()
  await page.getByRole("button", { name: "Save a version" }).click()
  await page.getByPlaceholder("Version 1").fill("First draft")
  await page.getByRole("button", { name: "Save version", exact: true }).click()
  await expect(history(page).getByText("First draft")).toBeVisible()

  // Rename the design, then go back to the saved version.
  await page.locator("header").getByTitle("Rename").click()
  await page.getByRole("textbox", { name: "Name" }).fill("Changed name")
  await page.getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("Changed name", { exact: true }).first()).toBeVisible()

  await page.getByRole("button", { name: "Restore First draft" }).click()
  await expect(page.getByText("My first flyer", { exact: true }).first()).toBeVisible()
  // Restoring left a safety snapshot of the pre-restore state behind.
  await expect(history(page).getByText("Before restoring First draft")).toBeVisible()
})

test("switching templates saves a safety snapshot", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)

  // Templates is the default panel: pick a different template.
  await page.getByRole("button", { name: /Bento/ }).first().click()
  await page.getByRole("button", { name: "Designs" }).click()
  await expect(history(page).getByText("Before Bento")).toBeVisible()
})

test("rename and delete a version", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)

  await page.getByRole("button", { name: "Designs" }).click()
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
