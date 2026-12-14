import type { AdjustParams, CutoutFx } from "./adjust"
import { uid, displayPhotoSrc, type Design, type IconName, type Photo, type TextStyleId } from "./design"
import { getPath } from "./editor"
import type { OpenTypeFeatures } from "./fonts"
import type { ElementAnimation } from "./motion"
import type { TextEffect } from "./text-effects"
import type { TextLayout } from "./text-fit"

/**
 * The document model (Stage 2). A design is a template plus a tree of
 * elements on top of it. The template still renders itself — its flex
 * layouts, wrapping text and auto-fit depend on flow, and a static tree of
 * absolute boxes could not reproduce them — so the tree holds the free-form
 * layer, and template slots join it by measurement (see slots in the Layers
 * panel work): every editable element on the rendered canvas is addressable
 * by its content path. Content fields are bindings: a text element either
 * carries its own words or points at a content path, so the Content panel,
 * bulk creation and export keep working on the same fields.
 *
 * Coordinates are layout pixels at BASE_WIDTH (1200): the same space the
 * template page is laid out in, so an element sits exactly where it is put
 * at any format.
 */

export type ElementKind = "text" | "image" | "shape" | "line" | "icon" | "emoji" | "qr" | "divider" | "group" | "frame" | "video" | "sticker"

/** The frame an image is masked to: the same shapes the template photo offers. */
export type ImageMask = "circle" | "rounded" | "square" | "arch" | "blob"

/** The mask choices, with the border radius each one draws. */
export const IMAGE_MASKS: { id: ImageMask | "none"; label: string; radius: string }[] = [
  { id: "none", label: "Original", radius: "0" },
  { id: "circle", label: "Circle", radius: "50%" },
  { id: "rounded", label: "Rounded", radius: "calc(36px * var(--r, 1))" },
  { id: "square", label: "Square", radius: "0" },
  { id: "arch", label: "Arch", radius: "999px 999px calc(28px * var(--r, 1)) calc(28px * var(--r, 1))" },
  { id: "blob", label: "Blob", radius: "58% 42% 46% 54% / 46% 52% 48% 54%" },
]

/** The border radius for a mask, or none. */
export const maskRadius = (mask?: ImageMask | "none") => IMAGE_MASKS.find((m) => m.id === mask)?.radius

export type BlendMode =
  | "normal"
  | "multiply"
  | "screen"
  | "overlay"
  | "darken"
  | "lighten"
  | "color-dodge"
  | "color-burn"
  | "soft-light"
  | "hard-light"
  | "difference"
  | "exclusion"
  | "hue"
  | "saturation"
  | "color"
  | "luminosity"

/** Every blend mode, with the name the picker shows. */
export const BLEND_MODES: { value: BlendMode; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "multiply", label: "Multiply" },
  { value: "screen", label: "Screen" },
  { value: "overlay", label: "Overlay" },
  { value: "darken", label: "Darken" },
  { value: "lighten", label: "Lighten" },
  { value: "color-dodge", label: "Colour dodge" },
  { value: "color-burn", label: "Colour burn" },
  { value: "soft-light", label: "Soft light" },
  { value: "hard-light", label: "Hard light" },
  { value: "difference", label: "Difference" },
  { value: "exclusion", label: "Exclusion" },
  { value: "hue", label: "Hue" },
  { value: "saturation", label: "Saturation" },
  { value: "color", label: "Colour" },
  { value: "luminosity", label: "Luminosity" },
]

/** A two-stop linear gradient fill. */
export type Gradient = { from: string; to: string; angle: number }

/** Gradient presets: the starting point for a shape or frame fill. */
export const GRADIENT_PRESETS: { name: string; from: string; to: string; angle: number }[] = [
  { name: "Sunset", from: "#ff7a59", to: "#ff3d81", angle: 135 },
  { name: "Ocean", from: "#2f7cf6", to: "#38e1c6", angle: 135 },
  { name: "Violet", from: "#7c5cff", to: "#e14eca", angle: 135 },
  { name: "Citrus", from: "#f5c518", to: "#ff7a18", angle: 135 },
  { name: "Forest", from: "#22c55e", to: "#0e7490", angle: 135 },
  { name: "Rose", from: "#fda4af", to: "#f43f5e", angle: 135 },
  { name: "Night", from: "#1e293b", to: "#0f172a", angle: 135 },
  { name: "Candy", from: "#f0abfc", to: "#818cf8", angle: 135 },
]

/** The CSS for a gradient, optionally faded for a glass fill. */
export const gradientCss = (g: Gradient, alpha = 1) =>
  alpha >= 1
    ? `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})`
    : `linear-gradient(${g.angle}deg, color-mix(in srgb, ${g.from} ${alpha * 100}%, transparent), color-mix(in srgb, ${g.to} ${alpha * 100}%, transparent))`

/** How an element behaves when the page changes size (Feature 10 fills this in). */
export type ElementConstraints = {
  left?: boolean
  right?: boolean
  top?: boolean
  bottom?: boolean
  hCenter?: boolean
  vCenter?: boolean
  /** Scale with the page instead of holding its size. */
  scale?: boolean
}

export type ElementStyle = {
  fill?: string
  stroke?: string
  strokeWidth?: number
  /** Corner radius in layout px. */
  radius?: number
  font?: string
  weight?: number
  /** Text size in layout px. */
  size?: number
  color?: string
  align?: "left" | "center" | "right"
  leading?: number
  tracking?: number
  /** How the text is cased: upper, lower, title, or none. */
  case?: "none" | "upper" | "lower" | "title"
  italic?: boolean
  underline?: boolean
  highlight?: string
  shadow?: boolean
  /** Gaussian blur in layout px. */
  blur?: number
  /** CSS blend mode against what is beneath. */
  blend?: BlendMode
  /** A two-stop gradient fill, for shapes and frames. Wins over fill. */
  gradient?: Gradient
  /** A ring around the element: colour and width in layout px. */
  outline?: { color: string; width: number }
  /** Frosted glass: a translucent fill with a blurred backdrop. Shapes and frames. */
  glass?: boolean
  /** Curved, outlined, extruded, gradient-filled or image-masked text. Text elements. */
  effect?: TextEffect
  /** Variable font axes the user picked, e.g. { opsz: 48 }. */
  variation?: Record<string, number>
  /** OpenType features the user picked. */
  otf?: OpenTypeFeatures
  /** Auto-fit, line breaks, hyphenation and lists. */
  layout?: TextLayout
  /** The shared text style this text follows, if any. Editing a governed property unlinks it. */
  textStyle?: TextStyleId
}

/** The element's shadow and outline as one box-shadow, or none. */
export const elementBoxShadow = (s: ElementStyle): string | undefined => {
  const parts: string[] = []
  if (s.shadow) parts.push("0 8px 30px rgb(0 0 0 / 0.25)")
  if (s.outline && s.outline.width > 0) parts.push(`0 0 0 ${s.outline.width}px ${s.outline.color}`)
  return parts.length ? parts.join(", ") : undefined
}

/**
 * The background a shape or frame paints: its gradient, or its fill,
 * faded for glass. The fallback is the colour used when neither is
 * set, for frames that always have a ground.
 */
export const elementFill = (s: ElementStyle, fallback?: string): string | undefined => {
  if (s.gradient) return gradientCss(s.gradient, s.glass ? 0.22 : 1)
  const base = s.fill ?? fallback
  if (!base) return undefined
  return s.glass ? `color-mix(in srgb, ${base} 22%, transparent)` : base
}

export type CanvasElement = {
  id: string
  name: string
  type: ElementKind
  /** True when the element came from the template's tree: switching templates swaps it out. */
  fromTemplate?: boolean
  /** Layout px, in the page's coordinate space. */
  x: number
  y: number
  w: number
  h: number
  /** Degrees, clockwise. */
  rotation?: number
  flipH?: boolean
  flipV?: boolean
  locked?: boolean
  hidden?: boolean
  opacity?: number
  style?: ElementStyle
  /** Literal text, for text and emoji elements. */
  text?: string
  /** Content path, e.g. "headline.lead": the text comes from the design's content. */
  binding?: string
  /** Image source (data URL) or "" for the generated placeholder. */
  src?: string
  /** True when this image was made by AI: exports label it, so it is never passed off as a photo. */
  aiGenerated?: boolean
  /** The prompt that made it, kept with the element. */
  aiPrompt?: string
  /** True when the image shows the design's photo (focal point, zoom, filters). */
  photo?: boolean
  /** This image's own crop: focal point in percent and zoom. Unset means the design photo's. */
  crop?: { x: number; y: number; zoom: number }
  /** This image's own adjustments, baked into adjustedSrc. Unset means the image as it is. */
  adjust?: AdjustParams
  /** A shadow and an outline that follow the subject's shape, baked into adjustedSrc. */
  cutoutFx?: CutoutFx
  /** The image with its adjustments baked in, a PNG data URL. */
  adjustedSrc?: string
  /** The frame this image is masked to. Unset is the image as it is. */
  mask?: ImageMask
  shape?: "rect" | "ellipse" | "triangle" | "star" | "diamond" | "arch" | "blob"
  /** Icon name from the design's icon set, for icon elements. */
  icon?: IconName
  line?: { kind: "line" | "arrow" | "arrow-both"; dashed?: boolean }
  /** Children of a group or frame, in coordinates relative to the parent. */
  children?: CanvasElement[]
  /** Frames clip their children. */
  clip?: boolean
  constraints?: ElementConstraints
  /** How the element enters its page when the design moves (Stage 7). */
  animation?: ElementAnimation
  /** Trim, sound and cover for a video element (Stage 7). The clip itself is `src`. */
  video?: VideoSettings
  /** The Lottie animation and its playback settings, for a sticker (Stage 7). */
  sticker?: StickerSettings
}

/** An animated sticker: its Lottie data and how it plays. */
export type StickerSettings = {
  name: string
  /** The Lottie JSON, kept with the design. */
  data: unknown
  speed?: number
  /** Unset loops. */
  loop?: boolean
  /** A still from the animation, for thumbnails and still exports. */
  cover?: string
}

/** A video element's playback settings. Times are seconds into the clip. */
export type VideoSettings = {
  trimStart: number
  /** Unset plays to the clip's end. */
  trimEnd?: number
  /** The clip's own length, probed when it was added. */
  duration: number
  muted?: boolean
  /** Unset loops. */
  loop?: boolean
  /** A still from the clip, for thumbnails and still exports. */
  cover?: string
}

export const DEFAULT_ELEMENT_NAMES: Record<ElementKind, string> = {
  text: "Text",
  image: "Image",
  shape: "Shape",
  line: "Line",
  icon: "Icon",
  emoji: "Emoji",
  qr: "QR code",
  divider: "Divider",
  group: "Group",
  frame: "Frame",
  video: "Video",
  sticker: "Sticker",
}

/** The element's own name, or its kind's default. */
export const elementName = (el: CanvasElement) => el.name || DEFAULT_ELEMENT_NAMES[el.type]

/** True for elements that hold other elements. */
export const isContainer = (el: CanvasElement) => el.type === "group" || el.type === "frame"

/** A new element of a kind, centred-ish on the page, with that kind's defaults. */
export function newElement(type: ElementKind, at?: { x: number; y: number }): CanvasElement {
  const base = { id: uid(), name: DEFAULT_ELEMENT_NAMES[type], type, x: at?.x ?? 480, y: at?.y ?? 200, w: 240, h: 80 }
  switch (type) {
    case "text":
      return { ...base, w: 480, h: 80, text: "Type here", style: { size: 48 } }
    case "image":
      return { ...base, w: 360, h: 270, photo: true }
    case "shape":
      return { ...base, w: 240, h: 160, style: { fill: "var(--accent)" } }
    case "line":
      return { ...base, w: 240, h: 4, line: { kind: "line" }, style: { stroke: "var(--ink)", strokeWidth: 3 } }
    case "icon":
      return { ...base, w: 64, h: 64, icon: "star", style: { color: "var(--accent)" } }
    case "emoji":
      return { ...base, w: 96, h: 96, text: "✦", style: { size: 72 } }
    case "qr":
      return { ...base, w: 160, h: 160 }
    case "divider":
      return { ...base, w: 240, h: 2, style: { stroke: "var(--line)", strokeWidth: 2 } }
    case "group":
      return { ...base, w: 480, h: 320, children: [] }
    case "frame":
      return { ...base, w: 480, h: 320, children: [], clip: true, style: { fill: "var(--paper)" } }
    case "video":
      return { ...base, w: 640, h: 360, video: { trimStart: 0, duration: 0, muted: true, loop: true } }
    case "sticker":
      return { ...base, w: 320, h: 320 }
  }
}

/** The words a text element shows: its binding, or its own text. */
export function resolveText(el: CanvasElement, design: Design): string {
  if (el.binding) {
    const v = getPath(design.content, el.binding)
    return v == null ? "" : String(v)
  }
  return el.text ?? ""
}

/** The photo an image element shows: the design's photo, or its own source. An element with its own crop uses that focal point and zoom instead of the design photo's. */
export function resolvePhoto(el: CanvasElement, design: Design): Photo & { src: string } {
  if (el.photo) return { ...design.content.photo, src: displayPhotoSrc(design.content.photo) }
  return { ...design.content.photo, adjust: el.adjust, adjustedSrc: el.adjustedSrc, src: el.adjustedSrc ?? el.src ?? "", ...(el.crop ?? {}) }
}

/** Finds an element anywhere in the tree, or null. */
export function findElement(elements: CanvasElement[], id: string): CanvasElement | null {
  for (const el of elements) {
    if (el.id === id) return el
    if (el.children) {
      const found = findElement(el.children, id)
      if (found) return found
    }
  }
  return null
}

/** Every element in the tree, top level first, parents before children. */
export function flattenElements(elements: CanvasElement[]): CanvasElement[] {
  const out: CanvasElement[] = []
  const walk = (list: CanvasElement[]) => {
    for (const el of list) {
      out.push(el)
      if (el.children) walk(el.children)
    }
  }
  walk(elements)
  return out
}

/** Returns a new tree with `fn` applied to the element with `id`. */
export function updateElement(elements: CanvasElement[], id: string, fn: (el: CanvasElement) => CanvasElement): CanvasElement[] {
  return elements.map((el) => {
    if (el.id === id) return fn(el)
    if (el.children) return { ...el, children: updateElement(el.children, id, fn) }
    return el
  })
}

/** Returns a new tree without the element with `id`. */
export function removeElement(elements: CanvasElement[], id: string): CanvasElement[] {
  return elements
    .filter((el) => el.id !== id)
    .map((el) => (el.children ? { ...el, children: removeElement(el.children, id) } : el))
}

const round1 = (v: number) => Math.round(v * 10) / 10

/**
 * Where one element sits after the page changes size, under its
 * constraints. A scaled element grows with the page on both axes.
 * Otherwise each axis pins on its own: both edges stretch the
 * element, one edge keeps its distance from that edge, a centre
 * stays centred, and no pin holds the top-left place. Children move
 * with their parent: their coordinates are relative to it.
 */
export function constrainElement(el: CanvasElement, oldW: number, oldH: number, newW: number, newH: number): CanvasElement {
  const c = el.constraints ?? {}
  if (c.scale) {
    return {
      ...el,
      x: round1((el.x * newW) / oldW),
      y: round1((el.y * newH) / oldH),
      w: round1((el.w * newW) / oldW),
      h: round1((el.h * newH) / oldH),
    }
  }
  const dw = newW - oldW
  const dh = newH - oldH
  const x = c.left && c.right ? el.x : c.hCenter ? round1((newW - el.w) / 2) : c.right ? el.x + dw : el.x
  const w = c.left && c.right ? el.w + dw : el.w
  const y = c.top && c.bottom ? el.y : c.vCenter ? round1((newH - el.h) / 2) : c.bottom ? el.y + dh : el.y
  const h = c.top && c.bottom ? el.h + dh : el.h
  if (x === el.x && y === el.y && w === el.w && h === el.h) return el
  return { ...el, x, y, w, h }
}

/** Every top-level element under its constraints, after a page resize. */
export function applyPageResize(elements: CanvasElement[], oldW: number, oldH: number, newW: number, newH: number): CanvasElement[] {
  if (oldW === newW && oldH === newH) return elements
  return elements.map((el) => constrainElement(el, oldW, oldH, newW, newH))
}

/**
 * Moves an element one step within its own sibling list. "up" is toward
 * the front of the page (later in the tree, higher in the Layers panel);
 * "down" is toward the back. A move at the end of the list is a no-op.
 */
export function moveElement(elements: CanvasElement[], id: string, dir: "up" | "down"): CanvasElement[] {
  const step = dir === "up" ? 1 : -1
  const move = (list: CanvasElement[]): CanvasElement[] => {
    const i = list.findIndex((el) => el.id === id)
    if (i >= 0) {
      const j = i + step
      if (j < 0 || j >= list.length) return list
      const next = [...list]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    }
    return list.map((el) => (el.children ? { ...el, children: move(el.children) } : el))
  }
  return move(elements)
}

/** Axis-aligned box of an element after its rotation, in layout px. */
export function rotatedBounds(el: CanvasElement): { x: number; y: number; w: number; h: number } {
  const rot = ((el.rotation ?? 0) * Math.PI) / 180
  if (!rot) return { x: el.x, y: el.y, w: el.w, h: el.h }
  const cx = el.x + el.w / 2
  const cy = el.y + el.h / 2
  const cos = Math.abs(Math.cos(rot))
  const sin = Math.abs(Math.sin(rot))
  const w = el.w * cos + el.h * sin
  const h = el.w * sin + el.h * cos
  // Whole pixels: cos(90°) is 6e-17, not 0, and the noise would leak into
  // every box that uses this.
  return { x: Math.round(cx - w / 2), y: Math.round(cy - h / 2), w: Math.round(w), h: Math.round(h) }
}

/**
 * Groups top-level elements into one group. The group takes the bounding
 * box of the selection and sits where the topmost picked element sat, so
 * the stacking order around it does not change; the children keep their
 * places relative to the group's corner. Returns null with fewer than two.
 */
export function groupElements(elements: CanvasElement[], ids: string[]): { elements: CanvasElement[]; groupId: string } | null {
  const picked = elements.filter((el) => ids.includes(el.id))
  if (picked.length < 2) return null
  const boxes = picked.map((el) => rotatedBounds(el))
  const x = Math.min(...boxes.map((b) => b.x))
  const y = Math.min(...boxes.map((b) => b.y))
  const x2 = Math.max(...boxes.map((b) => b.x + b.w))
  const y2 = Math.max(...boxes.map((b) => b.y + b.h))
  const group: CanvasElement = {
    id: uid(),
    name: "Group",
    type: "group",
    x: Math.round(x),
    y: Math.round(y),
    w: Math.round(x2 - x),
    h: Math.round(y2 - y),
    children: picked.map((el) => ({ ...el, x: Math.round(el.x - x), y: Math.round(el.y - y) })),
  }
  const rest = elements.filter((el) => !ids.includes(el.id))
  const at = Math.max(...picked.map((el) => elements.indexOf(el)))
  const next = [...rest]
  next.splice(Math.max(0, at - picked.length + 1), 0, group)
  return { elements: next, groupId: group.id }
}

/** A child back in the page's coordinates, out of its parent's frame. */
function toAbsolute(child: CanvasElement, parent: CanvasElement): CanvasElement {
  const rot = ((parent.rotation ?? 0) * Math.PI) / 180
  const pcx = parent.x + parent.w / 2
  const pcy = parent.y + parent.h / 2
  const ccx = parent.x + child.x + child.w / 2
  const ccy = parent.y + child.y + child.h / 2
  const dx = ccx - pcx
  const dy = ccy - pcy
  const rx = dx * Math.cos(rot) - dy * Math.sin(rot)
  const ry = dx * Math.sin(rot) + dy * Math.cos(rot)
  const rotation = (child.rotation ?? 0) + (parent.rotation ?? 0)
  return {
    ...child,
    x: Math.round(pcx + rx - child.w / 2),
    y: Math.round(pcy + ry - child.h / 2),
    rotation: rotation ? Math.round(rotation * 10) / 10 : undefined,
  }
}

/**
 * Replaces a group with its children, in the page's coordinates. A
 * group with no children, or an id that is not a group, returns null.
 * Flips are not carried across: no UI sets them on a group yet.
 */
export function ungroupElement(elements: CanvasElement[], id: string): CanvasElement[] | null {
  const ungroup = (list: CanvasElement[]): CanvasElement[] | null => {
    const i = list.findIndex((el) => el.id === id)
    if (i >= 0) {
      const g = list[i]
      if (!isContainer(g) || !g.children?.length) return null
      const kids = g.children.map((c) => toAbsolute(c, g))
      return [...list.slice(0, i), ...kids, ...list.slice(i + 1)]
    }
    for (let j = 0; j < list.length; j++) {
      const el = list[j]
      if (!el.children) continue
      const next = ungroup(el.children)
      if (next) return [...list.slice(0, j), { ...el, children: next }, ...list.slice(j + 1)]
    }
    return null
  }
  return ungroup(elements)
}

export type AlignEdge = "left" | "centerX" | "right" | "top" | "middleY" | "bottom"

/**
 * Aligns top-level elements to an edge of their shared box. Rotated
 * elements align by their visible box, keeping the offset between that
 * box and their own corner. Returns null with fewer than two.
 */
export function alignElements(elements: CanvasElement[], ids: string[], edge: AlignEdge): CanvasElement[] | null {
  const picked = elements.filter((el) => ids.includes(el.id))
  if (picked.length < 2) return null
  const boxes = new Map(picked.map((el) => [el.id, rotatedBounds(el)]))
  const x = Math.min(...picked.map((el) => boxes.get(el.id)!.x))
  const y = Math.min(...picked.map((el) => boxes.get(el.id)!.y))
  const x2 = Math.max(...picked.map((el) => boxes.get(el.id)!.x + boxes.get(el.id)!.w))
  const y2 = Math.max(...picked.map((el) => boxes.get(el.id)!.y + boxes.get(el.id)!.h))
  return elements.map((el) => {
    if (!ids.includes(el.id)) return el
    const b = boxes.get(el.id)!
    switch (edge) {
      case "left":
        return { ...el, x: Math.round(x + (el.x - b.x)) }
      case "right":
        return { ...el, x: Math.round(x2 - b.w + (el.x - b.x)) }
      case "centerX":
        return { ...el, x: Math.round(x + (x2 - x) / 2 - b.w / 2 + (el.x - b.x)) }
      case "top":
        return { ...el, y: Math.round(y + (el.y - b.y)) }
      case "bottom":
        return { ...el, y: Math.round(y2 - b.h + (el.y - b.y)) }
      case "middleY":
        return { ...el, y: Math.round(y + (y2 - y) / 2 - b.h / 2 + (el.y - b.y)) }
    }
  })
}

/**
 * Spaces top-level elements evenly along an axis, keeping the first and
 * last where they are. Returns null with fewer than three.
 */
export function distributeElements(elements: CanvasElement[], ids: string[], axis: "x" | "y"): CanvasElement[] | null {
  const picked = elements.filter((el) => ids.includes(el.id))
  if (picked.length < 3) return null
  const boxes = new Map(picked.map((el) => [el.id, rotatedBounds(el)]))
  const sorted = [...picked].sort((a, b) => (axis === "x" ? boxes.get(a.id)!.x - boxes.get(b.id)!.x : boxes.get(a.id)!.y - boxes.get(b.id)!.y))
  const first = boxes.get(sorted[0].id)!
  const last = boxes.get(sorted[sorted.length - 1].id)!
  const span = (axis === "x" ? last.x + last.w : last.y + last.h) - (axis === "x" ? first.x : first.y)
  const total = sorted.reduce((s, el) => s + (axis === "x" ? boxes.get(el.id)!.w : boxes.get(el.id)!.h), 0)
  const gap = (span - total) / (sorted.length - 1)
  let cursor = axis === "x" ? first.x : first.y
  const positions = new Map<string, number>()
  for (const el of sorted) {
    const b = boxes.get(el.id)!
    positions.set(el.id, cursor + (axis === "x" ? el.x - b.x : el.y - b.y))
    cursor += (axis === "x" ? b.w : b.h) + gap
  }
  return elements.map((el) => {
    const p = positions.get(el.id)
    if (p == null) return el
    return axis === "x" ? { ...el, x: Math.round(p) } : { ...el, y: Math.round(p) }
  })
}

/**
 * Moves elements by (dx, dy) in their own parent's space: top-level
 * elements and children of a group or frame alike. Rounds, so a nudge
 * never leaves a fractional box.
 */
export function nudgeElements(elements: CanvasElement[], ids: string[], dx: number, dy: number): CanvasElement[] {
  return elements.map((el) => {
    if (ids.includes(el.id)) return { ...el, x: Math.round(el.x + dx), y: Math.round(el.y + dy) }
    if (el.children) return { ...el, children: nudgeElements(el.children, ids, dx, dy) }
    return el
  })
}

/** A copy of an element with fresh ids all the way down. */
function cloneWithIds(el: CanvasElement): CanvasElement {
  return {
    ...el,
    id: uid(),
    children: el.children?.map(cloneWithIds),
  }
}

/**
 * Duplicates top-level elements: each copy sits 24px down-right of
 * its original and right after it in the tree, so it lands on top of
 * the original. Returns the new tree and the copies' ids, or null
 * when nothing was picked.
 */
export function duplicateElements(elements: CanvasElement[], ids: string[]): { elements: CanvasElement[]; newIds: string[] } | null {
  const picked = elements.filter((el) => ids.includes(el.id))
  if (picked.length === 0) return null
  const copies = picked.map((el) => {
    const copy = cloneWithIds(el)
    copy.name = `${elementName(el)} copy`
    copy.x = el.x + 24
    copy.y = el.y + 24
    return copy
  })
  const next: CanvasElement[] = []
  const newIds: string[] = []
  for (const el of elements) {
    next.push(el)
    const i = picked.indexOf(el)
    if (i >= 0) {
      next.push(copies[i])
      newIds.push(copies[i].id)
    }
  }
  return { elements: next, newIds }
}

/**
 * Toggles a flip on the picked elements, wherever they sit in the
 * tree. Returns null when nothing was picked.
 */
export function flipElements(elements: CanvasElement[], ids: string[], axis: "h" | "v"): CanvasElement[] | null {
  if (!flattenElements(elements).some((el) => ids.includes(el.id))) return null
  const flip = (list: CanvasElement[]): CanvasElement[] =>
    list.map((el) => {
      if (ids.includes(el.id)) return axis === "h" ? { ...el, flipH: el.flipH ? undefined : true } : { ...el, flipV: el.flipV ? undefined : true }
      if (el.children) return { ...el, children: flip(el.children) }
      return el
    })
  return flip(elements)
}

export type ReorderWhere = "front" | "forward" | "backward" | "back"

/**
 * Moves top-level elements in the stacking order. "front" and "back"
 * move the picked block to the end or the start, keeping its order;
 * "forward" and "backward" move it one step, without leapfrogging
 * over another picked element. Returns null when nothing was picked.
 */
export function reorderElements(elements: CanvasElement[], ids: string[], where: ReorderWhere): CanvasElement[] | null {
  const picked = elements.filter((el) => ids.includes(el.id))
  if (picked.length === 0) return null
  const rest = elements.filter((el) => !ids.includes(el.id))
  switch (where) {
    case "front":
      return [...rest, ...picked]
    case "back":
      return [...picked, ...rest]
    case "forward": {
      const next = [...elements]
      for (let i = next.length - 2; i >= 0; i--) {
        if (ids.includes(next[i].id) && !ids.includes(next[i + 1].id)) {
          ;[next[i], next[i + 1]] = [next[i + 1], next[i]]
        }
      }
      return next
    }
    case "backward": {
      const next = [...elements]
      for (let i = 1; i < next.length; i++) {
        if (ids.includes(next[i].id) && !ids.includes(next[i - 1].id)) {
          ;[next[i], next[i - 1]] = [next[i - 1], next[i]]
        }
      }
      return next
    }
  }
}

/**
 * Returns a new tree with every element scaled by (sx, sy) around its
 * own frame's origin. Resizing a group scales its children the same way,
 * so the group keeps its composition.
 */
export function scaleElements(elements: CanvasElement[], sx: number, sy: number): CanvasElement[] {
  return elements.map((el) => ({
    ...el,
    x: el.x * sx,
    y: el.y * sy,
    w: el.w * sx,
    h: el.h * sy,
    children: el.children ? scaleElements(el.children, sx, sy) : undefined,
  }))
}
