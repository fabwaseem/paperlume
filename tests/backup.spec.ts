import { readFile } from "node:fs/promises"
import { test, expect, type Page } from "@playwright/test"
import { backupFileName, buildBackup, validateBackup, type BackupFile } from "../src/lib/backup"

/**
 * A full backup is one JSON file with every design and its version history.
 * The format checks are pure, so they are tested directly; the round trip
 * through download and restore is tested in the real UI.
 */

const fakeDesign = (id: string, name: string) =>
  ({ id, templateId: "editorial", name, content: {}, style: {}, format: {}, custom: null, updatedAt: 1 }) as never

test("buildBackup and validateBackup round-trip", () => {
  const backup = buildBackup([fakeDesign("d1", "Flyer")], "d1", { d1: [] })
  expect(backup.kind).toBe("paperlume-backup")
  expect(backup.version).toBe(1)
  expect(validateBackup(JSON.parse(JSON.stringify(backup)))).toEqual({ ok: true, backup })
})

test("validateBackup rejects what is not a backup", () => {
  expect(validateBackup(null).ok).toBe(false)
  expect(validateBackup({ kind: "other", version: 1, designs: [] }).ok).toBe(false)
  // A single design file, the kind the Designs panel's Save file makes.
  expect(validateBackup(fakeDesign("d1", "Flyer")).ok).toBe(false)
  const newer: BackupFile = { ...buildBackup([], null, {}), version: 99 as never }
  const checked = validateBackup(newer)
  expect(checked.ok).toBe(false)
  if (!checked.ok) expect(checked.error).toMatch(/newer version/)
  expect(backupFileName(new Date("2026-12-12T10:00:00Z"))).toBe("paperlume-backup-2026-12-12.json")
})

/** The header shows the design name once the store has hydrated. */
async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("back up the library and restore it", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await page.getByRole("button", { name: "Designs" }).click()

  const downloadPromise = page.waitForEvent("download")
  await page.getByRole("button", { name: "Back up all" }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/^paperlume-backup-\d{4}-\d{2}-\d{2}\.json$/)
  const path = await download.path()
  expect(path).not.toBeNull()
  const saved = JSON.parse(await readFile(path!, "utf8"))
  expect(saved.kind).toBe("paperlume-backup")
  expect(saved.designs).toHaveLength(1)
  expect(saved.designs[0].name).toBe("My first flyer")

  // Rename the design, then restore the backup over it.
  await page.locator("header").getByTitle("Rename").click()
  await page.getByRole("textbox", { name: "Name" }).fill("Changed name")
  await page.getByRole("dialog", { name: "Rename design" }).getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("Changed name", { exact: true }).first()).toBeVisible()

  await page.setInputFiles('[data-testid="restore-backup-input"]', path!)
  await expect(page.getByRole("dialog", { name: "Restore backup" })).toBeVisible()
  await page.getByRole("dialog").getByRole("button", { name: "Restore backup", exact: true }).click()
  await expect(page.getByText("My first flyer", { exact: true }).first()).toBeVisible()
})
