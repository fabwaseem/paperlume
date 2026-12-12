import { test, expect, type Page } from "@playwright/test"

/**
 * The sidebar must never overflow horizontally: no cut-off cards, no
 * slider knob past its track, no horizontal scroll, at phone or desktop
 * width. Every descendant's scroll width has to fit its client width.
 */

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

async function assertNoHorizontalOverflow(page: Page, rootSel: string) {
  const bad = await page.evaluate((sel) => {
    const root = document.querySelector(sel)!
    const out: string[] = []
    const walk = (el: Element) => {
      if (el.scrollWidth > el.clientWidth + 1) {
        out.push(`${el.tagName} scrollW=${el.scrollWidth} clientW=${el.clientWidth}`)
      }
      for (const c of el.children) walk(c)
    }
    walk(root)
    return out
  }, rootSel)
  expect(bad).toEqual([])
}

async function assertKnobInsideTrack(page: Page, rootSel: string) {
  const slider = page.locator(`${rootSel} [role="slider"][aria-label="Corner roundness"]`)
  await slider.scrollIntoViewIfNeeded()
  await slider.focus()
  await page.keyboard.press("End")
  await page.waitForTimeout(300)
  const box = await page.evaluate((sel) => {
    const s = document.querySelector(`${sel} [role="slider"][aria-label="Corner roundness"]`)!
    const knob = s.querySelector("span:last-child")!
    const sr = s.getBoundingClientRect()
    const kr = knob.getBoundingClientRect()
    return { trackLeft: sr.left, trackRight: sr.right, knobLeft: kr.left, knobRight: kr.right }
  }, rootSel)
  expect(box.knobLeft).toBeGreaterThanOrEqual(box.trackLeft - 0.5)
  expect(box.knobRight).toBeLessThanOrEqual(box.trackRight + 0.5)
}

test("the Style panel fits its width on desktop", async ({ page }) => {
  await page.goto("/")
  await waitForStudio(page)
  await page.getByTitle("Style (4)").click()
  await expect(page.locator("aside").getByText("Pairings")).toBeVisible()
  await assertNoHorizontalOverflow(page, "aside")
  // The pairings are a wrapping grid now, not a scrolling row: the
  // row holding them must not scroll sideways.
  const gridScroll = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("aside button")].find((b) => b.textContent?.includes("Modern"))!
    const grid = btn.parentElement!
    return { scrollW: grid.scrollWidth, clientW: grid.clientWidth }
  })
  expect(gridScroll.scrollW).toBeLessThanOrEqual(gridScroll.clientW + 1)
  await assertKnobInsideTrack(page, "aside")
})

test.describe("phone width", () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test("the Style panel fits its width on a phone", async ({ page }) => {
    await page.goto("/")
    await waitForStudio(page)
    await page.getByRole("button", { name: "Style", exact: true }).click()
    await expect(page.locator('section[aria-label="Style"]').getByText("Pairings")).toBeVisible()
    await assertNoHorizontalOverflow(page, 'section[aria-label="Style"]')
    await assertKnobInsideTrack(page, 'section[aria-label="Style"]')
  })
})
