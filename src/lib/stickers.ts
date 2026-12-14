/**
 * Built-in animated stickers (Stage 7): small Lottie animations
 * authored here as data, so they need no library fetch and are free
 * to use anywhere. A person's own Lottie JSON works too. Each is a
 * 400 × 400, 30 fps loop; the element's speed and looping settings
 * shape playback.
 */

type Keyframe = { t: number; s: number[]; e?: number[]; i?: { x: number[]; y: number[] }; o?: { x: number[]; y: number[] } }

const ease = { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] } }
const linear = { i: { x: [0.5], y: [0.5] }, o: { x: [0.5], y: [0.5] } }

/** Keyframes from [time, value] stops, eased between each pair. */
function keys(stops: [number, number[]][], easing = ease): { a: 1; k: Keyframe[] } {
  return {
    a: 1,
    k: stops.map(([t, s], i) => (i < stops.length - 1 ? { t, s, e: stops[i + 1][1], ...easing } : { t, s })),
  }
}

const still = (v: unknown) => ({ a: 0, k: v })

function layer(name: string, shapes: unknown[], ks: Record<string, unknown> = {}, op = 60) {
  return {
    ddd: 0,
    ind: 0,
    ty: 4,
    nm: name,
    sr: 1,
    ks: {
      o: still(100),
      r: still(0),
      p: still([200, 200, 0]),
      a: still([0, 0, 0]),
      s: still([100, 100, 100]),
      ...ks,
    },
    ao: 0,
    shapes,
    ip: 0,
    op,
    st: 0,
    bm: 0,
  }
}

const group = (items: unknown[]) => ({
  ty: "gr",
  nm: "shape",
  it: [
    ...items,
    { ty: "tr", p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
  ],
})

const fill = (rgb: [number, number, number]) => ({ ty: "fl", c: still([...rgb, 1]), o: still(100) })
const stroke = (rgb: [number, number, number], width: number) => ({
  ty: "st",
  c: still([...rgb, 1]),
  o: still(100),
  w: still(width),
  lc: 2,
  lj: 2,
})

/** A closed path from vertices with in/out tangents. */
const path = (v: number[][], i: number[][], o: number[][]) => ({ ty: "sh", ks: still({ i, o, v, c: true }) })
/** An open polyline. */
const line = (v: number[][]) => ({
  ty: "sh",
  ks: still({ i: v.map(() => [0, 0]), o: v.map(() => [0, 0]), v, c: false }),
})
const ellipse = (w: number, h: number) => ({ ty: "el", p: still([0, 0]), s: still([w, h]) })
const rect = (w: number, h: number) => ({ ty: "rc", p: still([0, 0]), s: still([w, h]), r: still(4) })

function sticker(name: string, layers: unknown[], op = 60) {
  return {
    v: "5.7.4",
    fr: 30,
    ip: 0,
    op,
    w: 400,
    h: 400,
    nm: name,
    ddd: 0,
    assets: [],
    layers: layers.map((l, i) => ({ ...(l as object), ind: i + 1 })),
  }
}

const heartPath = path(
  [
    [0, 78],
    [-98, -12],
    [-56, -88],
    [0, -46],
    [56, -88],
    [98, -12],
  ],
  [
    [62, -8],
    [2, 48],
    [-38, 2],
    [-22, -18],
    [-32, 0],
    [0, -42],
  ],
  [
    [-62, -8],
    [0, -42],
    [32, 0],
    [22, -18],
    [38, 2],
    [-2, 48],
  ],
)

const starPoints = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2 - Math.PI / 2
  const r = i % 2 === 0 ? 100 : 42
  return [Math.round(Math.cos(angle) * r), Math.round(Math.sin(angle) * r)]
})

const confettiColours: [number, number, number][] = [
  [0.9, 0.25, 0.4],
  [0.15, 0.45, 0.95],
  [0.1, 0.75, 0.45],
  [0.98, 0.7, 0.1],
  [0.55, 0.35, 0.95],
]

export type BuiltinSticker = { id: string; name: string; data: unknown }

export const BUILTIN_STICKERS: BuiltinSticker[] = [
  {
    id: "heart",
    name: "Pulsing heart",
    data: sticker("Pulsing heart", [
      layer("heart", [group([heartPath, fill([0.9, 0.18, 0.35])])], {
        s: keys([
          [0, [92, 92, 100]],
          [12, [108, 108, 100]],
          [24, [96, 96, 100]],
          [36, [110, 110, 100]],
          [60, [92, 92, 100]],
        ]),
      }),
    ]),
  },
  {
    id: "star",
    name: "Spinning star",
    data: sticker("Spinning star", [
      layer(
        "star",
        [group([path(starPoints, starPoints.map(() => [0, 0]), starPoints.map(() => [0, 0])), fill([0.98, 0.72, 0.08])])],
        { r: keys([[0, [0]], [60, [360]]], linear) },
      ),
    ]),
  },
  {
    id: "arrow",
    name: "Bouncing arrow",
    data: sticker("Bouncing arrow", [
      layer(
        "arrow",
        [
          group([
            path(
              [
                [-26, -82],
                [26, -82],
                [26, 8],
                [72, 8],
                [0, 88],
                [-72, 8],
                [-26, 8],
              ],
              Array.from({ length: 7 }, () => [0, 0]),
              Array.from({ length: 7 }, () => [0, 0]),
            ),
            fill([0.1, 0.65, 0.95]),
          ]),
        ],
        {
          p: keys([
            [0, [200, 168, 0]],
            [18, [200, 228, 0]],
            [26, [200, 238, 0]],
            [44, [200, 168, 0]],
            [60, [200, 168, 0]],
          ]),
          s: keys([
            [0, [100, 100, 100]],
            [18, [100, 100, 100]],
            [26, [112, 84, 100]],
            [36, [96, 106, 100]],
            [60, [100, 100, 100]],
          ]),
        },
      ),
    ]),
  },
  {
    id: "confetti",
    name: "Confetti burst",
    data: sticker(
      "Confetti burst",
      Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2 + (i % 3) * 0.22
        const distance = 105 + (i % 4) * 18
        const x = 200 + Math.cos(angle) * distance
        const y = 200 + Math.sin(angle) * distance
        return layer(`piece ${i + 1}`, [group([i % 3 === 0 ? ellipse(20, 20) : rect(28, 15), fill(confettiColours[i % confettiColours.length])])], {
          p: keys([
            [0, [200, 200, 0]],
            [34, [x, y + 26, 0]],
            [60, [x, y + 60, 0]],
          ]),
          r: keys(
            [
              [0, [0]],
              [60, [i % 2 ? 260 : -260]],
            ],
            linear,
          ),
          o: keys([
            [0, [100]],
            [40, [100]],
            [58, [0]],
            [60, [0]],
          ]),
          s: keys([
            [0, [40, 40, 100]],
            [16, [100, 100, 100]],
            [60, [100, 100, 100]],
          ]),
        })
      }),
    ),
  },
  {
    id: "check",
    name: "Checkmark",
    data: sticker("Checkmark", [
      layer("ring", [group([ellipse(196, 196), stroke([0.08, 0.72, 0.42], 20)])], {
        s: keys([
          [0, [70, 70, 100]],
          [14, [104, 104, 100]],
          [22, [100, 100, 100]],
          [60, [100, 100, 100]],
        ]),
        o: keys([
          [0, [0]],
          [8, [100]],
          [60, [100]],
        ]),
      }),
      layer("tick", [
        group([
          line([
            [-52, 2],
            [-16, 40],
            [58, -44],
          ]),
          stroke([0.08, 0.72, 0.42], 22),
          {
            ty: "tm",
            s: still(0),
            e: keys([
              [10, [0]],
              [30, [100]],
              [60, [100]],
            ]),
            o: still(0),
            m: 1,
          },
        ]),
      ]),
    ]),
  },
  {
    id: "dots",
    name: "Loading dots",
    data: sticker(
      "Loading dots",
      [-88, 0, 88].map((x, i) =>
        layer(`dot ${i + 1}`, [group([ellipse(52, 52), fill([0.35, 0.4, 0.95])])], {
          p: still([200 + x, 200, 0]),
          s: keys([
            [i * 8, [62, 62, 100]],
            [i * 8 + 12, [118, 118, 100]],
            [i * 8 + 24, [62, 62, 100]],
            [60, [62, 62, 100]],
          ]),
          o: keys([
            [i * 8, [45]],
            [i * 8 + 12, [100]],
            [i * 8 + 24, [45]],
            [60, [45]],
          ]),
        }),
      ),
    ),
  },
]
