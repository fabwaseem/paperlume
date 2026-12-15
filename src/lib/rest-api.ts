/**
 * The public REST API (Stage 10, Platform): fill a template, get an
 * image. One contract, two places it runs:
 *
 * - In this browser, the render playground below the keys: the same
 *   engine the editor exports with, headless, so the API is real to
 *   try today with no server at all.
 * - On the user's own server, where the route handlers in
 *   `src/app/api/v1` validate the key and the request and fill the
 *   template; turning the filled design into pixels needs a headless
 *   browser worker on that server, which only the user can host. The
 *   panel takes their endpoint and key, kept locally, and sends the
 *   same request there.
 *
 * Keys are shown once and stored as SHA-256 hashes, here and (by the
 * same code) on a server. Nothing about the API gates the editor:
 * rendering your own designs in the app stays free and unlimited.
 */

import { create } from "zustand"
import { createDesign, uid, type Design } from "./design"
import { setContentPath, WRITABLE_PATHS } from "./plugins"
import { FORMATS } from "./formats"
import { TEMPLATES } from "@/templates/registry"
import { recordAudit } from "./audit"

/* ------------------------------------------------------------------ */
/* API keys.                                                          */
/* ------------------------------------------------------------------ */

export type ApiKey = {
  id: string
  name: string
  /** First characters of the key, for recognising it in the list. */
  prefix: string
  /** SHA-256 of the full key. The key itself is never stored. */
  hash: string
  createdAt: number
  lastUsedAt?: number
}

const KEY_ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

/** A fresh key: `pl_live_` plus 32 random characters. Shown once. */
export function newApiKey(random: () => number = Math.random): string {
  let body = ""
  for (let i = 0; i < 32; i++) body += KEY_ALPHABET[Math.floor(random() * KEY_ALPHABET.length)]
  return `pl_live_${body}`
}

export const looksLikeApiKey = (key: string) => /^pl_live_[A-Za-z0-9]{32}$/.test(key.trim())

/** SHA-256 hex of a key, the only form ever stored. */
export async function hashApiKey(key: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key.trim()))
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("")
}

/** The stored key a presented key matches, or null. Compared in full, never by prefix. */
export async function matchApiKey(keys: ApiKey[], presented: string): Promise<ApiKey | null> {
  if (!looksLikeApiKey(presented)) return null
  const hash = await hashApiKey(presented)
  return keys.find((k) => k.hash === hash) ?? null
}

/* ------------------------------------------------------------------ */
/* The render contract.                                               */
/* ------------------------------------------------------------------ */

export type RenderType = "png" | "jpg" | "webp" | "svg"

export type RenderRequest = {
  template: string
  /** Content fields by path, e.g. { "headline.lead": "Sale ends Friday" }. */
  fields?: Record<string, string>
  /** A size preset id. Defaults to the template's own. */
  format?: string
  type?: RenderType
  /** Output width in px, 200 to 4000. */
  width?: number
  /** Accent colour override, a hex colour. */
  accent?: string
  name?: string
}

export type NormalizedRender = Required<Omit<RenderRequest, "accent" | "name">> & {
  accent?: string
  name?: string
}

export const RENDER_FIELDS = WRITABLE_PATHS

/** A render request as it arrived over the wire, checked. Errors carry the HTTP status to answer with. */
export function validateRenderRequest(
  raw: unknown,
): { request: NormalizedRender } | { error: string; status: number } {
  if (!raw || typeof raw !== "object") return { error: "Send a JSON object.", status: 400 }
  const r = raw as Record<string, unknown>
  const template = typeof r.template === "string" ? r.template : ""
  if (!TEMPLATES.some((t) => t.id === template))
    return { error: `Unknown template "${template}". GET /api/v1/templates lists them.`, status: 404 }
  const fields: Record<string, string> = {}
  if (r.fields !== undefined) {
    if (!r.fields || typeof r.fields !== "object" || Array.isArray(r.fields))
      return { error: "fields must be an object of content paths to words.", status: 400 }
    for (const [path, value] of Object.entries(r.fields as Record<string, unknown>)) {
      if (!(RENDER_FIELDS as readonly string[]).includes(path))
        return { error: `Field "${path}" cannot be filled. Fillable fields: ${RENDER_FIELDS.join(", ")}.`, status: 400 }
      if (typeof value !== "string") return { error: `Field "${path}" must be words, not ${typeof value}.`, status: 400 }
      fields[path] = value.slice(0, 2000)
    }
  }
  const format = typeof r.format === "string" ? r.format : undefined
  if (format && !FORMATS.some((f) => f.id === format))
    return { error: `Unknown format "${format}".`, status: 400 }
  const type = (typeof r.type === "string" ? r.type : "png") as RenderType
  if (!["png", "jpg", "webp", "svg"].includes(type))
    return { error: `type must be png, jpg, webp or svg.`, status: 400 }
  const width = typeof r.width === "number" ? Math.round(r.width) : 1200
  if (width < 200 || width > 4000) return { error: "width must be between 200 and 4000.", status: 400 }
  const accent = typeof r.accent === "string" ? r.accent : undefined
  if (accent && !/^#[0-9a-f]{6}$/i.test(accent)) return { error: "accent must be a hex colour like #65a30d.", status: 400 }
  const t = TEMPLATES.find((x) => x.id === template)!
  return {
    request: {
      template,
      fields,
      format: format ?? t.format ?? "a4",
      type,
      width,
      accent,
      name: typeof r.name === "string" ? r.name.slice(0, 120) : undefined,
    },
  }
}

/** Fills a template with a validated request: the design the engine renders. */
export function fillTemplate(request: NormalizedRender): Design {
  const design = createDesign(request.template, request.name)
  design.format = request.format
  for (const [path, value] of Object.entries(request.fields)) setContentPath(design, path, value)
  if (request.accent) design.style.accent = request.accent
  return design
}

/** The public catalogue: what GET /api/v1/templates answers. */
export function templateCatalogue() {
  return TEMPLATES.map((t) => ({
    id: t.id,
    name: t.name,
    kind: t.kind,
    category: t.category,
    description: t.description,
    format: t.format ?? null,
    fields: RENDER_FIELDS,
  }))
}

/** The curl example the panel shows, with the person's own endpoint and key filled in. */
export function curlExample(endpoint: string, key: string, request: RenderRequest): string {
  const base = endpoint.replace(/\/$/, "") || "https://your-server.example"
  return [
    `curl -X POST ${base}/api/v1/render \\`,
    `  -H "Authorization: Bearer ${key || "pl_live_…"}" \\`,
    `  -H "Content-Type: application/json" \\`,
    `  -d '${JSON.stringify(request)}'`,
  ].join("\n")
}

/* ------------------------------------------------------------------ */
/* Keys and the server endpoint, kept in this browser.                */
/* ------------------------------------------------------------------ */

const KEYS_KEY = "paperlume:api-keys"
const ENDPOINT_KEY = "paperlume:api-endpoint"

function readKeys(): ApiKey[] {
  if (typeof localStorage === "undefined") return []
  try {
    const parsed = JSON.parse(localStorage.getItem(KEYS_KEY) ?? "[]") as ApiKey[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

type ApiState = {
  keys: ApiKey[]
  endpoint: string
  /** Creates a key and returns it in full, the one time it is shown. */
  createKey: (name: string) => Promise<string>
  revokeKey: (id: string) => void
  setEndpoint: (endpoint: string) => void
}

export const useApi = create<ApiState>()((set, get) => ({
  keys: readKeys(),
  endpoint: typeof localStorage === "undefined" ? "" : (localStorage.getItem(ENDPOINT_KEY) ?? ""),

  createKey: async (name) => {
    const key = newApiKey(() => {
      const buf = new Uint32Array(1)
      crypto.getRandomValues(buf)
      return buf[0] / 2 ** 32
    })
    const record: ApiKey = {
      id: uid(),
      name: name.trim() || "API key",
      prefix: key.slice(0, 12),
      hash: await hashApiKey(key),
      createdAt: Date.now(),
    }
    const keys = [...get().keys, record]
    if (typeof localStorage !== "undefined") localStorage.setItem(KEYS_KEY, JSON.stringify(keys))
    set({ keys })
    recordAudit("api-key.created", record.name, record.prefix)
    return key
  },

  revokeKey: (id) => {
    const revoked = get().keys.find((k) => k.id === id)
    const keys = get().keys.filter((k) => k.id !== id)
    if (typeof localStorage !== "undefined") localStorage.setItem(KEYS_KEY, JSON.stringify(keys))
    set({ keys })
    if (revoked) recordAudit("api-key.revoked", revoked.name, revoked.prefix)
  },

  setEndpoint: (endpoint) => {
    if (typeof localStorage !== "undefined") localStorage.setItem(ENDPOINT_KEY, endpoint)
    set({ endpoint })
  },
}))

/**
 * Sends a render request to the person's own server. The answer is
 * reported as it comes: an image, a filled design, or the server's
 * own refusal. Nothing pretends a render happened elsewhere.
 */
export async function renderOnServer(
  endpoint: string,
  key: string,
  request: RenderRequest,
): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
  try {
    const res = await fetch(`${endpoint.replace(/\/$/, "")}/api/v1/render`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(request),
    })
    const body = (await res.json().catch(() => null)) as { error?: string } | null
    if (!res.ok) return { ok: false, error: body?.error ?? `Your server answered ${res.status}.` }
    return { ok: true, body }
  } catch {
    return { ok: false, error: "Your server could not be reached from this browser." }
  }
}
