"use client"

import type { Design } from "./design"
import { ensureFont } from "./fonts"
import { BASE_WIDTH, baseHeight, formatOf, sizeMm } from "./formats"
import { buildAltText, effectiveAltText, embedAltText, svgWithAlt } from "./alttext"

export type ExportType = "png" | "jpg" | "webp" | "svg" | "pdf" | "print"

export const EXPORT_TYPES: { id: ExportType; label: string; hint: string }[] = [
  { id: "png", label: "PNG", hint: "Sharp, lossless. Best for social and screens" },
  { id: "jpg", label: "JPG", hint: "Smaller files, adjustable quality" },
  { id: "webp", label: "WebP", hint: "Smallest files for the web" },
  { id: "pdf", label: "PDF", hint: "One page at the exact print size" },
  { id: "print", label: "Vector PDF", hint: "Selectable text via the print dialog" },
  { id: "svg", label: "SVG", hint: "Live text, fonts embedded. For browsers and the web" },
]

export type ExportOptions = {
  type: ExportType
  /** Output width in pixels for raster types and the PDF's image. */
  width: number
  /** 0 to 1, for JPG, WebP and PDF. */
  quality: number
  filename: string
  /** JPG has no transparency; this fills behind the design. */
  background: string
  /** PDF only: extend the edges 3 mm past the trim for professional printing. */
  bleed?: boolean
  /** PDF only: add crop marks outside the bleed. */
  marks?: boolean
  /** Description embedded in the exported file. Empty means generated from the design. */
  altText?: string
}

const MIME: Record<"png" | "jpg" | "webp", string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" }

/** Waits for the design's fonts and images so nothing renders with a fallback. */
async function ready(node: HTMLElement, design: Design) {
  await Promise.all([ensureFont(design.style.headingFont), ensureFont(design.style.bodyFont)])
  await document.fonts.ready
  await Promise.all(
    Array.from(node.querySelectorAll("img")).map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((r) => {
            img.addEventListener("load", r, { once: true })
            img.addEventListener("error", r, { once: true })
          }),
    ),
  )
}

const INLINE = new Set(["BDI", "SPAN", "B", "I", "EM", "STRONG", "SMALL", "A", "BR", "SUP", "SUB", "U", "S", "MARK"])

/** Holds only text (and inline wrappers around text). */
function isTextBox(el: HTMLElement) {
  if (!el.textContent?.trim()) return false
  for (const n of el.childNodes) {
    if (n.nodeType === Node.TEXT_NODE) continue
    if (!(n instanceof HTMLElement) || !INLINE.has(n.tagName) || n.querySelector("div, p, svg, img, ul, ol")) return false
  }
  return true
}

/**
 * Cleans each cloned node before it is drawn. The clone pins every element's
 * measured width and height; if the drawn font comes out a hair wider, pinned
 * text boxes wrap. Text boxes get those sizes as minimums instead, so they
 * keep their size but may grow. Editor-only marks are dropped too.
 */
function cleanClone(node: Node) {
  if (!(node instanceof HTMLElement)) return
  const st = node.style
  if (node.hasAttribute("data-k") || node.hasAttribute("data-el-id")) {
    for (const p of ["outline", "outline-offset", "cursor", "caret-color"]) st.removeProperty(p)
    node.removeAttribute("contenteditable")
    node.removeAttribute("data-sel")
  }
  if (!isTextBox(node)) return
  for (const [size, min] of [
    ["width", "min-width"],
    ["height", "min-height"],
  ]) {
    const v = st.getPropertyValue(size)
    if (!v.endsWith("px")) continue
    st.setProperty(min, v)
    st.removeProperty(size)
  }
  st.removeProperty("inline-size")
  st.removeProperty("block-size")
}

async function screenshot() {
  // Loaded on first export only; keeps the editor's first load small.
  return import("modern-screenshot")
}

async function render(node: HTMLElement, design: Design, o: ExportOptions, type: "png" | "jpg" | "webp", onProgress?: (p: number) => void) {
  await ready(node, design)
  const { domToBlob } = await screenshot()
  const blob = await domToBlob(node, {
    type: MIME[type],
    quality: o.quality,
    scale: o.width / BASE_WIDTH,
    width: BASE_WIDTH,
    height: baseHeight(formatOf(design)),
    backgroundColor: type === "jpg" ? o.background : null,
    font: { preferredFormat: "woff2" },
    onCloneEachNode: cleanClone,
    maximumCanvasSize: 16384,
    progress: onProgress ? (c, t) => onProgress(t ? c / t : 0) : null,
  })
  const alt = o.altText?.trim() ? o.altText : buildAltText(design, node)
  return embedAltText(blob, type, alt)
}

/** Renders one design to an image blob without downloading it. */
export function renderBlob(node: HTMLElement, design: Design, type: "png" | "jpg" | "webp", width: number, quality = 0.92, altText?: string) {
  return render(node, design, { type, width, quality, filename: "", background: design.style.paper, altText }, type)
}

/** Grows an image by `px` on every side by stretching its outermost pixels. */
async function extendEdges(blob: Blob, px: number, quality: number) {
  const bmp = await createImageBitmap(blob)
  const { width: w, height: h } = bmp
  const c = Object.assign(document.createElement("canvas"), { width: w + px * 2, height: h + px * 2 })
  const ctx = c.getContext("2d")!
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(bmp, px, px)
  ctx.drawImage(bmp, 0, 0, w, 1, px, 0, w, px)
  ctx.drawImage(bmp, 0, h - 1, w, 1, px, px + h, w, px)
  ctx.drawImage(bmp, 0, 0, 1, h, 0, px, px, h)
  ctx.drawImage(bmp, w - 1, 0, 1, h, px + w, px, px, h)
  ctx.drawImage(bmp, 0, 0, 1, 1, 0, 0, px, px)
  ctx.drawImage(bmp, w - 1, 0, 1, 1, px + w, 0, px, px)
  ctx.drawImage(bmp, 0, h - 1, 1, 1, 0, px + h, px, px)
  ctx.drawImage(bmp, w - 1, h - 1, 1, 1, px + w, px + h, px, px)
  bmp.close()
  return new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Couldn’t draw the bleed"))), "image/jpeg", quality))
}

export function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement("a"), { href: url, download: filename })
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

const ext: Record<ExportType, string> = { png: "png", jpg: "jpg", webp: "webp", svg: "svg", pdf: "pdf", print: "pdf" }

export const fileNameFor = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "design"

/** Renders and downloads one design. Returns the file's size in bytes when known. */
export async function exportDesign(node: HTMLElement, design: Design, o: ExportOptions, onProgress?: (p: number) => void) {
  const filename = `${o.filename}.${ext[o.type]}`

  if (o.type === "print") {
    await printVector(node, design)
    return null
  }

  if (o.type === "svg") {
    await ready(node, design)
    const { domToForeignObjectSvg } = await screenshot()
    const svg = await domToForeignObjectSvg(node, { font: { preferredFormat: "woff2" }, onCloneEachNode: cleanClone, width: BASE_WIDTH, height: baseHeight(formatOf(design)) })
    const alt = effectiveAltText(design, node, o.altText)
    const blob = new Blob([svgWithAlt(new XMLSerializer().serializeToString(svg), design.name, alt)], { type: "image/svg+xml" })
    download(blob, filename)
    return blob.size
  }

  if (o.type === "pdf") {
    const out = await buildPdf(node, design, o, onProgress)
    download(out, filename)
    return out.size
  }

  const blob = await render(node, design, o, o.type, onProgress)
  download(blob, filename)
  return blob.size
}

const BLEED_MM = 3
const SLUG_MM = 9

async function buildPdf(node: HTMLElement, design: Design, o: ExportOptions, onProgress?: (p: number) => void) {
  let blob = await render(node, design, o, "jpg", onProgress)
  const { jsPDF } = await import("jspdf")
  const mm = sizeMm(formatOf(design))
  const bleed = o.bleed ? BLEED_MM : 0
  const slug = o.marks ? SLUG_MM : 0
  if (bleed) blob = await extendEdges(blob, Math.round((bleed / mm.w) * o.width), o.quality)
  const pageW = mm.w + 2 * (bleed + slug)
  const pageH = mm.h + 2 * (bleed + slug)
  const pdf = new jsPDF({ unit: "mm", format: [pageW, pageH], orientation: pageH >= pageW ? "portrait" : "landscape", compress: true })
  pdf.addImage(new Uint8Array(await blob.arrayBuffer()), "JPEG", slug, slug, mm.w + 2 * bleed, mm.h + 2 * bleed, undefined, "FAST")
  if (o.marks) {
    // Crop marks sit in the slug, 1 mm clear of the bleed, lined up with the trim.
    pdf.setDrawColor(0, 0, 0)
    pdf.setLineWidth(0.1)
    const x0 = slug + bleed
    const y0 = slug + bleed
    const x1 = x0 + mm.w
    const y1 = y0 + mm.h
    const gap = bleed + 1
    const len = slug - 2
    for (const x of [x0, x1]) {
      pdf.line(x, y0 - gap, x, y0 - gap - len)
      pdf.line(x, y1 + gap, x, y1 + gap + len)
    }
    for (const y of [y0, y1]) {
      pdf.line(x0 - gap, y, x0 - gap - len, y)
      pdf.line(x1 + gap, y, x1 + gap + len, y)
    }
  }
  pdf.setProperties({ title: design.name, subject: o.altText?.trim() ? o.altText : buildAltText(design, node), creator: "Paperlume" })
  return pdf.output("blob")
}

/** Shares the rendered design through the system share sheet, where supported. */
export async function shareImage(node: HTMLElement, design: Design, width: number, altText?: string) {
  const blob = await renderBlob(node, design, "png", width, 1, altText)
  const file = new File([blob], `${fileNameFor(design.name)}.png`, { type: "image/png" })
  if (!navigator.canShare?.({ files: [file] })) throw new Error("Sharing files isn’t supported here")
  await navigator.share({ files: [file], title: design.name })
}

export const canShareFiles = () => {
  if (typeof navigator === "undefined" || !navigator.canShare) return false
  try {
    return navigator.canShare({ files: [new File([""], "x.png", { type: "image/png" })] })
  } catch {
    return false
  }
}

/** Zips files named by path. Images are stored as-is; they are already compressed. */
export async function zip(files: Record<string, Blob>) {
  const { zipSync } = await import("fflate")
  const entries: Record<string, [Uint8Array, { level: 0 }]> = {}
  for (const [name, blob] of Object.entries(files)) entries[name] = [new Uint8Array(await blob.arrayBuffer()), { level: 0 }]
  return new Blob([zipSync(entries) as BlobPart], { type: "application/zip" })
}

/** Copies the design to the clipboard as a PNG. */
export async function copyImage(node: HTMLElement, design: Design, width: number, altText?: string) {
  const blob = render(node, design, { type: "png", width, quality: 1, filename: "", background: "#fff", altText }, "png")
  // Safari wants the ClipboardItem created synchronously with a promise inside.
  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
}

/**
 * True-vector PDF: the design is printed from a hidden frame at its physical
 * page size, so text stays text. The person picks "Save as PDF".
 */
async function printVector(node: HTMLElement, design: Design) {
  await ready(node, design)
  const mm = sizeMm(formatOf(design))
  const pagePx = (mm.w / 25.4) * 96
  const frame = Object.assign(document.createElement("iframe"), { title: "print" })
  Object.assign(frame.style, { position: "fixed", right: "0", bottom: "0", width: "0", height: "0", border: "0" })
  document.body.appendChild(frame)
  const doc = frame.contentDocument!
  const head = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map((el) => el.outerHTML)
    .join("\n")
  doc.open()
  doc.write(`<!doctype html><html><head><base href="${location.origin}/"><title>${design.name.replace(/</g, "")}</title>${head}
<style>@page{size:${mm.w}mm ${mm.h}mm;margin:0}html,body{margin:0;padding:0;background:none}
.design{zoom:${pagePx / BASE_WIDTH};break-inside:avoid}</style></head><body>${node.outerHTML}</body></html>`)
  doc.close()
  await new Promise((r) => setTimeout(r, 50))
  await doc.fonts.ready
  await Promise.all(Array.from(doc.images).map((img) => (img.complete ? null : new Promise((r) => (img.onload = img.onerror = r)))))
  frame.contentWindow!.focus()
  frame.contentWindow!.print()
  setTimeout(() => frame.remove(), 1000)
}
