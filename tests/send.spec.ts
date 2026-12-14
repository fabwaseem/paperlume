import { expect, test, type Page } from "@playwright/test"
import { sendToDrive } from "../src/lib/send"

/**
 * Sending a design out (Stage 8, Feature 7): a print-ready download
 * link for printers, and sending to Google Drive, Dropbox or OneDrive
 * with the person's own token.
 */

test("sending without a token says so instead of pretending", async () => {
  await expect(sendToDrive("drive", new Blob(["x"]), "flyer.pdf")).rejects.toThrow(/No Google Drive token/)
  await expect(sendToDrive("dropbox", new Blob(["x"]), "flyer.pdf")).rejects.toThrow(/No Dropbox token/)
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("a printer link opens a download page with the print PDF", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Share", exact: true }).click()
  const panel = page.locator("aside")
  await panel.getByRole("button", { name: "Copy printer link" }).click()
  const link = await panel.getByLabel("Printer link").inputValue()
  expect(link).toContain("#/print/")

  await page.goto(link)
  await expect(page.getByText(/print-ready/)).toBeVisible()
  const download = page.waitForEvent("download")
  await page.getByRole("button", { name: "Download print PDF" }).click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/\.pdf$/)
})

test("cloud send asks for a token first, and keeps it in this browser", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Share", exact: true }).click()
  const panel = page.locator("aside")
  await panel.getByRole("button", { name: "Send to Google Drive" }).click()
  await expect(page.getByText(/No Google Drive token/)).toBeVisible()
  await panel.getByLabel("Google Drive token").fill("test-token")
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("cloud-drive-drive")))
    .toBe("test-token")
})
