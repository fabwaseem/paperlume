import type { Design, ElementStyle, Style, TextStyleDef, TextStyleId } from "./design"
import type { CanvasElement, ElementStyle as FreeElementStyle } from "./elements"

/** The four text styles every design shares, in order. */
export const TEXT_STYLE_IDS: TextStyleId[] = ["h1", "h2", "body", "caption"]

export const TEXT_STYLE_NAMES: Record<TextStyleId, string> = { h1: "H1", h2: "H2", body: "Body", caption: "Caption" }

/**
 * The properties a text style governs. Setting one of these on a linked
 * text unlinks it, so a hand tweak is never silently overwritten later.
 */
export const TEXT_STYLE_KEYS = ["font", "size", "weight", "color", "tracking", "leading", "align", "case", "variation", "otf"] as const

/** The default size of a free text element, in layout px. A style's size multiplies this. */
export const FREE_TEXT_BASE_SIZE = 32

/** A design's text styles, falling back to defaults drawn from its fonts. */
export function textStyles(style: Style): Record<TextStyleId, TextStyleDef> {
  return style.textStyles ?? defaultTextStyles(style)
}

/** Defaults for a design that never had text styles: headings from the heading font, body from the body font. */
export function defaultTextStyles(style: Style): Record<TextStyleId, TextStyleDef> {
  return {
    h1: { id: "h1", name: "H1", font: style.headingFont, size: 2, weight: 800, color: style.ink, tracking: -0.02, leading: 1.05 },
    h2: { id: "h2", name: "H2", font: style.headingFont, size: 1.4, weight: 700, color: style.ink, tracking: -0.01, leading: 1.1 },
    body: { id: "body", name: "Body", font: style.bodyFont, size: 1, weight: 400, color: style.ink, tracking: 0, leading: 1.5 },
    caption: { id: "caption", name: "Caption", font: style.bodyFont, size: 0.75, weight: 400, tracking: 0, leading: 1.4 },
  }
}

/** Neutral values in an override: setting one of these removes the property instead. */
const NEUTRAL: Partial<Record<string, unknown>> = { size: 1, tracking: 0 }

function applyKey(o: Record<string, unknown>, key: string, value: unknown) {
  if (value === undefined || value === null || NEUTRAL[key] === value) delete o[key]
  else o[key] = value
}

function applyToTemplate(o: ElementStyle, def: TextStyleDef) {
  applyKey(o, "font", def.font)
  applyKey(o, "size", def.size)
  applyKey(o, "weight", def.weight)
  applyKey(o, "color", def.color)
  applyKey(o, "tracking", def.tracking)
  applyKey(o, "leading", def.leading)
  applyKey(o, "align", def.align)
  applyKey(o, "case", def.case)
  applyKey(o, "variation", def.variation)
  applyKey(o, "otf", def.otf)
}

function applyToFree(o: FreeElementStyle, def: TextStyleDef) {
  applyKey(o, "font", def.font)
  // A free text size is absolute px: the style's multiplier times the 32px base. A multiplier of 1 is the default, so it clears.
  applyKey(o, "size", def.size == null || def.size === 1 ? undefined : Math.round(def.size * FREE_TEXT_BASE_SIZE))
  applyKey(o, "weight", def.weight)
  applyKey(o, "color", def.color)
  applyKey(o, "tracking", def.tracking)
  applyKey(o, "leading", def.leading)
  applyKey(o, "align", def.align)
  applyKey(o, "case", def.case)
  applyKey(o, "variation", def.variation)
  applyKey(o, "otf", def.otf)
}

/**
 * The style values to write onto a template text when it is linked to a
 * style, plus the link itself. Every governed key is set, even to
 * undefined, so the link clears a value the style does not set instead of
 * leaving the text's old one in place.
 */
export function templateLinkProps(def: TextStyleDef): Partial<ElementStyle> {
  return {
    textStyle: def.id,
    font: def.font,
    size: def.size,
    weight: def.weight,
    color: def.color,
    tracking: def.tracking,
    leading: def.leading,
    align: def.align,
    case: def.case,
    variation: def.variation,
    otf: def.otf,
  }
}

/** The style values to write onto a free text element when it is linked to a style, plus the link itself. */
export function freeLinkProps(def: TextStyleDef): Partial<FreeElementStyle> {
  return {
    textStyle: def.id,
    font: def.font,
    size: def.size == null || def.size === 1 ? undefined : Math.round(def.size * FREE_TEXT_BASE_SIZE),
    weight: def.weight,
    color: def.color,
    tracking: def.tracking,
    leading: def.leading,
    align: def.align,
    case: def.case,
    variation: def.variation,
    otf: def.otf,
  }
}

/**
 * Edits a text style and pushes the change to every linked text in the
 * design, template text and free elements alike. Mutates the design, for a
 * store update recipe. A style that was never edited is materialised from
 * the design's fonts first.
 */
export function updateTextStyle(design: Design, id: TextStyleId, patch: Partial<TextStyleDef>) {
  const styles = (design.style.textStyles ??= defaultTextStyles(design.style))
  const def = { ...styles[id], ...patch, id, name: styles[id].name }
  styles[id] = def
  for (const o of Object.values(design.overrides ?? {})) {
    if (o.textStyle === id) applyToTemplate(o, def)
  }
  const walk = (els: CanvasElement[]) => {
    for (const el of els) {
      if (el.type === "text" && el.style?.textStyle === id) applyToFree(el.style, def)
      if (el.children) walk(el.children)
    }
  }
  walk(design.elements)
}
