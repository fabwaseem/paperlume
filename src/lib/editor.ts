import type { CSSProperties } from "react"
import { create } from "zustand"
import type { Content, Design, ElementStyle } from "./design"
import { fontStack, otfSettings, variationSettings } from "./fonts"
import { textFillCss } from "./text-effects"
import { layoutCss } from "./text-fit"

/** The kind of selection a key holds. */
export function kindOfKey(k: string): "text" | "photo" | "logo" | "element" {
  if (k.startsWith("el:")) return "element"
  if (k === "photo") return "photo"
  if (k === "logo") return "logo"
  return "text"
}

/** What is selected on the canvas. Not saved: it belongs to this session. */
type EditorState = {
  /** The primary selection: a content path ("headline.lead"), "photo", or a free element id ("el:<id>"). */
  selected: string | null
  /** The selected element's kind decides which tools the toolbar shows. */
  kind: "text" | "photo" | "logo" | "element" | null
  /** Every selected key, in click order; the last is the primary. */
  multi: string[]
  select: (k: string | null, kind?: "text" | "photo" | "logo" | "element", additive?: boolean) => void
  /** Replaces the whole selection: the marquee's set, or the children of an ungrouped group. */
  selectMany: (keys: string[]) => void
  /** Copied element style, for "paste style". */
  clipboard: ElementStyle | null
  setClipboard: (s: ElementStyle | null) => void
  /** The image being cropped on the canvas: "el:<id>" or "photo" for the design's photo. Null when not cropping. */
  cropping: string | null
  setCropping: (c: string | null) => void
}

export const useEditor = create<EditorState>((set, get) => ({
  selected: null,
  kind: null,
  multi: [],
  select: (selected, kind = "text", additive = false) => {
    if (!selected || !additive) {
      set({ selected, kind: selected ? kind : null, multi: selected ? [selected] : [] })
      return
    }
    const { multi } = get()
    if (multi.includes(selected)) {
      const next = multi.filter((k) => k !== selected)
      const primary = next.at(-1) ?? null
      set({ selected: primary, kind: primary ? kindOfKey(primary) : null, multi: next })
    } else {
      set({ selected, kind, multi: [...multi, selected] })
    }
  },
  selectMany: (keys) => {
    const primary = keys.at(-1) ?? null
    set({ selected: primary, kind: primary ? kindOfKey(primary) : null, multi: keys })
  },
  clipboard: null,
  setClipboard: (clipboard) => set({ clipboard }),
  cropping: null,
  setCropping: (cropping) => set({ cropping }),
}))

/** Reads "areas.0.items.1.name" from the content. */
export function getPath(c: Content, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o == null ? o : (o as Record<string, unknown>)[k]), c)
}

/** Writes a string at a path, in place (inside a store recipe). */
export function setPath(c: Content, path: string, value: string) {
  const keys = path.split(".")
  const last = keys.pop()!
  const parent = keys.reduce<unknown>((o, k) => (o == null ? o : (o as Record<string, unknown>)[k]), c) as Record<string, unknown> | undefined
  if (parent && typeof parent[last] !== "object") parent[last] = value
}

/** A readable name for a path, for the toolbar. */
export function pathLabel(path: string) {
  const names: Record<string, string> = {
    "headline.lead": "Headline",
    "headline.accent": "Highlighted headline",
    lede: "Intro",
    badge: "Badge",
    "brand.name": "Brand name",
    "brand.role": "Tagline",
    "greeting.title": "Greeting",
    "greeting.subtitle": "Greeting line",
    areasTitle: "Services title",
    stepsTitle: "Steps title",
    "statement.lead": "Statement",
    "statement.accent": "Statement ending",
    "cta.title": "Call to action",
    "cta.body": "Call to action text",
    "cta.button": "Button",
    promise: "Promise line",
    moreLine: "Services footnote",
    "event.title": "Event title",
    "event.date": "Date",
    "event.time": "Time",
    "event.place": "Place",
    "qr.label": "QR caption",
    "contact.website": "Website",
    "contact.email": "Email",
    "contact.phone": "Phone",
    photo: "Photo",
    logo: "Logo",
  }
  if (names[path]) return names[path]
  const m = path.match(/^(\w+)\.(\d+)(?:\.items\.(\d+))?\.(\w+)$/)
  if (m) {
    const [, list, i, j, field] = m
    const n = Number(i) + 1
    if (list === "stats") return field === "value" ? `Number ${n}` : `Number ${n} label`
    if (list === "steps") return field === "title" ? `Step ${n}` : `Step ${n} text`
    if (list === "areas" && j != null) return field === "name" ? `Service ${n}.${Number(j) + 1}` : `Service ${n}.${Number(j) + 1} text`
    if (list === "areas") return `Area ${n}`
  }
  if (/^stack\.\d+$/.test(path)) return "Tech tag"
  return "Text"
}

const titleCase = (s: string) => s.replace(/\b\p{L}/gu, (m) => m.toUpperCase())
export const applyCase = (s: string, c?: ElementStyle["case"]) => (c === "title" ? titleCase(s) : s)

/** Turns an element style into inline CSS. */
export function elementCss(o: ElementStyle | undefined): CSSProperties {
  if (!o) return {}
  const css: CSSProperties = {}
  if (o.font) css.fontFamily = fontStack(o.font)
  if (o.weight) css.fontWeight = o.weight
  if (o.variation) css.fontVariationSettings = variationSettings(o.variation)
  if (o.otf) css.fontFeatureSettings = otfSettings(o.otf)
  Object.assign(css, layoutCss(o.layout))
  if (o.size && o.size !== 1) css.zoom = o.size
  if (o.color) css.color = o.color
  if (o.highlight) {
    css.backgroundColor = o.highlight
    css.padding = "0 0.18em"
    css.borderRadius = "0.22em"
    css.boxDecorationBreak = "clone"
    css.WebkitBoxDecorationBreak = "clone"
  }
  if (o.italic) css.fontStyle = "italic"
  const deco = [o.underline && "underline", o.strike && "line-through"].filter(Boolean).join(" ")
  if (deco) css.textDecoration = deco
  if (o.align) css.textAlign = o.align
  if (o.tracking != null) css.letterSpacing = `${o.tracking}em`
  if (o.leading) css.lineHeight = o.leading
  if (o.case === "upper") css.textTransform = "uppercase"
  if (o.case === "lower") css.textTransform = "lowercase"
  if (o.case === "none") css.textTransform = "none"
  if (o.opacity != null && o.opacity !== 1) css.opacity = o.opacity
  if (o.rotate) css.rotate = `${o.rotate}deg`
  if (o.shadow) css.textShadow = "0 2px 12px rgb(0 0 0 / 0.28)"
  if (o.effect) {
    const fx = textFillCss(o.effect, o.color)
    // An extrude and the soft shadow stack: the extrude first, then the glow.
    if (fx.textShadow && o.shadow) fx.textShadow = `${fx.textShadow}, 0 2px 12px rgb(0 0 0 / 0.28)`
    Object.assign(css, fx)
  }
  return css
}

/**
 * Content fields outside code may set: plugins with design:write, the
 * REST API, MCP, the embed SDK, brand governance. Words only, never
 * structure. Lives here, in a module first load already carries, so
 * none of those features pull the plugin catalogue in with them.
 */
export const WRITABLE_PATHS = [
  "brand.name", "brand.role", "headline.lead", "headline.accent", "lede", "badge",
  "greeting.title", "greeting.subtitle", "areasTitle", "moreLine",
  "statement.lead", "statement.accent", "stepsTitle", "cta.title", "cta.body",
  "cta.button", "promise", "contact.website", "contact.email", "contact.phone",
  "event.title", "event.date", "event.time", "event.place",
] as const

/** Sets a writable content path on a design draft. False when the path is not writable. */
export function setContentPath(design: Design, path: string, value: string): boolean {
  if (!(WRITABLE_PATHS as readonly string[]).includes(path)) return false
  const [head, tail] = path.split(".")
  const target = (design.content as unknown as Record<string, unknown>)[head]
  if (tail === undefined) {
    ;(design.content as unknown as Record<string, unknown>)[head] = value
  } else if (target && typeof target === "object") {
    ;(target as Record<string, unknown>)[tail] = value
  } else return false
  return true
}
