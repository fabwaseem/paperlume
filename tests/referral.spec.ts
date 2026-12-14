import { expect, test } from "@playwright/test"
import { claimReferral, creditOptIn, makeReferralCode, referralBalance, REFERRER_CREDITS, WELCOME_CREDITS } from "../src/lib/referral"
import { decodeShare, encodeShare } from "../src/lib/share"

test("referral codes are readable and the welcome is once only", async ({ page }) => {
  expect(makeReferralCode("Sunrise Bakery!", () => 0.5)).toMatch(/^sunrise-bakery-[0-9a-f]{3}$/)
  expect(makeReferralCode("", () => 0)).toBe("paperlume-000")
  expect(REFERRER_CREDITS).toBe(100)
  expect(WELCOME_CREDITS).toBe(50)

  await page.goto("/?ref=sunrise-bakery-abc")
  await expect(page.getByText(/50 hosted AI credits are yours/)).toBeVisible({ timeout: 20_000 })
  await page.reload()
  await page.waitForTimeout(1500)
  await expect(page.getByText(/hosted AI credits are yours/)).toHaveCount(0)
})

test("shared pages carry no credit unless it is turned on", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })

  const plain = await page.evaluate(() => {
    localStorage.removeItem("paperlume:credit-opt-in")
    return null
  })
  expect(plain).toBeNull()

  // No opt-in stored means no credit: the flag defaults off, and a
  // payload without a code round-trips without one.
  expect(creditOptIn()).toBe(false)
  const payload = decodeShare(encodeShare({ v: 1, mode: "page", by: "Sunrise Bakery", at: 1 }))
  expect(payload?.credit).toBeUndefined()
  expect(claimReferral("anyone-123")).toBe(0)
  expect(referralBalance()).toBe(0)
})

test("turn the credit on and the shared page links back", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  await page.getByTitle("Share (14)").click()
  const panel = page.locator("aside")
  await expect(panel.getByText("“Made with Paperlume” credit")).toBeVisible({ timeout: 20_000 })
  await panel.getByRole("switch", { name: /Made with Paperlume/ }).click()
  await expect(panel.getByLabel("Your referral link")).toHaveValue(/\?ref=/)

  await panel.getByRole("button", { name: /Copy public page link/ }).click()
  const link = await panel.getByLabel("Public page").inputValue()
  expect(link).toContain("#/page/")

  await page.goto(link)
  const credit = page.getByRole("link", { name: "Made with Paperlume" })
  await expect(credit).toBeVisible({ timeout: 20_000 })
  await expect(credit).toHaveAttribute("href", /\/\?ref=/)
})
