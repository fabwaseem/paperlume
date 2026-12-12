import { test, expect } from "@playwright/test"

/**
 * The Designs panel shows how much space the library takes and whether the
 * browser promises to keep it. The "Keep designs" ask runs in a real
 * browser; headless Chromium grants it, but the test accepts a "no" too, so
 * it stays honest about what the browser decided.
 */

test("storage meter shows usage and the persistence ask", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })

  // A rename forces a save, so there is something to measure.
  await page.getByTitle("Rename").click()
  await page.getByRole("textbox", { name: "Name" }).fill("Meter check")
  await page.getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("Meter check", { exact: true }).first()).toBeVisible()

  await page.getByRole("button", { name: "Designs" }).click()
  const meter = page.getByRole("region", { name: "Storage" })
  await expect(meter).toBeVisible()
  await expect(meter).toContainText(/of \d+(\.\d+)? (KB|MB|GB)/)
  await expect(meter).not.toContainText("0 B of")

  const keep = page.getByRole("button", { name: "Keep designs" })
  if (await keep.isVisible()) {
    await keep.click()
    await expect(page.getByText(/Persistent: your browser|The browser said no/)).toBeVisible({ timeout: 10_000 })
  } else {
    await expect(page.getByText("Persistent: your browser")).toBeVisible()
  }
})
