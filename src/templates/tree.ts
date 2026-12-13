import { uid } from "@/lib/design"
import type { CanvasElement, ElementStyle } from "@/lib/elements"

/**
 * Helpers for writing templates as element trees (Template system v2).
 * Every helper takes the element's place in layout px at BASE_WIDTH and
 * the kind's default format, and returns a CanvasElement. Ids are
 * template-scoped ("<template-id>-<part>") so they stay stable across
 * renders; the editor gives them fresh ids when it materialises the tree
 * into a design.
 */

type Box = { x: number; y: number; w: number; h: number }

const base = (id: string, name: string, type: CanvasElement["type"], box: Box, extra: Partial<CanvasElement> = {}): CanvasElement => ({
  id,
  name,
  type,
  ...box,
  fromTemplate: true,
  ...extra,
})

/** Bound text: the words come from a content path, e.g. "headline.lead". */
export const boundText = (id: string, box: Box, binding: string, style: ElementStyle = {}): CanvasElement =>
  base(id, binding, "text", box, { binding, style })

/** Literal text: words that belong to the template itself. */
export const text = (id: string, box: Box, value: string, style: ElementStyle = {}): CanvasElement =>
  base(id, value.slice(0, 24) || "Text", "text", box, { text: value, style })

export const shape = (
  id: string,
  box: Box,
  shape: NonNullable<CanvasElement["shape"]>,
  style: ElementStyle = {},
): CanvasElement => base(id, shape, "shape", box, { shape, style })

export const photo = (id: string, box: Box, mask?: CanvasElement["mask"]): CanvasElement =>
  base(id, "Photo", "image", box, { photo: true, mask })

export const icon = (id: string, box: Box, icon: NonNullable<CanvasElement["icon"]>, color = "var(--accent)"): CanvasElement =>
  base(id, icon, "icon", box, { icon, style: { color } })

export const qr = (id: string, box: Box): CanvasElement => base(id, "QR code", "qr", box)

export const divider = (id: string, x: number, y: number, w: number, color = "var(--line)"): CanvasElement =>
  base(id, "Divider", "divider", { x, y, w, h: 2 }, { style: { stroke: color, strokeWidth: 2 } })

/** Pins an element when the page changes size: edges it keeps its distance from, or a centre it stays on. */
export const pin = (el: CanvasElement, constraints: NonNullable<CanvasElement["constraints"]>): CanvasElement => ({
  ...el,
  constraints,
})

/** A fresh copy of a template tree, with new ids, ready to live in a design. */
export function cloneTree(tree: CanvasElement[]): CanvasElement[] {
  const clone = (el: CanvasElement): CanvasElement => ({
    ...structuredClone(el),
    id: uid(),
    children: el.children?.map(clone),
  })
  return tree.map(clone)
}
