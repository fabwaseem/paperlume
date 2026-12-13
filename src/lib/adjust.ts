/**
 * Photo adjustments: curves, levels, HSL, white balance, vignette,
 * sharpen and blur, LUTs and duotone. The parameters are stored on the
 * photo and the result is baked to a PNG data URL (see bakeAdjustments),
 * so the original is never lost and the render path stays a plain img.
 * Everything here is pure and synchronous except the bake, which loads
 * the image and draws it through a canvas.
 */

export type CurvePoints = [number, number][]

export type AdjustParams = {
  /** Tone curve points per channel, [in, out] in 0..255. */
  curve?: { rgb?: CurvePoints; r?: CurvePoints; g?: CurvePoints; b?: CurvePoints }
  /** Levels: black point and white point in 0..255, and gamma. */
  levels?: { black?: number; white?: number; gamma?: number }
  /** Hue rotate in degrees, saturation and lightness as -1..1. */
  hsl?: { hue?: number; saturation?: number; lightness?: number }
  /** Per-hue saturation, -1..1, for the colour families. */
  hueSat?: Partial<Record<"red" | "orange" | "yellow" | "green" | "cyan" | "blue" | "magenta", number>>
  /** White balance: temperature -1 (cool) to 1 (warm), tint -1 (green) to 1 (magenta). */
  whiteBalance?: { temp?: number; tint?: number }
  /** Vignette strength 0..1 and how far it reaches, 0..1. */
  vignette?: { strength?: number; size?: number }
  /** Sharpen 0..1. */
  sharpen?: number
  /** Blur radius in px. */
  blur?: number
  /** A 3D LUT from a .cube file: size and RGB data, JSON-safe. */
  lut?: { size: number; data: number[] }
  /** Duotone: shadow colour and highlight colour, as hex. */
  duotone?: { shadow: string; highlight: string }
}

/** True when any adjustment is set. */
export function hasAdjust(a?: AdjustParams): boolean {
  return !!a && Object.keys(a).length > 0
}

/** The neutral value of each nested adjustment field. */
const NEUTRAL: Record<string, Record<string, number>> = {
  levels: { black: 0, white: 255, gamma: 1 },
  hsl: { hue: 0, saturation: 0, lightness: 0 },
  whiteBalance: { temp: 0, tint: 0 },
  vignette: { strength: 0, size: 0.5 },
}

/**
 * Drops neutral values and empty sections, so a slider left at its
 * default does not count as an adjustment and never triggers a bake.
 * A vignette with no strength is dropped whole, and a straight-line
 * curve is dropped too.
 */
export function normalizeAdjust(p: AdjustParams | undefined): AdjustParams | undefined {
  if (!p) return undefined
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(p) as [keyof AdjustParams, unknown][]) {
    if (value === undefined) continue
    if (typeof value === "number") {
      if (value !== 0) out[key] = value
      continue
    }
    if (typeof value === "object" && value !== null) {
      const nested: Record<string, unknown> = { ...(value as Record<string, unknown>) }
      const neutrals = NEUTRAL[key as string]
      if (neutrals) {
        for (const [k, nv] of Object.entries(neutrals)) {
          if (nested[k] === nv) delete nested[k]
        }
      } else if (key === "hueSat") {
        for (const k of Object.keys(nested)) {
          if (nested[k] === 0) delete nested[k]
        }
      }
      if (key === "curve") {
        for (const k of Object.keys(nested)) {
          const pts = nested[k] as CurvePoints
          if (Array.isArray(pts) && pts.length === 2 && pts[0][0] === 0 && pts[0][1] === 0 && pts[1][0] === 255 && pts[1][1] === 255) delete nested[k]
        }
      }
      if (key === "vignette" && nested.strength == null) continue
      if (Object.keys(nested).length) out[key] = nested
    }
  }
  return Object.keys(out).length ? (out as AdjustParams) : undefined
}

/** Named looks, each a set of adjustment parameters. Applying one replaces the current adjustments. */
export const ADJUST_PRESETS: { name: string; params: AdjustParams }[] = [
  { name: "Warm", params: { whiteBalance: { temp: 0.3 }, hsl: { saturation: 0.12 } } },
  { name: "Cool", params: { whiteBalance: { temp: -0.3 }, hsl: { saturation: 0.08 } } },
  { name: "Golden", params: { whiteBalance: { temp: 0.45, tint: 0.1 }, hueSat: { yellow: 0.3, orange: 0.25 } } },
  { name: "Teal", params: { hsl: { hue: 12 }, hueSat: { cyan: 0.25, blue: 0.2 } } },
  { name: "Faded", params: { levels: { black: 22, white: 235 }, hsl: { saturation: -0.25 }, vignette: { strength: 0.15, size: 0.6 } } },
  { name: "Punchy", params: { hsl: { saturation: 0.3 }, levels: { gamma: 0.92 } } },
  { name: "Noir", params: { hsl: { saturation: -1 }, levels: { black: 12, white: 245, gamma: 0.9 }, vignette: { strength: 0.3, size: 0.5 } } },
  { name: "Duotone", params: { duotone: { shadow: "#1d3557", highlight: "#f1faee" } } },
]

/** A curve through its points, as a 256-entry lookup table, linear between points. */
export function curveLut(points?: CurvePoints): Uint8Array {
  const lut = new Uint8Array(256)
  if (!points || points.length === 0) {
    for (let i = 0; i < 256; i++) lut[i] = i
    return lut
  }
  const pts = [...points].sort((a, b) => a[0] - b[0])
  if (pts[0][0] > 0) pts.unshift([0, pts[0][1]])
  if (pts[pts.length - 1][0] < 255) pts.push([255, pts[pts.length - 1][1]])
  for (let i = 0; i < 256; i++) {
    let j = 0
    while (j < pts.length - 2 && pts[j + 1][0] < i) j++
    const [x0, y0] = pts[j]
    const [x1, y1] = pts[j + 1]
    const t = x1 === x0 ? 0 : (i - x0) / (x1 - x0)
    lut[i] = Math.round(Math.min(255, Math.max(0, y0 + (y1 - y0) * t)))
  }
  return lut
}

/** A hex colour to [r, g, b] in 0..255. */
export function hexRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "")
  const v = h.length === 3 ? h.split("").map((c) => c + c).join("") : h
  const n = parseInt(v, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function clamp255(v: number) {
  return Math.min(255, Math.max(0, v))
}

/** RGB 0..255 to HSL, h in degrees, s and l in 0..1. */
export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60
  else if (max === gn) h = ((bn - rn) / d + 2) * 60
  else h = ((rn - gn) / d + 4) * 60
  return [h, s, l]
}

/** HSL back to RGB 0..255. */
export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = ((h % 360) + 360) % 360 / 360
  const sn = Math.min(1, Math.max(0, s))
  const ln = Math.min(1, Math.max(0, l))
  if (sn === 0) {
    const v = Math.round(ln * 255)
    return [v, v, v]
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn
  const p = 2 * ln - q
  const f = (t: number) => {
    const tt = ((t % 1) + 1) % 1
    if (tt < 1 / 6) return p + (q - p) * 6 * tt
    if (tt < 1 / 2) return q
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6
    return p
  }
  return [Math.round(f(hn + 1 / 3) * 255), Math.round(f(hn) * 255), Math.round(f(hn - 1 / 3) * 255)]
}

type HueName = "red" | "orange" | "yellow" | "green" | "cyan" | "blue" | "magenta"

/** The colour family a hue belongs to, for the per-hue saturation. */
function hueFamily(h: number): HueName {
  const n = ((h % 360) + 360) % 360
  if (n < 15 || n >= 345) return "red"
  if (n < 45) return "orange"
  if (n < 75) return "yellow"
  if (n < 165) return "green"
  if (n < 195) return "cyan"
  if (n < 255) return "blue"
  return "magenta"
}

/** Parses an Adobe .cube LUT. Rejects sizes above 32, which are too big to store with a design. */
export function parseCube(text: string): { size: number; data: number[] } {
  let size = 0
  const data: number[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith("#")) continue
    if (line.startsWith("LUT_3D_SIZE")) {
      size = parseInt(line.split(/\s+/)[1], 10)
      continue
    }
    if (/^[A-Z_]/.test(line)) continue
    const parts = line.split(/\s+/).map(Number)
    if (parts.length >= 3 && parts.every((v) => Number.isFinite(v))) data.push(parts[0], parts[1], parts[2])
  }
  if (!size || size < 2 || size > 32) throw new Error("That LUT is not a 3D cube between 2 and 32")
  if (data.length < size * size * size * 3) throw new Error("That LUT file looks incomplete")
  return { size, data: data.slice(0, size * size * size * 3) }
}

/** A 3D LUT lookup, trilinear, data in R-fastest order. */
function lutLookup(lut: { size: number; data: number[] }, r: number, g: number, b: number): [number, number, number] {
  const { size, data } = lut
  const fx = (r / 255) * (size - 1)
  const fy = (g / 255) * (size - 1)
  const fz = (b / 255) * (size - 1)
  const x0 = Math.min(size - 2, Math.floor(fx))
  const y0 = Math.min(size - 2, Math.floor(fy))
  const z0 = Math.min(size - 2, Math.floor(fz))
  const tx = fx - x0
  const ty = fy - y0
  const tz = fz - z0
  const at = (x: number, y: number, z: number, c: number) => data[((z * size + y) * size + x) * 3 + c]
  const out: [number, number, number] = [0, 0, 0]
  for (let c = 0; c < 3; c++) {
    const v =
      at(x0, y0, z0, c) * (1 - tx) * (1 - ty) * (1 - tz) +
      at(x0 + 1, y0, z0, c) * tx * (1 - ty) * (1 - tz) +
      at(x0, y0 + 1, z0, c) * (1 - tx) * ty * (1 - tz) +
      at(x0, y0, z0 + 1, c) * (1 - tx) * (1 - ty) * tz +
      at(x0 + 1, y0 + 1, z0, c) * tx * ty * (1 - tz) +
      at(x0 + 1, y0, z0 + 1, c) * tx * (1 - ty) * tz +
      at(x0, y0 + 1, z0 + 1, c) * (1 - tx) * ty * tz +
      at(x0 + 1, y0 + 1, z0 + 1, c) * tx * ty * tz
    out[c] = clamp255(v * 255)
  }
  return out
}

/**
 * Applies the adjustments to RGBA pixels in place. Passes that have
 * nothing to do are skipped, so an untouched photo costs nothing.
 * The LUT is applied after the tone and colour passes; sharpen and
 * blur run last, on their own copy.
 */
export function applyAdjustments(data: Uint8ClampedArray, w: number, h: number, p: AdjustParams): void {
  const n = w * h
  const hasTone = !!(p.curve || p.levels || p.whiteBalance)
  const hasColour = !!(p.hsl || p.hueSat)
  if (hasTone || hasColour || p.lut || p.duotone || p.vignette) {
    // One lookup per channel folds levels, the curve and white balance together.
    const luts: Uint8Array[] = []
    if (hasTone) {
      for (let c = 0; c < 3; c++) {
        const lut = new Uint8Array(256)
        const curvePts = c === 0 ? p.curve?.r : c === 1 ? p.curve?.g : p.curve?.b
        const curve = curveLut(curvePts)
        const rgb = curveLut(p.curve?.rgb)
        const black = p.levels?.black ?? 0
        const white = p.levels?.white ?? 255
        const gamma = p.levels?.gamma ?? 1
        // White balance gains: warm lifts red and drops blue, tint lifts green and drops red and blue.
        const temp = p.whiteBalance?.temp ?? 0
        const tint = p.whiteBalance?.tint ?? 0
        const gain = c === 0 ? 1 + temp * 0.25 - tint * 0.1 : c === 1 ? 1 + tint * 0.15 : 1 - temp * 0.25 - tint * 0.1
        for (let i = 0; i < 256; i++) {
          let v = i
          if (p.levels) {
            v = white === black ? 0 : ((v - black) / (white - black)) * 255
            v = 255 * Math.pow(Math.max(0, v) / 255, gamma)
          }
          v = rgb[curve[clamp255(Math.round(v))]]
          lut[i] = clamp255(Math.round(v * gain))
        }
        luts.push(lut)
      }
    }
    const [shadow, highlight] = p.duotone ? [hexRgb(p.duotone.shadow), hexRgb(p.duotone.highlight)] : [null, null]
    const cx = w / 2
    const cy = h / 2
    const maxDist = Math.hypot(cx, cy) || 1
    const vig = p.vignette
    for (let i = 0; i < n; i++) {
      const o = i * 4
      let r = data[o]
      let g = data[o + 1]
      let b = data[o + 2]
      if (hasTone) {
        r = luts[0][r]
        g = luts[1][g]
        b = luts[2][b]
      }
      if (hasColour) {
        let [hh, ss, ll] = rgbToHsl(r, g, b)
        const fam = hueFamily(hh)
        const perHue = p.hueSat?.[fam] ?? 0
        hh += p.hsl?.hue ?? 0
        ss = ss * (1 + (p.hsl?.saturation ?? 0) + perHue)
        ll = ll + (p.hsl?.lightness ?? 0) * 0.2
        ;[r, g, b] = hslToRgb(hh, ss, ll)
      }
      if (p.lut) [r, g, b] = lutLookup(p.lut, r, g, b)
      if (p.duotone && shadow && highlight) {
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
        r = Math.round(shadow[0] + (highlight[0] - shadow[0]) * lum)
        g = Math.round(shadow[1] + (highlight[1] - shadow[1]) * lum)
        b = Math.round(shadow[2] + (highlight[2] - shadow[2]) * lum)
      }
      if (vig && vig.strength) {
        const x = (i % w) + 0.5
        const y = Math.floor(i / w) + 0.5
        const dist = Math.hypot(x - cx, y - cy) / maxDist
        const start = vig.size ?? 0.5
        const fall = dist <= start ? 0 : Math.min(1, (dist - start) / (1 - start))
        const darken = 1 - vig.strength * fall * fall
        r = Math.round(r * darken)
        g = Math.round(g * darken)
        b = Math.round(b * darken)
      }
      data[o] = r
      data[o + 1] = g
      data[o + 2] = b
    }
  }
  if (p.blur) applyBoxBlur(data, w, h, Math.max(1, Math.round(p.blur)))
  if (p.sharpen) applySharpen(data, w, h, p.sharpen)
}

/** A separable box blur, two passes, on a copy so the source stays intact. */
function applyBoxBlur(data: Uint8ClampedArray, w: number, h: number, radius: number): void {
  const src = new Uint8ClampedArray(data)
  const tmp = new Uint8ClampedArray(data.length)
  const span = radius * 2 + 1
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0
      let g = 0
      let b = 0
      for (let k = -radius; k <= radius; k++) {
        const xx = Math.min(w - 1, Math.max(0, x + k))
        const o = (y * w + xx) * 4
        r += src[o]
        g += src[o + 1]
        b += src[o + 2]
      }
      const o = (y * w + x) * 4
      tmp[o] = r / span
      tmp[o + 1] = g / span
      tmp[o + 2] = b / span
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0
      let g = 0
      let b = 0
      for (let k = -radius; k <= radius; k++) {
        const yy = Math.min(h - 1, Math.max(0, y + k))
        const o = (yy * w + x) * 4
        r += tmp[o]
        g += tmp[o + 1]
        b += tmp[o + 2]
      }
      const o = (y * w + x) * 4
      data[o] = r / span
      data[o + 1] = g / span
      data[o + 2] = b / span
    }
  }
}

/** A 3x3 sharpen, scaled by the amount, on a copy. */
function applySharpen(data: Uint8ClampedArray, w: number, h: number, amount: number): void {
  const src = new Uint8ClampedArray(data)
  const at = (x: number, y: number, c: number) => src[(Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))) * 4 + c]
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4
      for (let c = 0; c < 3; c++) {
        const v = 5 * at(x, y, c) - at(x - 1, y, c) - at(x + 1, y, c) - at(x, y - 1, c) - at(x, y + 1, c)
        data[o + c] = clamp255(Math.round(src[o + c] + (v - src[o + c]) * amount))
      }
    }
  }
}

/** A shadow and an outline that follow the subject's own shape, drawn from its alpha channel. Best on a cutout, where the background is transparent. */
export type CutoutFx = {
  shadow?: { color: string; blur: number; dx: number; dy: number; opacity: number }
  outline?: { color: string; width: number }
}

/** True when the shadow or the outline would show. */
export function hasCutoutFx(fx?: CutoutFx): boolean {
  if (!fx) return false
  const s = fx.shadow
  const o = fx.outline
  return !!((s && s.opacity > 0 && (s.blur > 0 || s.dx !== 0 || s.dy !== 0)) || (o && o.width > 0))
}

/** A separable box blur of one channel, with a sliding window so a wide blur costs no more than a narrow one. */
function blurAlpha(alpha: Uint8ClampedArray, w: number, h: number, radius: number): Uint8ClampedArray {
  if (radius <= 0) return new Uint8ClampedArray(alpha)
  const tmp = new Float32Array(w * h)
  const out = new Uint8ClampedArray(w * h)
  const span = radius * 2 + 1
  const clampX = (x: number) => Math.min(w - 1, Math.max(0, x))
  const clampY = (y: number) => Math.min(h - 1, Math.max(0, y))
  for (let y = 0; y < h; y++) {
    let sum = 0
    for (let k = -radius; k <= radius; k++) sum += alpha[y * w + clampX(k)]
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = sum / span
      sum -= alpha[y * w + clampX(x - radius)]
      sum += alpha[y * w + clampX(x + radius + 1)]
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0
    for (let k = -radius; k <= radius; k++) sum += tmp[clampY(k) * w + x]
    for (let y = 0; y < h; y++) {
      out[y * w + x] = Math.round(sum / span)
      sum -= tmp[clampY(y - radius) * w + x]
      sum += tmp[clampY(y + radius + 1) * w + x]
    }
  }
  return out
}

/** The alpha dilated by a radius: any pixel within that distance of the subject. */
function dilateAlpha(alpha: Uint8ClampedArray, w: number, h: number, radius: number): Uint8ClampedArray {
  const blurred = blurAlpha(alpha, w, h, radius)
  const out = new Uint8ClampedArray(w * h)
  for (let i = 0; i < w * h; i++) out[i] = blurred[i] > 0 ? 255 : 0
  return out
}

/** Paints a coloured mask over an image, compositing properly where it overlaps what is already there. */
function paintMask(out: ImageData, W: number, H: number, mask: Uint8ClampedArray, mw: number, mh: number, ox: number, oy: number, r: number, g: number, b: number, maxA: number) {
  for (let y = 0; y < mh; y++) {
    for (let x = 0; x < mw; x++) {
      const a = (mask[y * mw + x] / 255) * (maxA / 255)
      if (a <= 0) continue
      const dx = x + ox
      const dy = y + oy
      if (dx < 0 || dy < 0 || dx >= W || dy >= H) continue
      const di = (dy * W + dx) * 4
      const da = out.data[di + 3] / 255
      const oa = a + da * (1 - a)
      if (oa <= 0) continue
      out.data[di] = Math.round((r * a + out.data[di] * da * (1 - a)) / oa)
      out.data[di + 1] = Math.round((g * a + out.data[di + 1] * da * (1 - a)) / oa)
      out.data[di + 2] = Math.round((b * a + out.data[di + 2] * da * (1 - a)) / oa)
      out.data[di + 3] = Math.round(oa * 255)
    }
  }
}

/**
 * Draws a shadow and an outline that follow the subject's shape, from
 * its alpha channel, and returns a new image, larger when the shadow or
 * the outline needs room. The subject is composited on top, so its
 * soft edges still show the shadow through them.
 */
export function applyCutoutFx(image: ImageData, fx: CutoutFx): ImageData {
  const w = image.width
  const h = image.height
  const shadow = fx.shadow
  const outline = fx.outline
  const pad = Math.ceil((outline?.width ?? 0) + (shadow ? shadow.blur + Math.max(Math.abs(shadow.dx), Math.abs(shadow.dy)) : 0))
  const W = w + pad * 2
  const H = h + pad * 2
  const out = new ImageData(W, H)
  const alpha = new Uint8ClampedArray(w * h)
  for (let i = 0; i < w * h; i++) alpha[i] = image.data[i * 4 + 3]
  if (outline && outline.width > 0) {
    const dilated = dilateAlpha(alpha, w, h, Math.round(outline.width))
    const [r, g, b] = hexRgb(outline.color)
    paintMask(out, W, H, dilated, w, h, pad, pad, r, g, b, 255)
  }
  if (shadow && shadow.opacity > 0 && (shadow.blur > 0 || shadow.dx !== 0 || shadow.dy !== 0)) {
    const blurred = blurAlpha(alpha, w, h, Math.max(0, Math.round(shadow.blur)))
    const [r, g, b] = hexRgb(shadow.color)
    paintMask(out, W, H, blurred, w, h, pad + shadow.dx, pad + shadow.dy, r, g, b, Math.round(shadow.opacity * 255))
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = (y * w + x) * 4
      const di = ((y + pad) * W + (x + pad)) * 4
      const sa = image.data[si + 3] / 255
      const da = out.data[di + 3] / 255
      const oa = sa + da * (1 - sa)
      if (oa <= 0) continue
      out.data[di] = Math.round((image.data[si] * sa + out.data[di] * da * (1 - sa)) / oa)
      out.data[di + 1] = Math.round((image.data[si + 1] * sa + out.data[di + 1] * da * (1 - sa)) / oa)
      out.data[di + 2] = Math.round((image.data[si + 2] * sa + out.data[di + 2] * da * (1 - sa)) / oa)
      out.data[di + 3] = Math.round(oa * 255)
    }
  }
  return out
}

/** Loads an image, applies the adjustments, and returns a PNG data URL. */
export async function bakeAdjustments(src: string, params: AdjustParams, cutoutFx?: CutoutFx): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const im = new Image()
    im.onload = () => resolve(im)
    im.onerror = () => reject(new Error("Couldn’t read that image"))
    im.src = src
  })
  const w = img.naturalWidth
  const h = img.naturalHeight
  if (!w || !h) throw new Error("Couldn’t read that image")
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Couldn’t start the adjustment")
  ctx.drawImage(img, 0, 0)
  let image = ctx.getImageData(0, 0, w, h)
  applyAdjustments(image.data, w, h, params)
  if (cutoutFx && hasCutoutFx(cutoutFx)) image = applyCutoutFx(image, cutoutFx)
  if (image.width !== w || image.height !== h) {
    canvas.width = image.width
    canvas.height = image.height
  }
  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL("image/png")
}

const bakeTimers = new Map<string, ReturnType<typeof setTimeout>>()
const bakeGen = new Map<string, number>()

/**
 * Bakes the adjustments a short while after the last change, so dragging
 * a slider does not bake on every step. A newer bake wins: a stale one
 * never writes. With no adjustments the baked image is cleared at once.
 * The timer lives in the module, so it survives the panel closing.
 */
export function scheduleBake(key: string, src: string, params: AdjustParams, cutoutFx: CutoutFx | undefined, onBaked: (url: string | undefined) => void): void {
  const gen = (bakeGen.get(key) ?? 0) + 1
  bakeGen.set(key, gen)
  const existing = bakeTimers.get(key)
  if (existing) clearTimeout(existing)
  if (!hasAdjust(params) && !hasCutoutFx(cutoutFx)) {
    onBaked(undefined)
    return
  }
  bakeTimers.set(
    key,
    setTimeout(() => {
      bakeTimers.delete(key)
      void bakeAdjustments(src, params, cutoutFx)
        .then((url) => {
          if (bakeGen.get(key) === gen) onBaked(url)
        })
        .catch(() => undefined)
    }, 200),
  )
}
