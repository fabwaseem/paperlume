/**
 * Pulls a palette out of a photo: the two most common distinct, saturated
 * colours become the accents; the paper is a pale tint and the ink a deep
 * shade of the main one.
 */
type RGB = [number, number, number]

const toHex = (c: RGB) => `#${c.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("")}`

function hsl([r, g, b]: RGB) {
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

function fromHsl(h: number, s: number, l: number): RGB {
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))
  }
  return [f(0), f(8), f(4)]
}

export async function paletteFromImage(src: string) {
  const img = new Image()
  img.crossOrigin = "anonymous"
  img.src = src
  await img.decode()
  const size = 64
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, size, size)
  const data = ctx.getImageData(0, 0, size, size).data

  const buckets = new Map<number, { n: number; sum: RGB }>()
  for (let i = 0; i < data.length; i += 4) {
    const c: RGB = [data[i], data[i + 1], data[i + 2]]
    const key = ((c[0] >> 4) << 8) | ((c[1] >> 4) << 4) | (c[2] >> 4)
    const b = buckets.get(key) ?? { n: 0, sum: [0, 0, 0] }
    b.n++
    b.sum = [b.sum[0] + c[0], b.sum[1] + c[1], b.sum[2] + c[2]]
    buckets.set(key, b)
  }

  const colors = [...buckets.values()]
    .map((b) => {
      const c: RGB = [b.sum[0] / b.n, b.sum[1] / b.n, b.sum[2] / b.n]
      const x = hsl(c)
      // Favour colourful, mid-light colours; greys and near-black score low.
      const score = b.n * (0.25 + x.s) * (1 - Math.abs(x.l - 0.55))
      return { c, ...x, score }
    })
    .sort((a, b) => b.score - a.score)

  const main = colors[0]
  const second = colors.find((x) => Math.min(Math.abs(x.h - main.h), 360 - Math.abs(x.h - main.h)) > 35 && x.s > 0.2) ?? colors[1] ?? main
  const vivid = (x: typeof main) => toHex(fromHsl(x.h, Math.max(0.55, x.s), Math.min(0.6, Math.max(0.45, x.l))))

  return {
    accent: vivid(main),
    accent2: vivid(second),
    paper: toHex(fromHsl(main.h, 0.35, 0.97)),
    ink: toHex(fromHsl(main.h, 0.3, 0.09)),
  }
}
