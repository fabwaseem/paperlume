import { templateCatalogue } from "@/lib/rest-api"

/**
 * GET /api/v1/templates — the public catalogue a render request can
 * name, with the fields each template can be filled with. No key
 * needed: it is the same list the gallery shows.
 */
export function GET() {
  return Response.json({ templates: templateCatalogue() })
}
