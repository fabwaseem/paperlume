/**
 * Ordering prints (Stage 9, Print): flyers, cards, posters and
 * stickers through a print-on-demand partner, with a preflight check
 * and a price quote before anything is ordered.
 *
 * The quote and the preflight run in this browser. The built-in demo
 * partner prices from a sample table and records the order locally,
 * labelled as a demo: no print is made and no money moves. A real
 * partner is the person's own print-on-demand account: its API
 * endpoint and key are entered in the panel and kept in this browser
 * only, and the order request carries the design's printer link (the
 * print-ready PDF page from Stage 8) for the partner to fetch. Until
 * that account exists, ordering for real awaits it, and the panel
 * says so.
 */

import { create } from "zustand"
import { dbGet, dbPut } from "./db"
import { uid, type Design } from "./design"
import { formatOf } from "./formats"

export type PrintProductId = "flyer" | "card" | "poster" | "sticker"

export type PrintSize = { id: string; label: string; wMm: number; hMm: number }

export type PrintProduct = {
  id: PrintProductId
  name: string
  sizes: PrintSize[]
  finishes: { id: string; label: string; multiplier: number }[]
  /** Demo partner pricing: setup plus per-unit at the first tier. */
  setup: number
  unit: number
}

export const PRINT_PRODUCTS: PrintProduct[] = [
  {
    id: "flyer",
    name: "Flyers",
    sizes: [
      { id: "a6", label: "A6 · 105 × 148 mm", wMm: 105, hMm: 148 },
      { id: "a5", label: "A5 · 148 × 210 mm", wMm: 148, hMm: 210 },
      { id: "a4", label: "A4 · 210 × 297 mm", wMm: 210, hMm: 297 },
    ],
    finishes: [
      { id: "matte", label: "Matte 170 gsm", multiplier: 1 },
      { id: "gloss", label: "Gloss 250 gsm", multiplier: 1.35 },
      { id: "recycled", label: "Recycled 200 gsm", multiplier: 1.2 },
    ],
    setup: 6,
    unit: 0.14,
  },
  {
    id: "card",
    name: "Business cards",
    sizes: [
      { id: "standard", label: "Standard · 85 × 55 mm", wMm: 85, hMm: 55 },
      { id: "square", label: "Square · 65 × 65 mm", wMm: 65, hMm: 65 },
    ],
    finishes: [
      { id: "matte", label: "Matte 350 gsm", multiplier: 1 },
      { id: "soft-touch", label: "Soft-touch 400 gsm", multiplier: 1.6 },
      { id: "recycled", label: "Recycled 350 gsm", multiplier: 1.25 },
    ],
    setup: 5,
    unit: 0.09,
  },
  {
    id: "poster",
    name: "Posters",
    sizes: [
      { id: "a3", label: "A3 · 297 × 420 mm", wMm: 297, hMm: 420 },
      { id: "a2", label: "A2 · 420 × 594 mm", wMm: 420, hMm: 594 },
      { id: "a1", label: "A1 · 594 × 841 mm", wMm: 594, hMm: 841 },
    ],
    finishes: [
      { id: "matte", label: "Matte 170 gsm", multiplier: 1 },
      { id: "satin", label: "Satin photo 240 gsm", multiplier: 1.5 },
    ],
    setup: 8,
    unit: 2.4,
  },
  {
    id: "sticker",
    name: "Stickers",
    sizes: [
      { id: "round-50", label: "Round · 50 mm", wMm: 50, hMm: 50 },
      { id: "square-70", label: "Square · 70 × 70 mm", wMm: 70, hMm: 70 },
      { id: "rect-100", label: "Rectangle · 100 × 70 mm", wMm: 100, hMm: 70 },
    ],
    finishes: [
      { id: "vinyl-matte", label: "Vinyl matte, waterproof", multiplier: 1 },
      { id: "vinyl-gloss", label: "Vinyl gloss, waterproof", multiplier: 1.15 },
      { id: "paper", label: "Paper, indoor", multiplier: 0.7 },
    ],
    setup: 7,
    unit: 0.22,
  },
]

export const productOf = (id: PrintProductId): PrintProduct => PRINT_PRODUCTS.find((p) => p.id === id) ?? PRINT_PRODUCTS[0]

export const QUANTITIES = [25, 50, 100, 250, 500, 1000]

export type Delivery = "standard" | "express"

export type PrintQuote = {
  unit: number
  subtotal: number
  shipping: number
  total: number
  turnaroundDays: number
  currency: "USD"
}

const round2 = (n: number) => Math.round(n * 100) / 100

/** A price quote from the demo partner's sample table. Bigger runs cost less each. */
export function quotePrint(
  productId: PrintProductId,
  sizeId: string,
  finishId: string,
  quantity: number,
  delivery: Delivery,
): PrintQuote {
  const product = productOf(productId)
  const size = product.sizes.find((s) => s.id === sizeId) ?? product.sizes[0]
  const finish = product.finishes.find((f) => f.id === finishId) ?? product.finishes[0]
  const areaScale = (size.wMm * size.hMm) / (product.sizes[0].wMm * product.sizes[0].hMm)
  const tier = quantity >= 1000 ? 0.45 : quantity >= 500 ? 0.55 : quantity >= 250 ? 0.68 : quantity >= 100 ? 0.8 : quantity >= 50 ? 0.9 : 1
  const unit = product.unit * Math.sqrt(areaScale) * finish.multiplier * tier
  const subtotal = product.setup + unit * quantity
  const shipping = delivery === "express" ? 14.9 : subtotal >= 75 ? 0 : 6.9
  return {
    unit: round2(unit),
    subtotal: round2(subtotal),
    shipping,
    total: round2(subtotal + shipping),
    turnaroundDays: delivery === "express" ? 2 : 5,
    currency: "USD",
  }
}

export type PrintIssue = { severity: "blocker" | "warning" | "ok"; message: string }

/**
 * The preflight a print order needs, from the design itself: the shape
 * must match the product, and the person should know what the partner
 * will do with colour and bleed before paying.
 */
export function printPreflight(design: Design, productId: PrintProductId, sizeId: string): PrintIssue[] {
  const product = productOf(productId)
  const size = product.sizes.find((s) => s.id === sizeId) ?? product.sizes[0]
  const f = formatOf(design)
  const designAspect = f.w / f.h
  const sizeAspect = size.wMm / size.hMm
  const drift = Math.abs(designAspect - sizeAspect) / sizeAspect
  const issues: PrintIssue[] = []
  if (drift > 0.25) {
    issues.push({
      severity: "blocker",
      message: `This design's shape does not match ${size.label}. Switch the design to that size first, or most of it will be cropped away.`,
    })
  } else if (drift > 0.04) {
    issues.push({
      severity: "warning",
      message: `This design is a slightly different shape from ${size.label}, so the print will be cropped a little at the edges. Switching the design to that size first keeps every word.`,
    })
  } else {
    issues.push({ severity: "ok", message: `Shape matches ${size.label}.` })
  }
  issues.push({
    severity: "ok",
    message: "The print file carries 3 mm bleed and crop marks, rendered from the design at print size.",
  })
  issues.push({
    severity: "warning",
    message: "Colours are converted to CMYK by the partner. Bright screen colours print a little deeper; order a small run first if the exact shade matters.",
  })
  if (design.content.photo.src && !design.content.photo.src.startsWith("data:")) {
    issues.push({
      severity: "warning",
      message: "A linked photo prints at the resolution the link serves. Upload the photo into the design for the sharpest print.",
    })
  }
  if ((design.pages?.length ?? 0) > 1 && productId !== "flyer") {
    issues.push({
      severity: "warning",
      message: "This design has several pages. Only the open page prints on this product.",
    })
  }
  return issues
}

/* ------------------------------------------------------------------ */
/* The partner: demo locally, or the person's own print-on-demand API */
/* ------------------------------------------------------------------ */

const ENDPOINT_KEY = "paperlume:print-endpoint"
const KEY_KEY = "paperlume:print-key"

export function getPrintSettings(): { endpoint: string; apiKey: string } {
  if (typeof localStorage === "undefined") return { endpoint: "", apiKey: "" }
  return { endpoint: localStorage.getItem(ENDPOINT_KEY) ?? "", apiKey: localStorage.getItem(KEY_KEY) ?? "" }
}

export function savePrintSettings(endpoint: string, apiKey: string) {
  if (typeof localStorage === "undefined") return
  if (endpoint.trim()) localStorage.setItem(ENDPOINT_KEY, endpoint.trim())
  else localStorage.removeItem(ENDPOINT_KEY)
  if (apiKey.trim()) localStorage.setItem(KEY_KEY, apiKey.trim())
  else localStorage.removeItem(KEY_KEY)
}

export type PrintOrder = {
  id: string
  designId: string
  designName: string
  product: PrintProductId
  size: string
  finish: string
  quantity: number
  delivery: Delivery
  total: number
  currency: "USD"
  status: "demo" | "placed" | "refused"
  note: string
  at: number
}

const ORDERS_KEY = "print:orders"

type OrdersState = {
  orders: PrintOrder[]
  loaded: boolean
  load: () => Promise<void>
  place: (order: Omit<PrintOrder, "id" | "status" | "note" | "at">, printerLink: string) => Promise<PrintOrder>
}

async function persist(orders: PrintOrder[]) {
  try {
    await dbPut(ORDERS_KEY, JSON.stringify(orders))
  } catch {
    // Orders that cannot persist still show for the session.
  }
}

export const usePrintOrders = create<OrdersState>()((set, get) => ({
  orders: [],
  loaded: false,

  load: async () => {
    if (get().loaded) return
    let orders: PrintOrder[] = []
    try {
      const raw = await dbGet(ORDERS_KEY)
      if (raw) orders = (JSON.parse(raw) as PrintOrder[]).filter((o) => o && o.id)
    } catch {
      orders = []
    }
    set({ orders, loaded: true })
  },

  place: async (draft, printerLink) => {
    const { endpoint, apiKey } = getPrintSettings()
    let status: PrintOrder["status"] = "demo"
    let note = "Demo order, recorded in this browser only. No print was made and no money moved. Connect your print partner to order for real."
    if (endpoint && apiKey) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({ ...draft, printFile: printerLink }),
        })
        status = res.ok ? "placed" : "refused"
        note = res.ok
          ? "Order placed with your print partner. Their confirmation follows by their own channels."
          : `The partner refused the order (${res.status}). Check the endpoint, the key and the product codes.`
      } catch {
        status = "refused"
        note = "Could not reach the print partner from this browser."
      }
    }
    const order: PrintOrder = { ...draft, id: uid(), status, note, at: Date.now() }
    const orders = [order, ...get().orders]
    set({ orders })
    void persist(orders)
    return order
  },
}))
