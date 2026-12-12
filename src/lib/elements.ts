import { uid, type Design, type IconName, type Photo } from "./design"
import { getPath } from "./editor"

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

export type ElementKind = "text" | "image" | "shape" | "line" | "icon" | "emoji" | "qr" | "divider" | "group" | "frame"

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
  italic?: boolean
  underline?: boolean
  highlight?: string
  shadow?: boolean
  /** Gaussian blur in layout px. */
  blur?: number
  /** CSS blend mode against what is beneath. */
  blend?: BlendMode
}

export type CanvasElement = {
  id: string
  name: string
  type: ElementKind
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
  /** True when the image shows the design's photo (focal point, zoom, filters). */
  photo?: boolean
  shape?: "rect" | "ellipse" | "triangle" | "star" | "diamond" | "arch" | "blob"
  /** Icon name from the design's icon set, for icon elements. */
  icon?: IconName
  line?: { kind: "line" | "arrow" | "arrow-both"; dashed?: boolean }
  /** Children of a group or frame, in coordinates relative to the parent. */
  children?: CanvasElement[]
  /** Frames clip their children. */
  clip?: boolean
  constraints?: ElementConstraints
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

/** The photo an image element shows: the design's photo, or its own source. */
export function resolvePhoto(el: CanvasElement, design: Design): Photo & { src: string } {
  if (el.photo) return design.content.photo
  return { ...design.content.photo, src: el.src ?? "" }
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
