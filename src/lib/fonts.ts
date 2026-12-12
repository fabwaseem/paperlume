/**
 * Design fonts, loaded on demand from Google Fonts. Nothing here ships with
 * the app: a font's stylesheet is added the first time a design uses it, and
 * only that family is downloaded. The editor's own UI font comes from
 * next/font in the root layout.
 */

export type FontCategory = "Sans" | "Display" | "Serif" | "Script" | "Mono" | "Custom"

export const FONT_CATEGORIES: FontCategory[] = ["Sans", "Display", "Serif", "Script", "Mono", "Custom"]

/** One variable axis a font offers, beyond weight. */
export type VariableAxis = { axis: string; label: string; min: number; max: number; def: number }

export type FontDef = {
  id: string
  family: string
  category: FontCategory
  /** Google Fonts css2 axis spec, e.g. "wght@400..900" or "wght@400;700". */
  axes: string
  /** Weights the picker offers. */
  weights: number[]
  /** Variable axes the picker offers as sliders, beyond weight. */
  variable?: VariableAxis[]
  /** A font the user uploaded: it is registered with FontFace, never fetched from Google. */
  local?: boolean
}

const range = (from: number, to: number) => [100, 200, 300, 400, 500, 600, 700, 800, 900].filter((w) => w >= from && w <= to)

export const FONTS: FontDef[] = [
  { id: "urbanist", family: "Urbanist", category: "Sans", axes: "wght@300..900", weights: range(300, 900) },
  { id: "inter", family: "Inter", category: "Sans", axes: "opsz,wght@14..32,300..900", weights: range(300, 900), variable: [{ axis: "opsz", label: "Optical size", min: 14, max: 32, def: 14 }] },
  { id: "manrope", family: "Manrope", category: "Sans", axes: "wght@300..800", weights: range(300, 800) },
  { id: "jakarta", family: "Plus Jakarta Sans", category: "Sans", axes: "wght@300..800", weights: range(300, 800) },
  { id: "dm-sans", family: "DM Sans", category: "Sans", axes: "wght@300..900", weights: range(300, 900) },
  { id: "outfit", family: "Outfit", category: "Sans", axes: "wght@300..900", weights: range(300, 900) },
  { id: "sora", family: "Sora", category: "Sans", axes: "wght@300..800", weights: range(300, 800) },
  { id: "montserrat", family: "Montserrat", category: "Sans", axes: "wght@300..900", weights: range(300, 900) },
  { id: "poppins", family: "Poppins", category: "Sans", axes: "wght@400;500;600;700;800;900", weights: [400, 500, 600, 700, 800, 900] },
  { id: "figtree", family: "Figtree", category: "Sans", axes: "wght@300..900", weights: range(300, 900) },
  { id: "lexend", family: "Lexend", category: "Sans", axes: "wght@300..900", weights: range(300, 900) },
  { id: "rubik", family: "Rubik", category: "Sans", axes: "wght@300..900", weights: range(300, 900) },
  { id: "nunito", family: "Nunito", category: "Sans", axes: "wght@300..900", weights: range(300, 900) },
  { id: "raleway", family: "Raleway", category: "Sans", axes: "wght@300..900", weights: range(300, 900) },
  { id: "space-grotesk", family: "Space Grotesk", category: "Display", axes: "wght@300..700", weights: range(300, 700) },
  { id: "bricolage", family: "Bricolage Grotesque", category: "Display", axes: "opsz,wght@12..96,300..800", weights: range(300, 800), variable: [{ axis: "opsz", label: "Optical size", min: 12, max: 96, def: 14 }] },
  { id: "syne", family: "Syne", category: "Display", axes: "wght@400..800", weights: range(400, 800) },
  { id: "unbounded", family: "Unbounded", category: "Display", axes: "wght@300..900", weights: range(300, 900) },
  { id: "archivo", family: "Archivo", category: "Display", axes: "wdth,wght@62..125,300..900", weights: range(300, 900), variable: [{ axis: "wdth", label: "Width", min: 62, max: 125, def: 100 }] },
  { id: "anton", family: "Anton", category: "Display", axes: "wght@400", weights: [400] },
  { id: "bebas", family: "Bebas Neue", category: "Display", axes: "wght@400", weights: [400] },
  { id: "oswald", family: "Oswald", category: "Display", axes: "wght@300..700", weights: range(300, 700) },
  { id: "big-shoulders", family: "Big Shoulders Display", category: "Display", axes: "wght@300..900", weights: range(300, 900) },
  { id: "fraunces", family: "Fraunces", category: "Serif", axes: "ital,opsz,wght@0,9..144,300..900;1,9..144,300..900", weights: range(300, 900), variable: [{ axis: "opsz", label: "Optical size", min: 9, max: 144, def: 14 }] },
  { id: "playfair", family: "Playfair Display", category: "Serif", axes: "ital,wght@0,400..900;1,400..900", weights: range(400, 900) },
  { id: "instrument-serif", family: "Instrument Serif", category: "Serif", axes: "wght@400", weights: [400] },
  { id: "dm-serif", family: "DM Serif Display", category: "Serif", axes: "wght@400", weights: [400] },
  { id: "lora", family: "Lora", category: "Serif", axes: "ital,wght@0,400..700;1,400..700", weights: range(400, 700) },
  { id: "cormorant", family: "Cormorant Garamond", category: "Serif", axes: "wght@300..700", weights: range(300, 700) },
  { id: "caveat", family: "Caveat", category: "Script", axes: "ital,wght@0,400..700;1,400..700", weights: range(400, 700) },
  { id: "dancing", family: "Dancing Script", category: "Script", axes: "ital,wght@0,400..700;1,400..700", weights: range(400, 700) },
  { id: "pacifico", family: "Pacifico", category: "Script", axes: "wght@400", weights: [400] },
  { id: "geist-mono", family: "Geist Mono", category: "Mono", axes: "wght@300..800", weights: range(300, 800) },
  { id: "jetbrains", family: "JetBrains Mono", category: "Mono", axes: "wght@300..800", weights: range(300, 800) },
]

/** Fonts added at runtime: uploads and Google fonts picked from the browser. The picker and the canvas read through getFont, so a font registered here works everywhere a curated one does. */
const dynamic = new Map<string, FontDef>()

/** Registers a runtime font, replacing any earlier one with the same id. */
export function registerFontDef(def: FontDef) {
  dynamic.set(def.id, def)
}

/** Every runtime font, in the order it was registered. */
export function getDynamicFonts(): FontDef[] {
  return [...dynamic.values()]
}

export const getFont = (id: string) => dynamic.get(id) ?? FONTS.find((f) => f.id === id) ?? FONTS[0]

/** CSS font-family value for a font id, with a sensible fallback. */
export function fontStack(id: string) {
  const f = getFont(id)
  const fallback = f.category === "Serif" ? "Georgia, serif" : f.category === "Script" ? "cursive" : f.category === "Mono" ? "ui-monospace, monospace" : "system-ui, sans-serif"
  return `"${f.family}", ${fallback}`
}

const loading = new Map<string, Promise<void>>()

/**
 * Adds a font's stylesheet once and resolves when its faces are ready, so a
 * preview or export never renders with the fallback. crossorigin lets the
 * exporter read the @font-face rules and inline the files. A local font is
 * already registered with FontFace: this only waits for its faces.
 */
export function ensureFont(id: string): Promise<void> {
  if (typeof document === "undefined") return Promise.resolve()
  const f = getFont(id)
  const cached = loading.get(f.id)
  if (cached) return cached

  if (f.local) {
    const p = Promise.all(f.weights.slice(0, 4).map((w) => document.fonts.load(`${w} 1em "${f.family}"`)))
      .catch(() => undefined)
      .then(() => undefined)
    loading.set(f.id, p)
    return p
  }

  const href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.family).replace(/%20/g, "+")}:${f.axes}&display=swap`
  const p = new Promise<void>((resolve) => {
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = href
    link.crossOrigin = "anonymous"
    link.dataset.font = f.id
    link.onload = () => {
      Promise.all(f.weights.filter((w) => w >= 400).slice(0, 4).map((w) => document.fonts.load(`${w} 1em "${f.family}"`)))
        .catch(() => undefined)
        .then(() => resolve())
    }
    link.onerror = () => resolve()
    document.head.appendChild(link)
  })
  loading.set(f.id, p)
  return p
}

const previews = new Set<string>()

/**
 * Loads a set of fonts in the background, each once. Used on idle after
 * startup for the fonts the templates need, so the app's own designs render
 * in their real type even offline: the service worker keeps the files.
 */
export function warmFonts(ids: (string | undefined)[]) {
  if (typeof document === "undefined" || !navigator.onLine) return
  for (const id of [...new Set(ids.filter((f): f is string => !!f))]) void ensureFont(id)
}

/** Family name used for a font's picker preview. */
export const previewFamily = (id: string) => `pl-preview-${id}`

/**
 * Loads just the letters of a font's own name (Google's text= subset, a few
 * hundred bytes) under a private family name, so the picker can show each
 * font in itself without downloading every font in full.
 */
export function previewFont(id: string) {
  if (typeof document === "undefined" || previews.has(id)) return
  previews.add(id)
  const f = getFont(id)
  if (f.local) return
  const weight = f.weights.includes(600) ? 600 : f.weights.at(-1)
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.family).replace(/%20/g, "+")}:wght@${weight}&text=${encodeURIComponent(f.family + "Aa")}`
  fetch(url)
    .then((r) => (r.ok ? r.text() : ""))
    .then((css) => {
      if (!css) return
      const style = document.createElement("style")
      style.textContent = css.replace(/font-family:\s*'[^']+'/g, `font-family: '${previewFamily(id)}'`)
      document.head.appendChild(style)
    })
    .catch(() => previews.delete(id))
}

/** The font-variation-settings value for the variable axes a user picked, or undefined when none are set. */
export function variationSettings(variation?: Record<string, number>): string | undefined {
  if (!variation) return undefined
  const parts = Object.entries(variation)
    .filter(([, v]) => v != null && Number.isFinite(v))
    .map(([axis, v]) => `"${axis}" ${v}`)
  return parts.length ? parts.join(", ") : undefined
}

/** OpenType features a user picked: ligatures off, small caps, tabular numbers, fractions. */
export type OpenTypeFeatures = { liga?: boolean; smcp?: boolean; tnum?: boolean; frac?: boolean }

/** The font-feature-settings value for the picked features, or undefined when none are set. Ligatures are on by default, so only an explicit off is written. */
export function otfSettings(o?: OpenTypeFeatures): string | undefined {
  if (!o) return undefined
  const parts: string[] = []
  if (o.liga === false) parts.push('"liga" 0')
  if (o.smcp) parts.push('"smcp" 1')
  if (o.tnum) parts.push('"tnum" 1')
  if (o.frac) parts.push('"frac" 1')
  return parts.length ? parts.join(", ") : undefined
}
