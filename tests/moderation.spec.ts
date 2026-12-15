import { expect, test, type Page } from "@playwright/test"
import { checkTakedown, isUnpublished, useModeration } from "../src/lib/moderation"
import { encodeShare } from "../src/lib/share"
import { createDesign } from "../src/lib/design"

/**
 * Content reporting and takedowns (Stage 10, Trust and safety):
 * report from the public page, review in the queue, unpublish.
 */

test("takedown requests need the fields a real process needs", () => {
  const good = {
    claimant: "Sam Photographer",
    contact: "sam@example.com",
    work: "My photograph of the harbour",
    url: "https://paperlume.example/#/page/abc",
    statement: "I believe this use is not authorised by me or by law.",
  }
  expect(checkTakedown(good)).toBeNull()
  expect(checkTakedown({ ...good, claimant: "" })).toContain("who is claiming")
  expect(checkTakedown({ ...good, contact: "nope" })).toContain("contact email")
  expect(checkTakedown({ ...good, statement: "mine" })).toContain("statement")
})

test("actioning a report unpublishes; restoring republishes", () => {
  const design = createDesign("editorial", "Reported page")
  useModeration.getState().fileReport({
    designId: design.id,
    designName: design.name,
    reason: "spam",
    detail: "Looks like a scam.",
  })
  const report = useModeration.getState().reports[0]
  expect(report.status).toBe("open")
  expect(isUnpublished(design.id)).toBe(false)

  useModeration.getState().actionReport(report.id)
  expect(useModeration.getState().reports[0].status).toBe("actioned")
  expect(isUnpublished(design.id)).toBe(true)

  useModeration.getState().republish(design.id)
  expect(isUnpublished(design.id)).toBe(false)
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("report from the public page, unpublish from the queue", async ({ page }) => {
  const design = createDesign("editorial", "Public page under review")
  const payload = encodeShare({ v: 1, mode: "page", design, at: Date.now() })

  await page.goto(`/#/page/${payload}`)
  await expect(page.getByRole("heading", { name: "Public page under review" })).toBeVisible({ timeout: 20_000 })
  await page.getByRole("button", { name: "Report this page" }).click()
  await page.getByLabel("Anything else we should know?").fill("This looks like a scam.")
  await page.getByRole("button", { name: "Send report" }).click()
  await expect(page.getByText(/A person will review this/)).toBeVisible()

  // The queue holds it; actioning unpublishes the page.
  await page.goto("/")
  await waitForStudio(page)
  await page.getByRole("button", { name: "Platform", exact: true }).click()
  const panel = page.locator("aside")
  await panel.getByRole("button", { name: /Moderation/ }).click()
  await expect(panel.getByText(/Public page under review/).first()).toBeVisible()
  await panel.getByRole("button", { name: "Unpublish page" }).click()
  await expect(page.getByText(/"Public page under review" unpublished/)).toBeVisible()

  await page.goto(`/#/page/${payload}`)
  await expect(page.getByText(/This page has been unpublished/)).toBeVisible({ timeout: 20_000 })
})
