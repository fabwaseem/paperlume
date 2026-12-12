import type { CSSProperties } from "react"

/** A two-stop gradient fill for letters. Same shape as the shape gradient in elements.ts. */
export type TextGradient = { from: string; to: string; angle: number }

/**
 * The effects a piece of text can carry. They live on the text's own
 * style, so they undo like any other edit and travel with the design.
 * Curve is for free text elements only: template text flows in the
 * template's layout and cannot follow a path.
 */
export type TextEffect = {
  /** Arc radius in layout px. Positive arches the text up, negative smiles it down. Unset is straight. */
  curve?: number
  /** A stroke around each letter. */
  stroke?: { color: string; width: number }
  /** A 3D extrude: the text is stacked in this colour behind itself. */
  extrude?: { color: string; depth: number }
  /** A gradient fill for the letters. Wins over the text colour. */
  gradient?: TextGradient
  /** An image the letters are filled with (a data URL). Wins over the gradient. */
  mask?: string
}

/** True when the effect does anything at all. */
export function hasTextEffect(e?: TextEffect): boolean {
  return !!e && (e.curve != null || !!e.stroke || !!e.extrude || !!e.gradient || !!e.mask)
}

/** Removes empty parts; undefined when nothing is left. */
export function pruneEffect(e: TextEffect | undefined): TextEffect | undefined {
  if (!e) return undefined
  const next: TextEffect = {}
  if (e.curve) next.curve = e.curve
  if (e.stroke && e.stroke.width > 0) next.stroke = e.stroke
  if (e.extrude && e.extrude.depth > 0) next.extrude = e.extrude
  if (e.gradient) next.gradient = e.gradient
  if (e.mask) next.mask = e.mask
  return Object.keys(next).length ? next : undefined
}

/** The extrude as one text-shadow: a stack of offsets in the extrude colour. */
export function extrudeShadow(color: string, depth: number): string {
  const d = Math.max(1, Math.round(depth))
  const parts: string[] = []
  for (let i = 1; i <= d; i++) parts.push(`${i}px ${i}px 0 ${color}`)
  return parts.join(", ")
}

/**
 * The CSS that fills and strokes the letters. A gradient or image fill
 * clips the background to the text and makes the letters transparent so
 * it shows through; a stroke sits behind the fill so it does not eat
 * the letterforms.
 */
export function textFillCss(e: TextEffect | undefined, fallbackColor?: string): CSSProperties {
  if (!e) return {}
  const css: CSSProperties = {}
  if (e.gradient || e.mask) {
    css.color = "transparent"
    css.backgroundImage = e.mask ? `url("${e.mask}")` : `linear-gradient(${e.gradient!.angle}deg, ${e.gradient!.from}, ${e.gradient!.to})`
    css.backgroundSize = e.mask ? "cover" : undefined
    css.backgroundPosition = "center"
    css.backgroundClip = "text"
    css.WebkitBackgroundClip = "text"
  } else if (fallbackColor) {
    css.color = fallbackColor
  }
  if (e.stroke) {
    css.WebkitTextStroke = `${e.stroke.width}px ${e.stroke.color}`
    css.paintOrder = "stroke fill"
  }
  if (e.extrude) {
    css.textShadow = extrudeShadow(e.extrude.color, e.extrude.depth)
  }
  return css
}

/** How far an arc of `radius` lifts a line `width` wide: the sagitta, capped so the text stays in its box. */
export function curveLift(width: number, radius: number, maxLift: number): number {
  if (!radius) return 0
  return Math.min(maxLift, (width * width) / (8 * Math.abs(radius)))
}

/**
 * The SVG path a curved line of text follows: a quadratic arc across the
 * box, centred vertically. Positive radius arches up, negative smiles
 * down. The control point sits twice the sagitta out, since a quadratic
 * curve only reaches halfway to it.
 */
export function curvePath(width: number, height: number, radius: number, size: number): string {
  const lift = curveLift(width, radius, Math.max(0, height - size))
  const y = Math.round((height / 2 + size * 0.35) * 10) / 10
  const cy = Math.round((y - Math.sign(radius) * 2 * lift) * 10) / 10
  return `M 0 ${y} Q ${width / 2} ${cy} ${width} ${y}`
}

/** The SVG gradient vector for a CSS gradient angle: 0deg points up, 90deg points right. */
export function gradientVector(angle: number): { x1: number; y1: number; x2: number; y2: number } {
  const rad = (angle * Math.PI) / 180
  return {
    x1: Math.round((0.5 - 0.5 * Math.sin(rad)) * 1000) / 1000,
    y1: Math.round((0.5 + 0.5 * Math.cos(rad)) * 1000) / 1000,
    x2: Math.round((0.5 + 0.5 * Math.sin(rad)) * 1000) / 1000,
    y2: Math.round((0.5 - 0.5 * Math.cos(rad)) * 1000) / 1000,
  }
}
