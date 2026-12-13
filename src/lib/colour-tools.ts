/**
 * Colour tools: harmonies, WCAG contrast checks and fixes, and palette
 * imports (Coolors links, CSS, plain hex lists, Adobe .ase files).
 * Pure functions, no DOM, so they can be used from the panel or a test.
 */

export type RGB = [number, number, number]

export function hexToRgb(hex: string): RGB | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  const h = m[1]
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h
  const n = parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function rgbToHex([r, g, b]: RGB): string {
  const c = (x: number) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")
  return `#${c(r)}${c(g)}${c(b)}`
}

export function rgbToHsl([r, g, b]: RGB): { h: number; s: number; l: number } {
  const [R, G, B] = [r / 255, g / 255, b / 255]
  const max = Math.max(R, G, B)
  const min = Math.min(R, G, B)
  const l = (max + min) / 2
  const d = max - min
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  let h = 0
  if (d) {
    if (max === R) h = ((G - B) / d) % 6
    else if (max === G) h = (B - R) / d + 2
    else h = (R - G) / d + 4
  }
  return { h: (h * 60 + 360) % 360, s, l }
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))
  }
  return [f(0), f(8), f(4)]
}

export type HarmonyKind = "complementary" | "triadic" | "analogous" | "split" | "mono"

export const HARMONY_LABELS: Record<HarmonyKind, string> = {
  complementary: "Complementary",
  triadic: "Triadic",
  analogous: "Analogous",
  split: "Split",
  mono: "Mono",
}

/** The harmony set for a colour, base colour first, each hex lowercased. */
export function harmony(hex: string, kind: HarmonyKind): string[] {
  const rgb = hexToRgb(hex)
  if (!rgb) return []
  const { h, s, l } = rgbToHsl(rgb)
  const shift = (dh: number) => rgbToHex(hslToRgb((h + dh + 360) % 360, s, l))
  const base = rgbToHex(rgb)
  const out: string[] =
    kind === "complementary"
      ? [base, shift(180)]
      : kind === "triadic"
        ? [base, shift(120), shift(240)]
        : kind === "analogous"
          ? [base, shift(30), shift(-30)]
          : kind === "split"
            ? [base, shift(150), shift(210)]
            : [base, rgbToHex(hslToRgb(h, s, Math.max(0.06, l - 0.18))), rgbToHex(hslToRgb(h, s, Math.min(0.94, l + 0.18)))]
  return [...new Set(out)]
}

function luminance([r, g, b]: RGB): number {
  const f = (x: number) => {
    const v = x / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

/** WCAG contrast ratio between two colours, 1 to 21. Returns 1 for bad input. */
export function contrastRatio(fg: string, bg: string): number {
  const a = hexToRgb(fg)
  const b = hexToRgb(bg)
  if (!a || !b) return 1
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

export type ContrastVerdict = "AAA" | "AA" | "AA large" | "Fail"

export function contrastVerdict(ratio: number): ContrastVerdict {
  if (ratio >= 7) return "AAA"
  if (ratio >= 4.5) return "AA"
  if (ratio >= 3) return "AA large"
  return "Fail"
}

/**
 * Nudges a foreground colour away from its background until it passes AA
 * (4.5:1), by stepping its lightness towards black or white, whichever is
 * further from the background. Returns the input unchanged when it already
 * passes.
 */
export function fixContrast(fg: string, bg: string): string {
  const rgb = hexToRgb(fg)
  const bgRgb = hexToRgb(bg)
  if (!rgb || !bgRgb || contrastRatio(fg, bg) >= 4.5) return fg
  const { h, s, l } = rgbToHsl(rgb)
  const bgL = rgbToHsl(bgRgb).l
  const dir = l >= bgL ? 1 : -1
  for (let i = 1; i <= 100; i++) {
    const next = rgbToHex(hslToRgb(h, s, Math.max(0, Math.min(1, l + dir * (i / 100)))))
    if (contrastRatio(next, bg) >= 4.5) return next
  }
  return rgbToHex(hslToRgb(h, s, dir === 1 ? 1 : 0))
}

/**
 * Pulls hex colours out of pasted text: a Coolors palette link
 * (coolors.co/palette/hex-hex-hex), a block of CSS, or a plain list of hex
 * codes. Returns lowercased, deduplicated hexes in the order found.
 */
export function parsePaletteText(text: string): string[] {
  const coolors = /coolors\.co\/palette\/([0-9a-f]{6}(?:-[0-9a-f]{6})+)/i.exec(text)
  if (coolors) return coolors[1].split("-").map((h) => `#${h.toLowerCase()}`)
  const found = text.match(/#(?:[0-9a-f]{3}|[0-9a-f]{6})\b/gi) ?? []
  return [...new Set(found.map((h) => (h.length === 4 ? `#${h.slice(1).split("").map((c) => c + c).join("")}` : h).toLowerCase()))]
}

/**
 * Reads an Adobe Swatch Exchange (.ase) file. RGB and gray swatches come
 * back as hex; CMYK swatches are converted approximately; LAB swatches are
 * skipped (a faithful conversion needs a colour profile). Returns the
 * colours in file order, deduplicated.
 */
export function parseAse(buf: ArrayBuffer): string[] {
  const view = new DataView(buf)
  if (buf.byteLength < 12 || view.getUint32(0) !== 0x41534546) return []
  const blocks = view.getUint32(8)
  const out: string[] = []
  let o = 12
  for (let i = 0; i < blocks && o + 6 <= buf.byteLength; i++) {
    const type = view.getUint16(o)
    const len = view.getUint32(o + 2)
    o += 6
    const end = Math.min(buf.byteLength, o + len)
    if (type === 0x0001 && o + 2 <= end) {
      const nameLen = view.getUint16(o)
      o += 2 + nameLen * 2
      if (o + 4 > end) break
      const model = String.fromCharCode(view.getUint8(o), view.getUint8(o + 1), view.getUint8(o + 2), view.getUint8(o + 3))
      o += 4
      if (model === "RGB " && o + 12 <= end) {
        out.push(rgbToHex([view.getFloat32(o) * 255, view.getFloat32(o + 4) * 255, view.getFloat32(o + 8) * 255]))
      } else if (model === "CMYK" && o + 16 <= end) {
        const [c, m, y, k] = [0, 1, 2, 3].map((j) => view.getFloat32(o + j * 4))
        out.push(rgbToHex([(1 - c) * (1 - k) * 255, (1 - m) * (1 - k) * 255, (1 - y) * (1 - k) * 255]))
      } else if (model === "Gray" && o + 4 <= end) {
        const g = view.getFloat32(o) * 255
        out.push(rgbToHex([g, g, g]))
      }
    }
    o = end
  }
  return [...new Set(out)]
}
