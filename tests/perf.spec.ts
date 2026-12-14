import { expect, test, type Page } from "@playwright/test"
import { TEMPLATES } from "@/templates/registry"

/**
 * The performance budget, enforced. Opening the Templates panel used to
 * mount a live design tree per template, every time; now thumbnails are
 * rendered once, cached, and only made near the viewport, on idle.
 */

// The scroll walk plus the drain poll below need more than the 30s
// default: the walk alone is 12s on a 64-card list.
test.setTimeout(300_000)

// First-load JavaScript, measured at 235 KB on 2026-12-12. The budget
// leaves room for growth without letting the bundle creep.
const JS_BUDGET_BYTES = 400_000
// The panel shows about four cards at once; a few more render just off
// screen. Sixteen at once would mean the windowing is not working.
const MAX_MOUNTED_THUMBS_AT_REST = 12

async function waitForStudio(page: Page) {
  // The welcome card sits above the template list; this spec measures
  // the list, so arrive as someone who has seen the card.
  await page.addInitScript(() => localStorage.setItem("paperlume:onboarded", "1"))
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

async function openTemplates(page: Page) {
  await page.getByTitle("Templates (1)").click()
  await expect(page.getByText("Flyers & posters")).toBeVisible({ timeout: 5000 })
}

async function templateThumbs(page: Page) {
  return page.locator("aside img").evaluateAll((els) =>
    els.map((el) => {
      const img = el as HTMLImageElement
      return { name: el.closest("button")?.querySelector(".truncate")?.textContent ?? "?", src: img.src, done: img.complete && img.naturalWidth > 0 }
    }),
  )
}

async function thumbByName(page: Page): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  for (const t of await templateThumbs(page)) if (t.done) map.set(t.name, t.src)
  return map
}

test("first-load JavaScript stays inside the budget", async ({ page }) => {
  await waitForStudio(page)
  const js = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .filter((r) => r.name.endsWith(".js"))
      .reduce((sum, r) => sum + ((r as PerformanceResourceTiming).transferSize || 0), 0),
  )
  expect(js).toBeLessThan(JS_BUDGET_BYTES)
})

async function scrollThroughTemplates(page: Page) {
  // A jump to the bottom skips the middle cards, so they never come into
  // view; walk down in small steps so every card passes the viewport.
  // Forty-four steps moves about four cards at a time on a 167-card list,
  // inside the 200px margin that starts a thumbnail rendering. The wait
  // only needs to let the observer fire; the renders drain on idle
  // afterwards, while the test polls for them.
  for (let i = 1; i <= 44; i++) {
    await page.locator("aside").evaluate((el, f) => {
      el.scrollTop = el.scrollHeight * f
    }, i / 44)
    await page.waitForTimeout(500)
  }
}

test("the template list only renders thumbnails near the viewport", async ({ page }) => {
  await waitForStudio(page)
  await openTemplates(page)
  // Let the idle queue work through the visible cards.
  await expect
    .poll(async () => (await templateThumbs(page)).filter((t) => t.done).length, { timeout: 20_000 })
    .toBeGreaterThan(0)
  await page.waitForTimeout(3000)
  const atRest = await templateThumbs(page)
  expect(atRest.length).toBeLessThanOrEqual(MAX_MOUNTED_THUMBS_AT_REST)
  expect(atRest.length).toBeLessThan(TEMPLATES.length)
  expect(atRest.every((t) => t.done)).toBe(true)

  // Scroll through the list: the rest render as they come into view.
  await scrollThroughTemplates(page)
  await expect
    .poll(async () => (await templateThumbs(page)).filter((t) => t.done).length, { timeout: 180_000 })
    .toBe(TEMPLATES.length)
})

test("reopening the panel reuses the cached thumbnails", async ({ page }) => {
  await waitForStudio(page)
  await openTemplates(page)
  await scrollThroughTemplates(page)
  await expect
    .poll(async () => (await templateThumbs(page)).filter((t) => t.done).length, { timeout: 180_000 })
    .toBe(TEMPLATES.length)
  const first = await thumbByName(page)
  expect(first.size).toBe(TEMPLATES.length)
  await page.getByTitle("Content (2)").click()
  await openTemplates(page)
  // The panel keeps its scroll spot across tabs, so go back to the top
  // before comparing: the same cards, same bytes, from the cache.
  await page.locator("aside").evaluate((el) => {
    el.scrollTop = 0
  })
  await page.waitForTimeout(2000)
  const second = await thumbByName(page)
  expect(second.size).toBeGreaterThan(0)
  for (const [name, src] of second) expect(src).toBe(first.get(name))
})
