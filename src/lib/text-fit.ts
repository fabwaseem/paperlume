import type { CSSProperties } from "react"

/**
 * How text sits in its box: auto-fit scales the type, wrap picks how
 * lines break, hyphens break words, list turns lines into items.
 */
export type TextLayout = {
  /** Scale the font so the text fills its box without overflowing: shrink only, grow only, or either. Free text only, since template text has no fixed box. */
  fit?: "shrink" | "grow" | "both"
  /** How lines break: balanced makes lines even, pretty avoids orphans. */
  wrap?: "balance" | "pretty"
  /** Hyphenation: auto breaks words at syllables, manual only at soft hyphens, none never. */
  hyphens?: "auto" | "manual" | "none"
  /** One item per line: bullets or numbers. */
  list?: "bullet" | "number"
}

/** The lines of a list, one per non-empty line. */
export function listLines(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
}

export function hasTextLayout(l?: TextLayout): boolean {
  return !!(l && (l.fit || l.wrap || l.hyphens || l.list))
}

/** The CSS a layout adds to a text element. Auto-fit is measured, not CSS, so it is not here. */
export function layoutCss(l?: TextLayout): CSSProperties {
  const css: CSSProperties = {}
  if (l?.wrap) css.textWrap = l.wrap
  if (l?.hyphens) css.hyphens = l.hyphens
  return css
}

export type FitMeasure = {
  fontFamily: string
  fontSize: number
  fontWeight?: number
  letterSpacing?: string
  lineHeight?: number | string
  fontStyle?: string
  textTransform?: string
}

let measurer: HTMLDivElement | null = null

function getMeasurer(): HTMLDivElement {
  if (!measurer) {
    measurer = document.createElement("div")
    measurer.style.cssText = "position:absolute;left:-99999px;top:0;visibility:hidden;white-space:pre-line;overflow:hidden;"
    document.body.appendChild(measurer)
  }
  return measurer
}

/**
 * The font scale that makes the text fill its box without overflowing,
 * measured in a hidden div with the same width and text styles. 1 when
 * the text already fits at its size. Shrink only goes down, grow only
 * up. A binary search over 8 steps lands within a percent of the
 * largest size that fits.
 */
export function fitScale(text: string, width: number, height: number, font: FitMeasure, mode: "shrink" | "grow" | "both"): number {
  if (typeof document === "undefined" || !text || width <= 0 || height <= 0) return 1
  const el = getMeasurer()
  el.style.width = `${width}px`
  el.style.fontFamily = font.fontFamily
  el.style.fontWeight = font.fontWeight != null ? String(font.fontWeight) : ""
  el.style.letterSpacing = font.letterSpacing ?? ""
  el.style.lineHeight = font.lineHeight != null ? String(font.lineHeight) : ""
  el.style.fontStyle = font.fontStyle ?? ""
  el.style.textTransform = font.textTransform ?? ""
  el.textContent = text
  const fits = () => el.scrollHeight <= height + 0.5 && el.scrollWidth <= width + 0.5
  const [lo, hi] = mode === "shrink" ? [0.5, 1] : mode === "grow" ? [1, 1.5] : [0.5, 1.5]
  el.style.fontSize = `${font.fontSize * hi}px`
  if (fits()) return hi
  let ok = lo
  let a = lo
  let b = hi
  for (let i = 0; i < 8; i++) {
    const mid = (a + b) / 2
    el.style.fontSize = `${font.fontSize * mid}px`
    if (fits()) {
      ok = mid
      a = mid
    } else {
      b = mid
    }
  }
  return ok
}
