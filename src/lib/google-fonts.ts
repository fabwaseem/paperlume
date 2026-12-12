import { dbGet, dbPut } from "./db"
import type { FontDef } from "./fonts"

/** One entry of the Google Fonts catalogue, as the public list API returns it. */
export type GoogleFontMeta = {
  id: string
  family: string
  variants: string[]
  subsets: string[]
  category: string
}

const LIST_KEY = "google-fonts-list"
const LIST_TTL_MS = 7 * 24 * 60 * 60 * 1000
export const GOOGLE_FONTS_API = "https://gwfh.mranftl.com/api/fonts"

/**
 * The full catalogue, cached in the browser for a week. The list is
 * fetched from the public google-webfonts-helper API, which needs no
 * key. A failed fetch still returns a stale list when one is saved.
 */
export async function fetchGoogleFontsList(): Promise<GoogleFontMeta[]> {
  const raw = await dbGet(LIST_KEY).catch(() => null)
  const cached = raw ? (JSON.parse(raw) as { fetchedAt: number; fonts: GoogleFontMeta[] }) : null
  if (cached && Date.now() - cached.fetchedAt < LIST_TTL_MS) return cached.fonts
  try {
    const res = await fetch(GOOGLE_FONTS_API)
    if (!res.ok) throw new Error(`Google Fonts list failed: ${res.status}`)
    const fonts = (await res.json()) as GoogleFontMeta[]
    await dbPut(LIST_KEY, JSON.stringify({ fetchedAt: Date.now(), fonts })).catch(() => undefined)
    return fonts
  } catch (e) {
    if (cached) return cached.fonts
    throw e
  }
}

/** The first matches for a search, in catalogue order (most popular first). */
export function searchGoogleFonts(list: GoogleFontMeta[], q: string, limit = 30): GoogleFontMeta[] {
  const needle = q.trim().toLowerCase()
  if (!needle) return list.slice(0, limit)
  return list.filter((f) => f.family.toLowerCase().includes(needle)).slice(0, limit)
}

const CATEGORIES: Record<string, FontDef["category"]> = {
  "sans-serif": "Sans",
  serif: "Serif",
  display: "Display",
  handwriting: "Script",
  monospace: "Mono",
}

/**
 * Turns a catalogue entry into a font definition the app can load: the
 * weights it ships, and the css2 axis spec for them. "regular" is 400
 * and "italic" is 400 italic.
 */
export function fontDefFromMeta(meta: GoogleFontMeta): FontDef {
  const weights = [...new Set(meta.variants.map((v) => (v === "regular" || v === "italic" ? 400 : Number.parseInt(v, 10))).filter((w) => Number.isFinite(w) && w > 0))].sort((a, b) => a - b)
  const italics = meta.variants.some((v) => v.includes("italic"))
  const ws = weights.length ? weights : [400]
  const axes = italics ? `ital,wght@0,${ws.join(";0,")};1,${ws.join(";1,")}` : `wght@${ws.join(";")}`
  return {
    id: `gf:${meta.id}`,
    family: meta.family,
    category: CATEGORIES[meta.category] ?? "Sans",
    axes,
    weights: ws,
  }
}
