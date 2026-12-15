import { expect, test, type Page } from "@playwright/test"
import {
  buildPayload,
  checkSubscriptionUrl,
  pruneLog,
  signPayload,
  subscribersFor,
  verifySignature,
  type Delivery,
  type Subscription,
} from "../src/lib/webhooks"

/**
 * Webhooks and Zapier/Make (Stage 10, Platform): signed payloads,
 * honest delivery logs.
 */

const sub = (over: Partial<Subscription> = {}): Subscription => ({
  id: "1",
  name: "Hook",
  kind: "webhook",
  url: "https://example.com/hook",
  events: ["design.exported"],
  secret: "whsec_test",
  enabled: true,
  createdAt: 0,
  ...over,
})

test("payloads are signed and receivers can check them", async () => {
  const payload = buildPayload("design.exported", { designName: "Sale" }, 0)
  expect(payload.event).toBe("design.exported")
  expect(payload.id).toMatch(/^evt_/)
  const body = JSON.stringify(payload)
  const signature = await signPayload("whsec_test", body)
  expect(await verifySignature("whsec_test", body, `sha256=${signature}`)).toBe(true)
  expect(await verifySignature("whsec_other", body, `sha256=${signature}`)).toBe(false)
  expect(await verifySignature("whsec_test", body + " ", `sha256=${signature}`)).toBe(false)
})

test("URLs and subscribers are checked", () => {
  expect(checkSubscriptionUrl("https://hooks.zapier.com/hooks/catch/1/abc")).toBeNull()
  expect(checkSubscriptionUrl("http://example.com/hook")).toContain("https")
  expect(checkSubscriptionUrl("http://localhost:4000/hook")).toBeNull()
  expect(checkSubscriptionUrl("not a url")).toContain("not a URL")

  const subs = [sub(), sub({ id: "2", enabled: false }), sub({ id: "3", events: ["design.saved"] })]
  expect(subscribersFor(subs, "design.exported").map((s) => s.id)).toEqual(["1"])
  expect(subscribersFor(subs, "design.saved").map((s) => s.id)).toEqual(["3"])
})

test("the delivery log is capped", () => {
  const log: Delivery[] = Array.from({ length: 80 }, (_, i) => ({
    id: String(i),
    subscriptionId: "1",
    subscriptionName: "Hook",
    event: "ping",
    at: i,
    status: "delivered",
    detail: "",
  }))
  expect(pruneLog(log)).toHaveLength(50)
  expect(pruneLog(log)[0].id).toBe("0")
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("add a subscription and ping it, through the real tab", async ({ page }) => {
  const received: { headers: Record<string, string>; body: string }[] = []
  await page.route("https://hooks.example/**", async (route) => {
    received.push({ headers: route.request().headers(), body: route.request().postData() ?? "" })
    await route.fulfill({ status: 200, body: "ok" })
  })

  await waitForStudio(page)
  await page.getByRole("button", { name: "Platform", exact: true }).click()
  const panel = page.locator("aside")
  await panel.getByRole("button", { name: /Webhooks/ }).first().click()

  await panel.getByLabel("Name", { exact: true }).fill("My server")
  await panel.getByLabel("URL", { exact: true }).fill("https://hooks.example/paperlume")
  await panel.getByRole("button", { name: "Add subscription" }).click()
  await expect(panel.getByText(/secret: whsec_/)).toBeVisible()

  await panel.getByRole("button", { name: "Send a test ping" }).click()
  await expect(page.getByText(/Ping delivered to My server/)).toBeVisible()
  await expect(panel.getByText(/delivered ping/)).toBeVisible()

  expect(received).toHaveLength(1)
  expect(received[0].headers["x-paperlume-event"]).toBe("ping")
  expect(received[0].headers["x-paperlume-signature"]).toMatch(/^sha256=[0-9a-f]{64}$/)
  expect(JSON.parse(received[0].body).event).toBe("ping")
})
