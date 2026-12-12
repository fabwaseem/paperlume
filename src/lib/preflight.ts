"use client"

import type { Design } from "./design"
import type { ExportType } from "./exporter"
import { BASE_WIDTH, baseHeight, formatOf, sizeMm } from "./formats"

/**
 * Preflight: the checks that run before an export, while the design can
 * still be fixed. Every check reads the live canvas, so it only flags what
 * is actually on the page: a field the template hides is not empty, and a
 * photo the template crops is measured at the size it really prints.
 *
 * Nothing here blocks the export. Each issue is a warning or a note, and
 * the export button stays live.
 */

export type PreflightIssue = {
  level: "warn" | "info"
  title: string
  detail: string
}

export type PreflightInput = {
  type: ExportType
  /** Output width in pixels for raster types and the PDF's image. */
  width: number
  /** PDF only: the bleed toggle. */
  bleed: boolean
}

/** Print stays sharp at this many dots per inch and above. */
const PRINT_DPI_WARN = 150
/** Text closer than this to the trim can be cut off. */
const SAFE_MM = 5
/** How many edge issues are listed before the rest are counted. */
const MAX_EDGE_ISSUES = 3

/** "brand.name" to "Brand name"; "areas.0.title" to "Area 1 title". */
export function labelFor(path: string): string {
  const words: string[] = []
  for (const part of path.split(".")) {
    if (/^\d+$/.test(part)) {
      const prev = words[words.length - 1]
      if (prev) words[words.length - 1] = `${prev} ${Number(part) + 1}`
      continue
    }
    const word = part.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase()
    words.push(word.length > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word)
  }
  const label = words.join(" ")
  return label.charAt(0).toUpperCase() + label.slice(1)
}

/** Dots per inch for a run of pixels across a physical width. */
export function effectiveDpi(px: number, mm: number): number {
  return px / (mm / 25.4)
}

/** An RGB colour, or null when the value is transparent or not a colour. */
export function parseColor(color: string): { r: number; g: number; b: number } | null {
  const c = color.trim().toLowerCase()
  if (c === "transparent") return null
  const hex = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/)
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].split("").map((x) => x + x).join("") : hex[1]
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) }
  }
  const rgb = c.match(/^rgba?\(([^)]+)\)$/)
  if (rgb) {
    const [r, g, b, a] = rgb[1].split(",").map((x) => Number(x))
    if (a === 0) return null
    return { r, g, b }
  }
  return null
}

/** White, or close enough that a trim through it shows nothing. */
export function isWhite(color: string): boolean {
  if (color.trim().toLowerCase() === "transparent") return true
  const c = parseColor(color)
  return c != null && c.r >= 250 && c.g >= 250 && c.b >= 250
}

/** Relative luminance, 0 for black, 1 for white. */
export function relativeLuminance({ r, g, b }: { r: number; g: number; b: number }): number {
  const f = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

/** WCAG contrast ratio between two colours, 1 to 21. */
export function contrastRatio(a: { r: number; g: number; b: number }, b: { r: number; g: number; b: number }): number {
  const l1 = relativeLuminance(a)
  const l2 = relativeLuminance(b)
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1]
  return (hi + 0.05) / (lo + 0.05)
}

type Box = { x: number; y: number; w: number; h: number }

async function naturalSize(img: HTMLImageElement): Promise<{ w: number; h: number } | null> {
  if (!img.complete) {
    await Promise.race([
      new Promise<void>((res) => {
        img.addEventListener("load", () => res(), { once: true })
        img.addEventListener("error", () => res(), { once: true })
      }),
      new Promise<void>((res) => setTimeout(res, 3000)),
    ])
  }
  if (!img.naturalWidth || !img.naturalHeight) return null
  return { w: img.naturalWidth, h: img.naturalHeight }
}

/** The scale an element's own transform applies, from its matrix. */
function transformScale(el: HTMLElement): { x: number; y: number } {
  try {
    const m = new DOMMatrixReadOnly(getComputedStyle(el).transform)
    return { x: Math.abs(m.a) || 1, y: Math.abs(m.d) || 1 }
  } catch {
    return { x: 1, y: 1 }
  }
}

/**
 * The frame a cover-fit image is cropped to: the nearest ancestor that
 * clips it. Without one, the image itself is the frame.
 */
function clippingFrame(el: HTMLElement, root: HTMLElement): HTMLElement {
  let p = el.parentElement
  while (p && p !== root) {
    const o = getComputedStyle(p)
    if (/(hidden|clip|auto|scroll)/.test(`${o.overflowX} ${o.overflowY}`)) return p
    p = p.parentElement
  }
  return el
}

/** Whether an element puts ink on the page (not just a transparent box). */
function paints(el: HTMLElement, canvasArea: number): boolean {
  if (el.tagName === "IMG") return true
  const cs = getComputedStyle(el)
  if (cs.backgroundImage !== "none") return true
  if (cs.backgroundColor && !isWhite(cs.backgroundColor)) return true
  if (el.tagName === "SVG") {
    // Big art counts; small icons do not.
    const r = el.getBoundingClientRect()
    if (r.width * r.height > canvasArea * 0.02) return true
  }
  return false
}

/**
 * The colour behind a text element: the nearest ancestor with a solid
 * background, or the page colour. Null when it cannot be told: a gradient
 * or mesh behind it, or a photo or large artwork overlapping it.
 */
function effectiveBackground(el: HTMLElement, root: HTMLElement, blockers: DOMRect[], paper: string): { r: number; g: number; b: number } | null {
  const r = el.getBoundingClientRect()
  for (const b of blockers) {
    if (r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top) return null
  }
  let cur: HTMLElement | null = el
  while (cur) {
    const cs = getComputedStyle(cur)
    if (cs.backgroundImage !== "none") return null
    const bg = parseColor(cs.backgroundColor)
    if (bg) return bg
    if (cur === root) break
    cur = cur.parentElement
  }
  return parseColor(paper)
}

export async function runPreflight(design: Design, node: HTMLElement, o: PreflightInput): Promise<PreflightIssue[]> {
  const issues: PreflightIssue[] = []
  const format = formatOf(design)
  const mm = sizeMm(format)
  const height = baseHeight(format)
  const canvasRect = node.getBoundingClientRect()
  const scale = canvasRect.width / BASE_WIDTH
  const toLayout = (r: DOMRect): Box => ({
    x: (r.left - canvasRect.left) / scale,
    y: (r.top - canvasRect.top) / scale,
    w: r.width / scale,
    h: r.height / scale,
  })
  const isPrint = o.type === "pdf" || o.type === "print"

  // Empty fields: rendered text elements with nothing in them. A field the
  // template hides is not in the DOM, so it is never flagged.
  for (const el of node.querySelectorAll<HTMLElement>("[data-k]")) {
    const k = el.dataset.k
    if (!k || k === "photo") continue
    if (!el.textContent?.trim()) {
      issues.push({
        level: "warn",
        title: `${labelFor(k)} is empty`,
        detail: "This field shows blank in the export. Fill it in, or hide it if it is not needed.",
      })
    }
  }

  // No photo: the slot is showing its placeholder art.
  const photo = node.querySelector<HTMLElement>('[data-k="photo"]')
  if (photo && !photo.querySelector("img") && photo.querySelector("svg")) {
    issues.push({
      level: "info",
      title: "No photo yet",
      detail: "The placeholder art exports in its place. Add a photo from the Photo panel if this design should carry one.",
    })
  }

  // Text near the edge, and text too faint against its background. Both
  // read the same rendered text boxes.
  const canvasArea = canvasRect.width * canvasRect.height
  const blockers: DOMRect[] = [
    ...node.querySelectorAll("img"),
    ...[...node.querySelectorAll("svg")].filter((s) => {
      const r = s.getBoundingClientRect()
      return r.width * r.height > canvasArea * 0.02
    }),
  ].map((el) => el.getBoundingClientRect())
  const edge: { label: string; mm: number; side: string }[] = []
  const faint: { label: string; ratio: number; needed: number }[] = []
  for (const el of node.querySelectorAll<HTMLElement>("[data-k]")) {
    const k = el.dataset.k
    if (!k || k === "photo" || !el.textContent?.trim()) continue
    const r = toLayout(el.getBoundingClientRect())
    const margins = {
      left: (r.x / BASE_WIDTH) * mm.w,
      top: (r.y / height) * mm.h,
      right: ((BASE_WIDTH - (r.x + r.w)) / BASE_WIDTH) * mm.w,
      bottom: ((height - (r.y + r.h)) / height) * mm.h,
    }
    const side = (Object.keys(margins) as (keyof typeof margins)[]).reduce((a, b) => (margins[a] <= margins[b] ? a : b))
    if (margins[side] < SAFE_MM) edge.push({ label: labelFor(k), mm: margins[side], side })

    const cs = getComputedStyle(el)
    const fg = parseColor(cs.color)
    const bg = fg ? effectiveBackground(el, node, blockers, design.style.paper) : null
    if (fg && bg) {
      const size = parseFloat(cs.fontSize)
      const weight = Number(cs.fontWeight) || 400
      const large = size >= 24 || (size >= 18.66 && weight >= 700)
      const needed = large ? 3 : 4.5
      const ratio = contrastRatio(fg, bg)
      if (ratio < needed) faint.push({ label: labelFor(k), ratio, needed })
    }
  }
  edge.sort((a, b) => a.mm - b.mm)
  for (const e of edge.slice(0, MAX_EDGE_ISSUES)) {
    issues.push({
      level: "warn",
      title: `${e.label} sits close to the ${e.side} edge`,
      detail: `About ${Math.max(0, e.mm).toFixed(1)} mm from the trim. Text that close can be cut off, so give it a little more room.`,
    })
  }
  if (edge.length > MAX_EDGE_ISSUES) {
    issues.push({
      level: "info",
      title: `${edge.length - MAX_EDGE_ISSUES} more fields near an edge`,
      detail: "Check the margins before printing.",
    })
  }
  faint.sort((a, b) => a.ratio - b.ratio)
  for (const f of faint.slice(0, MAX_EDGE_ISSUES)) {
    issues.push({
      level: "warn",
      title: `${f.label} is hard to read`,
      detail: `Contrast is ${f.ratio.toFixed(1)}:1. Text this size needs at least ${f.needed}:1 against its background.`,
    })
  }
  if (faint.length > MAX_EDGE_ISSUES) {
    issues.push({
      level: "info",
      title: `${faint.length - MAX_EDGE_ISSUES} more fields are hard to read`,
      detail: "Check the text colours against their backgrounds.",
    })
  }

  // Photo resolution: raster images, at the size they really print. A
  // zoomed photo shows fewer of its pixels across the frame, so the zoom
  // counts against it. Logos are vector or tiny; only the photo is sized
  // here, plus any other raster image big enough to matter.
  const imgs = [...node.querySelectorAll("img")].filter((img) => {
    const src = img.getAttribute("src") ?? ""
    return src !== "" && !src.startsWith("data:image/svg") && !src.endsWith(".svg")
  })
  for (const img of imgs) {
    const natural = await naturalSize(img)
    if (!natural) continue
    const frame = toLayout(clippingFrame(img, node).getBoundingClientRect())
    const zoom = transformScale(img)
    const shownW = natural.w / zoom.x
    const shownH = natural.h / zoom.y
    if (isPrint) {
      const dpi = Math.min(effectiveDpi(shownW, (frame.w / BASE_WIDTH) * mm.w), effectiveDpi(shownH, (frame.h / height) * mm.h))
      if (dpi < PRINT_DPI_WARN) {
        issues.push({
          level: "warn",
          title: "Photo is low resolution for print",
          detail: `About ${Math.round(dpi)} DPI at this size. Print stays sharp at 150 DPI and above; use a larger photo or a smaller print size.`,
        })
      }
    } else {
      const outW = (frame.w / BASE_WIDTH) * o.width
      const outH = (frame.h / BASE_WIDTH) * o.width
      const factor = Math.max(outW / shownW, outH / shownH)
      if (factor > 1.05) {
        issues.push({
          level: "warn",
          title: "Photo will be enlarged beyond its size",
          detail: `It exports about ${factor.toFixed(1)}× its natural size, so it will look soft. Use a larger photo or export smaller.`,
        })
      }
    }
  }

  // Missing bleed: only for print, only when ink actually reaches the edge.
  if (isPrint && !o.bleed) {
    let reaches = false
    const all = [node, ...node.querySelectorAll<HTMLElement>("*")]
    for (const el of all) {
      const r = toLayout(el.getBoundingClientRect())
      const touches = r.x <= 1 || r.y <= 1 || r.x + r.w >= BASE_WIDTH - 1 || r.y + r.h >= height - 1
      if (touches && paints(el, canvasArea)) {
        reaches = true
        break
      }
    }
    if (reaches) {
      issues.push({
        level: "warn",
        title: "No bleed",
        detail: "Colour runs to the edge of the page. Turn on “3 mm bleed” so the trim does not cut into it.",
      })
    }
  }

  return issues
}
