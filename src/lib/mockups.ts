/**
 * Product mockups (Stage 9, Print): the design on a t-shirt, a mug, a
 * sign or a phone, exported as a PNG for shop listings.
 *
 * The scenes are drawn, not photographed: a clean studio backdrop, the
 * product shape, soft shading, and the design printed into the area a
 * printer would use. That keeps mockups free, instant and honest: a
 * listing image that shows the design clearly, not a fake photograph.
 */

import type { Design } from "./design"

export type MockupId = "tshirt" | "mug" | "sign" | "phone"

export type Mockup = {
  id: MockupId
  name: string
  /** The printable area, as fractions of the square scene. */
  print: { x: number; y: number; w: number; h: number }
  /** Garment/product colours to choose from. */
  colours: { id: string; label: string; value: string }[]
}

export const MOCKUPS: Mockup[] = [
  {
    id: "tshirt",
    name: "T-shirt",
    print: { x: 0.36, y: 0.3, w: 0.28, h: 0.34 },
    colours: [
      { id: "white", label: "White", value: "#f5f4f0" },
      { id: "black", label: "Black", value: "#232326" },
      { id: "sand", label: "Sand", value: "#d9c7a7" },
      { id: "sage", label: "Sage", value: "#9db29a" },
    ],
  },
  {
    id: "mug",
    name: "Mug",
    print: { x: 0.33, y: 0.36, w: 0.3, h: 0.3 },
    colours: [
      { id: "white", label: "White", value: "#f7f6f3" },
      { id: "cream", label: "Cream", value: "#efe6d4" },
      { id: "slate", label: "Slate", value: "#5b6670" },
    ],
  },
  {
    id: "sign",
    name: "Shop sign",
    print: { x: 0.16, y: 0.24, w: 0.68, h: 0.44 },
    colours: [
      { id: "oak", label: "Oak frame", value: "#b08954" },
      { id: "black", label: "Black frame", value: "#2a2a2d" },
      { id: "white", label: "White frame", value: "#eceae4" },
    ],
  },
  {
    id: "phone",
    name: "Phone",
    print: { x: 0.365, y: 0.17, w: 0.27, h: 0.66 },
    colours: [
      { id: "black", label: "Black", value: "#1c1c1f" },
      { id: "silver", label: "Silver", value: "#c9ccd1" },
    ],
  },
]

export const mockupOf = (id: MockupId): Mockup => MOCKUPS.find((m) => m.id === id) ?? MOCKUPS[0]

/** Fits an image of this aspect inside a box, centred, never cropped. */
export function fitRect(
  aspect: number,
  box: { x: number; y: number; w: number; h: number },
): { x: number; y: number; w: number; h: number } {
  const boxAspect = box.w / box.h
  if (aspect > boxAspect) {
    const h = box.w / aspect
    return { x: box.x, y: box.y + (box.h - h) / 2, w: box.w, h }
  }
  const w = box.h * aspect
  return { x: box.x + (box.w - w) / 2, y: box.y, w, h: box.h }
}

function shade(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, strength: number) {
  const g = ctx.createLinearGradient(x, y, x + w, y)
  g.addColorStop(0, `rgba(0,0,0,${strength})`)
  g.addColorStop(0.18, "rgba(0,0,0,0)")
  g.addColorStop(0.82, "rgba(0,0,0,0)")
  g.addColorStop(1, `rgba(0,0,0,${strength})`)
  ctx.fillStyle = g
  ctx.fillRect(x, y, w, h)
}

function backdrop(ctx: CanvasRenderingContext2D, s: number) {
  const g = ctx.createLinearGradient(0, 0, 0, s)
  g.addColorStop(0, "#f2efe8")
  g.addColorStop(0.78, "#e6e1d5")
  g.addColorStop(1, "#d8d1c0")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, s, s)
  // Floor line and a soft shadow pool.
  ctx.fillStyle = "rgba(0,0,0,0.05)"
  ctx.fillRect(0, s * 0.84, s, s * 0.16)
  const shadow = ctx.createRadialGradient(s / 2, s * 0.86, s * 0.05, s / 2, s * 0.86, s * 0.34)
  shadow.addColorStop(0, "rgba(60,50,30,0.28)")
  shadow.addColorStop(1, "rgba(60,50,30,0)")
  ctx.fillStyle = shadow
  ctx.fillRect(0, s * 0.6, s, s * 0.4)
}

function drawTshirt(ctx: CanvasRenderingContext2D, s: number, colour: string) {
  ctx.fillStyle = colour
  ctx.beginPath()
  // Body and sleeves in one silhouette.
  ctx.moveTo(s * 0.38, s * 0.14)
  ctx.lineTo(s * 0.24, s * 0.2)
  ctx.lineTo(s * 0.13, s * 0.38)
  ctx.lineTo(s * 0.27, s * 0.46)
  ctx.lineTo(s * 0.29, s * 0.84)
  ctx.quadraticCurveTo(s * 0.5, s * 0.875, s * 0.71, s * 0.84)
  ctx.lineTo(s * 0.73, s * 0.46)
  ctx.lineTo(s * 0.87, s * 0.38)
  ctx.lineTo(s * 0.76, s * 0.2)
  ctx.lineTo(s * 0.62, s * 0.14)
  ctx.quadraticCurveTo(s * 0.5, s * 0.215, s * 0.38, s * 0.14)
  ctx.closePath()
  ctx.fill()
  // Collar rib.
  ctx.strokeStyle = "rgba(0,0,0,0.18)"
  ctx.lineWidth = s * 0.012
  ctx.beginPath()
  ctx.moveTo(s * 0.38, s * 0.14)
  ctx.quadraticCurveTo(s * 0.5, s * 0.215, s * 0.62, s * 0.14)
  ctx.stroke()
  shade(ctx, s * 0.27, s * 0.14, s * 0.46, s * 0.72, 0.1)
}

function drawMug(ctx: CanvasRenderingContext2D, s: number, colour: string) {
  // Handle behind the body.
  ctx.strokeStyle = colour
  ctx.lineWidth = s * 0.045
  ctx.beginPath()
  ctx.arc(s * 0.72, s * 0.52, s * 0.13, -Math.PI * 0.42, Math.PI * 0.42)
  ctx.stroke()
  ctx.strokeStyle = "rgba(0,0,0,0.12)"
  ctx.lineWidth = s * 0.008
  ctx.beginPath()
  ctx.arc(s * 0.72, s * 0.52, s * 0.155, -Math.PI * 0.42, Math.PI * 0.42)
  ctx.stroke()
  // Body.
  ctx.fillStyle = colour
  ctx.beginPath()
  ctx.roundRect(s * 0.28, s * 0.28, s * 0.42, s * 0.52, s * 0.035)
  ctx.fill()
  // Rim ellipse.
  ctx.fillStyle = "rgba(0,0,0,0.1)"
  ctx.beginPath()
  ctx.ellipse(s * 0.49, s * 0.285, s * 0.21, s * 0.028, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = "rgba(255,255,255,0.55)"
  ctx.beginPath()
  ctx.ellipse(s * 0.49, s * 0.283, s * 0.185, s * 0.02, 0, 0, Math.PI * 2)
  ctx.fill()
  shade(ctx, s * 0.28, s * 0.28, s * 0.42, s * 0.52, 0.14)
}

function drawSign(ctx: CanvasRenderingContext2D, s: number, colour: string) {
  // Posts.
  ctx.fillStyle = "#8a7355"
  ctx.fillRect(s * 0.24, s * 0.68, s * 0.035, s * 0.18)
  ctx.fillRect(s * 0.725, s * 0.68, s * 0.035, s * 0.18)
  // Frame and board.
  ctx.fillStyle = colour
  ctx.beginPath()
  ctx.roundRect(s * 0.13, s * 0.21, s * 0.74, s * 0.5, s * 0.02)
  ctx.fill()
  ctx.fillStyle = "#fbfaf6"
  ctx.fillRect(s * 0.16, s * 0.24, s * 0.68, s * 0.44)
  shade(ctx, s * 0.13, s * 0.21, s * 0.74, s * 0.5, 0.06)
}

function drawPhone(ctx: CanvasRenderingContext2D, s: number, colour: string) {
  ctx.fillStyle = colour
  ctx.beginPath()
  ctx.roundRect(s * 0.345, s * 0.13, s * 0.31, s * 0.74, s * 0.045)
  ctx.fill()
  ctx.fillStyle = "#101013"
  ctx.beginPath()
  ctx.roundRect(s * 0.36, s * 0.155, s * 0.28, s * 0.69, s * 0.035)
  ctx.fill()
  // Camera dot.
  ctx.fillStyle = "rgba(255,255,255,0.35)"
  ctx.beginPath()
  ctx.arc(s * 0.5, s * 0.185, s * 0.008, 0, Math.PI * 2)
  ctx.fill()
}

const DRAW: Record<MockupId, (ctx: CanvasRenderingContext2D, s: number, colour: string) => void> = {
  tshirt: drawTshirt,
  mug: drawMug,
  sign: drawSign,
  phone: drawPhone,
}

/**
 * Renders the mockup at `size` px square: scene, product, then the
 * design printed into the printable area with the product's shading
 * over it, so it sits on the surface instead of floating.
 */
export async function renderMockup(design: Design, id: MockupId, colourId: string, size = 1600): Promise<Blob> {
  const { renderDesignFile } = await import("./exporter")
  const mockup = mockupOf(id)
  const colour = mockup.colours.find((c) => c.id === colourId) ?? mockup.colours[0]
  const designBlob = await renderDesignFile(design, "png", 1200)
  const bitmap = await createImageBitmap(designBlob)

  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas is not available in this browser")
  backdrop(ctx, size)
  DRAW[id](ctx, size, colour.value)

  const box = {
    x: mockup.print.x * size,
    y: mockup.print.y * size,
    w: mockup.print.w * size,
    h: mockup.print.h * size,
  }
  const fit = fitRect(bitmap.width / bitmap.height, box)
  ctx.save()
  if (id === "phone") {
    ctx.beginPath()
    ctx.roundRect(box.x, box.y, box.w, box.h, size * 0.03)
    ctx.clip()
    // A phone screen fills edge to edge: cover, not contain.
    const scale = Math.max(box.w / bitmap.width, box.h / bitmap.height)
    const w = bitmap.width * scale
    const h = bitmap.height * scale
    ctx.drawImage(bitmap, box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h)
  } else {
    ctx.drawImage(bitmap, fit.x, fit.y, fit.w, fit.h)
    // Print shading so the design follows the surface.
    ctx.globalCompositeOperation = "multiply"
    shade(ctx, box.x, box.y, box.w, box.h, id === "mug" ? 0.16 : 0.07)
    ctx.globalCompositeOperation = "source-over"
  }
  ctx.restore()
  bitmap.close()

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The mockup could not be rendered"))), "image/png"),
  )
}
