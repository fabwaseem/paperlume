/**
 * The MCP server (Stage 10, Platform): AI agents create designs.
 *
 * One JSON-RPC handler speaks the Model Context Protocol (initialize,
 * tools/list, tools/call) and runs in three places:
 *
 * - In this browser, from the Platform tab's test console, where
 *   render_design produces a real image with the editor's engine.
 * - On the user's own server at POST /api/mcp (Streamable HTTP),
 *   behind the same API keys as the REST API.
 * - As a stdio bridge (`scripts/paperlume-mcp.mjs`) for clients that
 *   launch a local command, forwarding to that endpoint.
 *
 * create_design answers with the design itself and a "make a copy"
 * link a person can open in the editor, so an agent's work lands
 * somewhere a human can finish it. Rendering to pixels on a server
 * needs the same headless-browser worker as the REST API; without
 * one, render_design says so and hands back the filled design.
 */

import { fillTemplate, templateCatalogue, validateRenderRequest, RENDER_FIELDS } from "./rest-api"
import { FORMATS } from "./formats"
import { encodeShare } from "./share"
import { TEMPLATES } from "@/templates/registry"

export const MCP_PROTOCOL_VERSION = "2025-03-26"

export type McpContext = {
  /** Where copy links point. The app's own address. */
  baseUrl: string
  /** Renders a filled design to an image data URL, when this host can. */
  render?: (design: ReturnType<typeof fillTemplate>, type: string, width: number) => Promise<string>
}

type JsonRpcRequest = { jsonrpc?: string; id?: number | string | null; method?: string; params?: Record<string, unknown> }

const TOOLS = [
  {
    name: "list_templates",
    description:
      "List Paperlume templates an agent can fill. Filter by kind (flyer, post, story, wide, card), category or a search word.",
    inputSchema: {
      type: "object",
      properties: {
        kind: { type: "string", description: "flyer, post, story, wide or card" },
        category: { type: "string", description: "Industry pack, e.g. restaurant, fitness, wedding" },
        search: { type: "string", description: "Word to match against name, description and tags" },
        limit: { type: "number", description: "Most templates to return (default 40)" },
      },
    },
  },
  {
    name: "get_template",
    description: "One template in detail, with the content fields a design can fill.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Template id from list_templates" } },
      required: ["id"],
    },
  },
  {
    name: "create_design",
    description:
      "Create a design from a template and field values. Returns the design and a link a person can open in the editor to finish it.",
    inputSchema: {
      type: "object",
      properties: {
        template: { type: "string", description: "Template id" },
        fields: {
          type: "object",
          description: `Content fields by path. Fillable: ${RENDER_FIELDS.join(", ")}`,
          additionalProperties: { type: "string" },
        },
        name: { type: "string", description: "Design name" },
        accent: { type: "string", description: "Accent colour, hex like #65a30d" },
        format: { type: "string", description: "Size preset id from list_formats" },
      },
      required: ["template"],
    },
  },
  {
    name: "render_design",
    description: "Fill a template and render it to an image (png, jpg, webp or svg).",
    inputSchema: {
      type: "object",
      properties: {
        template: { type: "string", description: "Template id" },
        fields: { type: "object", additionalProperties: { type: "string" } },
        type: { type: "string", description: "png, jpg, webp or svg (default png)" },
        width: { type: "number", description: "Output width in px, 200 to 4000 (default 1200)" },
        accent: { type: "string", description: "Accent colour, hex" },
        format: { type: "string", description: "Size preset id from list_formats" },
      },
      required: ["template"],
    },
  },
  {
    name: "list_formats",
    description: "The size presets a design can be made at.",
    inputSchema: { type: "object", properties: {} },
  },
] as const

export const MCP_TOOLS = TOOLS

const text = (value: unknown) => ({
  content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }],
})
const toolError = (message: string) => ({ content: [{ type: "text", text: message }], isError: true })

/** A "make a copy" link for a design, pointed at this host's app. */
export function copyLink(baseUrl: string, design: ReturnType<typeof fillTemplate>): string {
  const payload = encodeShare({ v: 1, mode: "copy", design, at: Date.now() })
  return `${baseUrl.replace(/\/$/, "")}/#/copy/${payload}`
}

async function callTool(name: string, args: Record<string, unknown>, ctx: McpContext) {
  switch (name) {
    case "list_templates": {
      const kind = typeof args.kind === "string" ? args.kind : ""
      const category = typeof args.category === "string" ? args.category : ""
      const search = typeof args.search === "string" ? args.search.toLowerCase() : ""
      const limit = Math.min(200, Math.max(1, typeof args.limit === "number" ? args.limit : 40))
      const found = templateCatalogue().filter(
        (t) =>
          (!kind || t.kind === kind) &&
          (!category || t.category === category) &&
          (!search ||
            `${t.name} ${t.description} ${t.category}`.toLowerCase().includes(search) ||
            TEMPLATES.find((x) => x.id === t.id)?.tags.some((tag) => tag.includes(search))),
      )
      return text({ count: found.length, templates: found.slice(0, limit) })
    }
    case "get_template": {
      const found = templateCatalogue().find((t) => t.id === args.id)
      return found ? text(found) : toolError(`Unknown template "${String(args.id)}". Use list_templates.`)
    }
    case "create_design": {
      const checked = validateRenderRequest(args)
      if ("error" in checked) return toolError(checked.error)
      const design = fillTemplate(checked.request)
      return text({
        openInEditor: copyLink(ctx.baseUrl, design),
        note: "Open the link to finish this design in the editor, or render it with render_design.",
        design,
      })
    }
    case "render_design": {
      const checked = validateRenderRequest(args)
      if ("error" in checked) return toolError(checked.error)
      const design = fillTemplate(checked.request)
      if (!ctx.render) {
        return text({
          openInEditor: copyLink(ctx.baseUrl, design),
          image: null,
          note: "This host has no headless-browser worker, so it filled the design but cannot make pixels. Set PAPERLUME_RENDER_WORKER_URL, or render in the Platform tab.",
          design,
        })
      }
      const image = await ctx.render(design, checked.request.type, checked.request.width)
      return {
        content: [
          { type: "text", text: `Rendered ${design.name} as ${checked.request.type} at ${checked.request.width}px.` },
          ...(image.startsWith("data:image/")
            ? [{ type: "image", data: image.split(",")[1] ?? "", mimeType: `image/${checked.request.type === "jpg" ? "jpeg" : checked.request.type}` }]
            : [{ type: "text", text: image }]),
        ],
      }
    }
    case "list_formats":
      return text(FORMATS.map((f) => ({ id: f.id, label: f.label, width: f.w, height: f.h, unit: f.unit })))
    default:
      return toolError(`Unknown tool "${name}".`)
  }
}

/**
 * One MCP JSON-RPC message in, one answer out. Notifications (no id)
 * answer null. Unknown methods answer with the protocol's own error
 * shape, so a client sees a refusal it understands.
 */
export async function handleMcpMessage(
  message: unknown,
  ctx: McpContext,
): Promise<Record<string, unknown> | null> {
  const req = (message ?? {}) as JsonRpcRequest
  const id = req.id ?? null
  const reply = (result: unknown) => ({ jsonrpc: "2.0", id, result })
  const fail = (code: number, errorMessage: string) => ({
    jsonrpc: "2.0",
    id,
    error: { code, message: errorMessage },
  })

  switch (req.method) {
    case "initialize":
      return reply({
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: { name: "paperlume", version: "2.0.0" },
        instructions:
          "Paperlume makes flyers, posts, stories, banners and cards from templates. list_templates, then create_design or render_design with field values.",
      })
    case "notifications/initialized":
    case "notifications/cancelled":
      return null
    case "ping":
      return reply({})
    case "tools/list":
      return reply({ tools: TOOLS })
    case "tools/call": {
      const name = typeof req.params?.name === "string" ? req.params.name : ""
      const args = (req.params?.arguments ?? {}) as Record<string, unknown>
      try {
        return reply(await callTool(name, args, ctx))
      } catch (e) {
        return reply(toolError(e instanceof Error ? e.message : "That tool call failed."))
      }
    }
    default:
      return id === null ? null : fail(-32601, `Method not found: ${String(req.method)}`)
  }
}

/** The client configuration the panel shows, for the person's own server and key. */
export function mcpClientConfig(endpoint: string, key: string): string {
  const base = endpoint.replace(/\/$/, "") || "https://your-server.example"
  return JSON.stringify(
    {
      mcpServers: {
        paperlume: {
          url: `${base}/api/mcp`,
          headers: { Authorization: `Bearer ${key || "pl_live_…"}` },
        },
      },
    },
    null,
    2,
  )
}
