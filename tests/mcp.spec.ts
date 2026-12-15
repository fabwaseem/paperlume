import { expect, test, type Page } from "@playwright/test"
import { handleMcpMessage, MCP_TOOLS, type McpContext } from "../src/lib/mcp"
import { decodeShare } from "../src/lib/share"

/**
 * The MCP server (Stage 10, Platform): agents list templates, create
 * designs and render them, over one JSON-RPC handler.
 */

const ctx: McpContext = { baseUrl: "https://paperlume.example" }

async function call(name: string, args: Record<string, unknown> = {}, context = ctx) {
  const answer = await handleMcpMessage(
    { jsonrpc: "2.0", id: 7, method: "tools/call", params: { name, arguments: args } },
    context,
  )
  return answer?.result as { content: { type: string; text?: string }[]; isError?: boolean }
}

test("the protocol handshake and tool list", async () => {
  const init = await handleMcpMessage({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }, ctx)
  expect((init?.result as { serverInfo: { name: string } }).serverInfo.name).toBe("paperlume")
  expect(await handleMcpMessage({ jsonrpc: "2.0", method: "notifications/initialized" }, ctx)).toBeNull()

  const list = await handleMcpMessage({ jsonrpc: "2.0", id: 2, method: "tools/list" }, ctx)
  const tools = (list?.result as { tools: { name: string }[] }).tools
  expect(tools.map((t) => t.name)).toEqual(MCP_TOOLS.map((t) => t.name))

  const unknown = await handleMcpMessage({ jsonrpc: "2.0", id: 3, method: "resources/list" }, ctx)
  expect((unknown?.error as { code: number }).code).toBe(-32601)
})

test("agents list, inspect and create designs", async () => {
  const listed = await call("list_templates", { kind: "card", limit: 5 })
  const parsed = JSON.parse(listed.content[0].text!) as { count: number; templates: { kind: string }[] }
  expect(parsed.count).toBeGreaterThan(0)
  expect(parsed.templates.every((t) => t.kind === "card")).toBe(true)

  const one = await call("get_template", { id: "editorial" })
  expect(JSON.parse(one.content[0].text!).fields).toContain("headline.lead")
  expect((await call("get_template", { id: "nope" })).isError).toBe(true)

  const created = await call("create_design", {
    template: "editorial",
    fields: { "headline.lead": "Made by an agent" },
    name: "Agent flyer",
  })
  const body = JSON.parse(created.content[0].text!) as {
    design: { name: string; content: { headline: { lead: string } } }
    openInEditor: string
  }
  expect(body.design.name).toBe("Agent flyer")
  expect(body.design.content.headline.lead).toBe("Made by an agent")
  // The link really opens the design: it decodes back to the same words.
  const payload = decodeShare(body.openInEditor.split("#/copy/")[1])
  expect(payload?.mode).toBe("copy")
  expect(payload?.design?.content.headline.lead).toBe("Made by an agent")

  expect((await call("create_design", { template: "nope" })).isError).toBe(true)
  expect((await call("nope_tool")).isError).toBe(true)
})

test("rendering answers honestly with and without a worker", async () => {
  const noWorker = await call("render_design", { template: "editorial" })
  const body = JSON.parse(noWorker.content[0].text!) as { image: null; note: string }
  expect(body.image).toBeNull()
  expect(body.note).toContain("headless-browser worker")

  const withWorker = await call(
    "render_design",
    { template: "editorial", type: "png", width: 800 },
    { ...ctx, render: async () => "data:image/png;base64,iVBORw0KGgo=" },
  )
  expect(withWorker.content.some((c) => c.type === "image")).toBe(true)
})

test("the route is off until keys are configured", async ({ request }) => {
  const res = await request.post("/api/mcp", {
    data: { jsonrpc: "2.0", id: 1, method: "tools/list" },
  })
  expect(res.status()).toBe(503)
  expect(((await res.json()) as { error: { message: string } }).error.message).toContain("not switched on")
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("the console calls tools through the real tab", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Platform", exact: true }).click()
  const panel = page.locator("aside")
  await panel.getByRole("button", { name: /MCP server/ }).click()
  await expect(panel.getByText(/list_templates/)).toBeVisible()

  await panel.getByRole("button", { name: "Call the tool" }).click()
  const answer = panel.locator("pre").filter({ hasText: "openInEditor" })
  await expect(answer).toBeVisible({ timeout: 15_000 })
  await expect(answer).toContainText("Made by an agent")
})
