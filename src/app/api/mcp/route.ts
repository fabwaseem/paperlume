import { handleMcpMessage } from "@/lib/mcp"
import { hashApiKey, looksLikeApiKey } from "@/lib/rest-api"

/**
 * POST /api/mcp — the MCP server over Streamable HTTP, for the user's
 * own deployment. Same keys as the REST API: PAPERLUME_API_KEYS holds
 * their SHA-256 hashes. Without it the endpoint is off and says so.
 * render_design forwards to PAPERLUME_RENDER_WORKER_URL when one is
 * set; without a worker it fills the design and says pixels need one.
 */
export async function POST(request: Request) {
  const configured = (process.env.PAPERLUME_API_KEYS ?? "")
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean)
  if (!configured.length) {
    return Response.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32000,
          message:
            "The MCP server is not switched on for this deployment. Set PAPERLUME_API_KEYS to the SHA-256 hashes of your keys (the Platform tab shows them).",
        },
      },
      { status: 503 },
    )
  }
  const presented = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "")
  if (!looksLikeApiKey(presented) || !configured.includes(await hashApiKey(presented))) {
    return Response.json(
      { jsonrpc: "2.0", id: null, error: { code: -32001, message: "That API key is not recognised." } },
      { status: 401 },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json(
      { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error: send one JSON-RPC message." } },
      { status: 400 },
    )
  }

  const worker = process.env.PAPERLUME_RENDER_WORKER_URL
  const answer = await handleMcpMessage(body, {
    baseUrl: new URL(request.url).origin,
    render: worker
      ? async (design, type, width) => {
          const res = await fetch(worker, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ design, type, width }),
          })
          const out = (await res.json().catch(() => null)) as { image?: string; error?: string } | null
          if (!res.ok || !out?.image) throw new Error(out?.error ?? `The render worker answered ${res.status}.`)
          return out.image
        }
      : undefined,
  })
  if (answer === null) return new Response(null, { status: 202 })
  return Response.json(answer)
}
