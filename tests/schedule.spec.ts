import { expect, test, type Page } from "@playwright/test"
import { createDesign } from "../src/lib/design"
import {
  bestSlotsOn,
  captionFor,
  duePosts,
  groupByDay,
  nextBestSlot,
  overLimit,
  PLATFORMS,
  postRequest,
  type ScheduledPost,
} from "../src/lib/schedule"

/**
 * Scheduling (Stage 9, Publish): the queue, the calendar, the best
 * posting times, and posting through the person's own tokens. Without
 * a token the demo is local and says so.
 */

test("every platform has best times and a caption limit", () => {
  expect(PLATFORMS.map((p) => p.id)).toEqual([
    "instagram",
    "facebook",
    "linkedin",
    "x",
    "pinterest",
    "tiktok",
    "threads",
  ])
  for (const p of PLATFORMS) {
    expect(p.bestHours).toHaveLength(7)
    expect(p.captionLimit).toBeGreaterThan(0)
  }
})

test("the next best slot is in the future and on a best hour", () => {
  const from = new Date(2026, 11, 14, 23, 30) // a Monday night
  const slot = nextBestSlot("instagram", from)
  expect(slot.getTime()).toBeGreaterThan(from.getTime())
  const hours = PLATFORMS[0].bestHours[slot.getDay()]
  expect(hours).toContain(slot.getHours())
  expect(slot.getMinutes()).toBe(0)
  const today = bestSlotsOn("linkedin", new Date(2026, 11, 15))
  expect(today.map((d) => d.getHours())).toEqual([8, 10, 12])
})

test("the caption comes from the design's own words and limits are named", () => {
  const design = createDesign("editorial", "Bakery")
  design.content.headline = { lead: "Fresh bread", accent: "every morning." }
  design.content.lede = "Sourdough, croissants and coffee."
  design.content.cta.button = "Order ahead"
  design.content.contact.website = "bakery.example"
  const caption = captionFor(design)
  expect(caption).toContain("Fresh bread every morning.")
  expect(caption).toContain("Order ahead: bakery.example")
  const long = "x".repeat(300)
  expect(overLimit(long, ["x", "instagram"]).map((p) => p.id)).toEqual(["x"])
  expect(overLimit(caption, ["x"])).toEqual([])
})

const post = (at: number, status: ScheduledPost["status"] = "queued"): ScheduledPost => ({
  id: `p${at}`,
  designId: "d1",
  designName: "Bakery",
  caption: "Fresh bread",
  link: "https://example.com/#/page/x",
  platforms: ["instagram"],
  at,
  status,
  createdAt: at,
})

test("due posts and the calendar grouping follow the clock", () => {
  const now = new Date(2026, 11, 14, 12).getTime()
  const posts = [post(now - 1000), post(now + 1000), post(now - 2000, "posted")]
  expect(duePosts(posts, now).map((p) => p.at)).toEqual([now - 1000])
  const days = groupByDay([post(new Date(2026, 11, 16, 9).getTime()), post(new Date(2026, 11, 14, 9).getTime()), post(new Date(2026, 11, 14, 18).getTime())])
  expect(days).toHaveLength(2)
  expect(days[0].posts).toHaveLength(2)
  expect(days[0].day.getDate()).toBe(14)
})

test("posting requests carry the person's token to the platform's own API", () => {
  const x = postRequest("x", "tok123", "Hello", "https://example.com")
  expect(x.url).toContain("api.x.com")
  expect((x.init.headers as Record<string, string>).Authorization).toBe("Bearer tok123")
  const fb = postRequest("facebook", "tok123", "Hello", "https://example.com/page")
  expect(String(fb.init.body)).toContain("access_token=tok123")
  expect(String(fb.init.body)).toContain("message=Hello")
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("schedule a post, see it on the calendar, and post now with the demo", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Publish", exact: true }).click()
  const panel = page.locator("aside")

  await expect(panel.getByLabel("Caption")).toBeVisible()
  await panel.getByRole("group", { name: "Platforms" }).getByRole("button", { name: "X", exact: true }).click()
  await expect(panel.getByText("Best times")).toBeVisible()
  await panel.getByRole("button", { name: "Schedule", exact: true }).click()
  await expect(panel.getByText("Content calendar")).toBeVisible()
  await expect(panel.getByText("queued")).toBeVisible()
  await expect(panel.getByText(/Instagram, X/)).toBeVisible()

  // Posting now without tokens is a local demo and says so.
  await panel.getByRole("button", { name: "Post now" }).click()
  await expect(panel.getByText("posted").first()).toBeVisible()
  await expect(panel.getByText(/demo only, marked posted in this browser/).first()).toBeVisible()

  // The queue survives a reload: it lives in IndexedDB.
  await page.reload()
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  await page.getByRole("button", { name: "Publish", exact: true }).click()
  await expect(panel.getByText("My first flyer").first()).toBeVisible()
})
