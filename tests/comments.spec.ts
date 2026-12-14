import { expect, test, type Page } from "@playwright/test"
import { mentionsIn, mergeThreads, type CommentThread } from "../src/lib/comments"

/**
 * Comments and review (Stage 8, Feature 3): threads pinned to the
 * canvas, @mentions, resolve and reopen, and the approve or
 * request-changes flow.
 */

const thread = (id: string, at: number, body = "Note", replies: CommentThread["replies"] = []): CommentThread => ({
  id,
  designId: "d1",
  page: 0,
  x: 50,
  y: 50,
  author: "Waseem",
  body,
  mentions: [],
  at,
  replies,
})

test("mentions are picked out of the text, de-duplicated", () => {
  expect(mentionsIn("@sara can you check this, @sara? And @omar-2 too")).toEqual(["sara", "omar-2"])
  expect(mentionsIn("no mentions here")).toEqual([])
})

test("threads merge by newest activity, in either order", () => {
  const old = thread("a", 100, "First")
  const replied = thread("a", 100, "First", [{ id: "r1", author: "Sara", body: "Done", mentions: [], at: 300 }])
  const other = thread("b", 200, "Second")
  expect(mergeThreads([old], [replied, other])).toEqual(mergeThreads([replied, other], [old]))
  expect(mergeThreads([old], [replied])[0].replies).toHaveLength(1)
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("comment on the canvas, reply, resolve, and run the review flow", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Share", exact: true }).click()
  const panel = page.locator("aside")
  await expect(panel.getByText("Comments", { exact: true })).toBeVisible()

  await panel.getByRole("button", { name: "Add a comment" }).click()
  await expect(panel.getByText("Click the design where the comment belongs.")).toBeVisible()
  const fit = await page.locator(".desk .pl-fit").boundingBox()
  if (!fit) throw new Error("no canvas")
  await page.mouse.click(fit.x + fit.width / 2, fit.y + fit.height / 3)

  await panel.getByLabel("Comment", { exact: true }).fill("@sara headline feels tight here")
  await panel.getByRole("button", { name: "Post comment" }).click()
  await expect(panel.getByText("headline feels tight here")).toBeVisible()
  await expect(page.getByRole("button", { name: /Comment 1 by/ })).toBeVisible()

  await panel.getByLabel("Reply").fill("Loosened it, @sara")
  await panel.getByRole("button", { name: "Reply", exact: true }).click()
  await expect(panel.getByText("Loosened it")).toBeVisible()

  await panel.getByRole("button", { name: "Resolve" }).click()
  await expect(panel.getByRole("button", { name: "Reopen" })).toBeVisible()

  await panel.getByRole("button", { name: "Request review" }).click()
  await expect(panel.getByText(/Review requested/)).toBeVisible()
  await panel.getByRole("button", { name: "Approve", exact: true }).click()
  await expect(panel.getByText(/Approved by/)).toBeVisible()
})
