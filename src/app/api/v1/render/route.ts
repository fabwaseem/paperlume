import { fillTemplate, hashApiKey, looksLikeApiKey, validateRenderRequest } from "@/lib/rest-api"

/**
 * POST /api/v1/render — fill a template and return an image.
 *
 * This handler is the server half of the contract, for the user's own
 * deployment. It checks the API key against the SHA-256 hashes in
 * PAPERLUME_API_KEYS (comma-separated; create keys in the Platform
 * tab, the hash is shown there), validates the request and fills the
 * template with the same code the browser playground uses.
 *
 * Turning the filled design into pixels needs a headless browser.
 * Point PAPERLUME_RENDER_WORKER_URL at a worker that accepts
 * { design, type, width } and answers { image } (a data URL or a
 * hosted URL), and this handler forwards to it. Without a worker it
 * answers with the filled design itself and says so, rather than
 * pretending an image exists. Without PAPERLUME_API_KEYS the API is
 * off, and says that too.
 */
export async function POST(request: Request) {
  const configured = (process.env.PAPERLUME_API_KEYS ?? "")
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean)
  if (!configured.length) {
    return Response.json(
      {
        error:
          "The render API is not switched on for this deployment. Set PAPERLUME_API_KEYS to the SHA-256 hashes of your keys (the Platform tab shows them), and PAPERLUME_RENDER_WORKER_URL to a headless-browser worker for images.",
      },
      { status: 503 },
    )
  }
  const presented = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "")
  if (!looksLikeApiKey(presented) || !configured.includes(await hashApiKey(presented))) {
    return Response.json({ error: "That API key is not recognised." }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: "Send a JSON object." }, { status: 400 })
  }
  const checked = validateRenderRequest(body)
  if ("error" in checked) return Response.json({ error: checked.error }, { status: checked.status })

  const design = fillTemplate(checked.request)
  const worker = process.env.PAPERLUME_RENDER_WORKER_URL
  if (!worker) {
    return Response.json({
      status: "filled",
      design,
      image: null,
      note: "The template is filled. Images need a headless-browser worker: set PAPERLUME_RENDER_WORKER_URL on this server, or render in the Platform tab's playground.",
    })
  }
  try {
    const res = await fetch(worker, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ design, type: checked.request.type, width: checked.request.width }),
    })
    const answer = (await res.json().catch(() => null)) as { image?: string; error?: string } | null
    if (!res.ok || !answer?.image) {
      return Response.json(
        { error: answer?.error ?? `The render worker answered ${res.status}.` },
        { status: 502 },
      )
    }
    return Response.json({ status: "rendered", image: answer.image, type: checked.request.type, width: checked.request.width })
  } catch {
    return Response.json({ error: "The render worker could not be reached." }, { status: 502 })
  }
}
