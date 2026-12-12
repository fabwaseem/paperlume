import { expect, test, type Page } from "@playwright/test"
import { buildDebugReport, reportFromRecord, toCrashRecord } from "@/lib/crash"
import { APP_VERSION } from "@/lib/version"

/**
 * When the editor crashes, the person gets plain words, a way back, and a
 * debug report to copy. The report holds the error and the environment
 * only: nothing about the designs, nothing from them. Crashes are kept in
 * a small on-device log only when the person opts in; nothing is sent.
 */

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

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

async function openCrashLog(page: Page) {
  await page.getByRole("button", { name: "More", exact: true }).click()
  await page.getByRole("button", { name: "Recent crashes" }).click()
  await expect(page.getByRole("heading", { name: "Recent crashes" })).toBeVisible()
}

test("the debug report holds the error and nothing about the designs", () => {
  const error = new TypeError("a.designs.find is not a function")
  const report = buildDebugReport(error)
  expect(report).toContain(`App version: ${APP_VERSION}`)
  expect(report).toContain("TypeError: a.designs.find is not a function")
  expect(report).toContain("Page: /")
  // The design's own words are nowhere in it, even when the error is
  // raised while editing that design.
  expect(report).not.toContain("Software that does real work")
  expect(report).not.toContain("My first flyer")
})

test("a stored crash rebuilds the same report", () => {
  const record = toCrashRecord(new Error("background boom"))
  const report = reportFromRecord(record)
  expect(report).toContain("Error: Error: background boom")
  expect(report).toContain(`App version: ${APP_VERSION}`)
  expect(record.url).toBe("/")
  expect(record.id.length).toBeGreaterThan(0)
})

test("a damaged save shows the crash screen with copyable debug info", async ({ page }) => {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
  await waitForStudio(page)
  await idbPut(page, "paperlume", JSON.stringify({ state: { designs: "oops", currentId: "x" }, version: 3 }))
  await page.reload()
  await expect(page.getByRole("heading", { name: "Something went wrong" })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText("Your saved designs are still in this browser")).toBeVisible()
  await page.getByRole("button", { name: "Copy debug info" }).click()
  await expect(page.getByText("Debug info copied")).toBeVisible({ timeout: 5000 })
  const clip = await page.evaluate(() => navigator.clipboard.readText())
  // The save is damaged, so migration fails before anything renders.
  expect(clip).toContain("map is not a function")
  expect(clip).toContain(`App version: ${APP_VERSION}`)
  expect(clip).not.toContain("Software that does real work")
  // The data is still damaged, so trying again lands on the same screen.
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByRole("heading", { name: "Something went wrong" })).toBeVisible({ timeout: 10_000 })
})

test("an uncaught error is logged only when the log is on", async ({ page }) => {
  await waitForStudio(page)
  // Off by default: the error toasts, but nothing is kept.
  await page.evaluate(() => setTimeout(() => { throw new Error("background boom") }, 50))
  await expect(page.getByText("Something went wrong in the background. Your designs are safe.").first()).toBeVisible({ timeout: 5000 })
  await openCrashLog(page)
  await expect(page.getByText("background boom")).toHaveCount(0)

  // Turn it on, throw again, and the crash is kept.
  await page.getByRole("switch", { name: "Keep a private crash log" }).click()
  await page.keyboard.press("Escape")
  await page.evaluate(() => setTimeout(() => { throw new Error("background boom") }, 50))
  await expect(page.getByText("Something went wrong in the background. Your designs are safe.").first()).toBeVisible({ timeout: 5000 })
  await openCrashLog(page)
  await expect(page.getByText(/background boom/)).toBeVisible({ timeout: 5000 })
  await page.getByRole("button", { name: "Clear the log" }).click()
  // The list empties: that is the confirmation.
  await expect(page.getByText(/background boom/)).toHaveCount(0)
})
