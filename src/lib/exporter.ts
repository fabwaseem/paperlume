"use client"

import type { Design } from "./design"
import { ensureFont } from "./fonts"
import { BASE_WIDTH, baseHeight, formatOf, sizeMm } from "./formats"
import { AI_PDF_NOTE, buildAltText, effectiveAltText, embedAltText, svgWithAiLabel, svgWithAlt } from "./alttext"
import { designHasAIImages } from "./ai-image"
import { pageCount, pageDesign } from "./pages"
import { cells, cutMarks, impose, type SheetPaper } from "./sheets"

export type ExportType = "png" | "jpg" | "webp" | "svg" | "pdf" | "print" | "sheet"

export const EXPORT_TYPES: { id: ExportType; label: string; hint: string }[] = [
  { id: "png", label: "PNG", hint: "Sharp, lossless. Best for social and screens" },
  { id: "jpg", label: "JPG", hint: "Smaller files, adjustable quality" },
  { id: "webp", label: "WebP", hint: "Smallest files for the web" },
  { id: "pdf", label: "PDF", hint: "One page per design page, at the exact print size" },
  { id: "print", label: "Vector PDF", hint: "Selectable text via the print dialog" },
  { id: "svg", label: "SVG", hint: "Live text, fonts embedded. For browsers and the web" },
  { id: "sheet", label: "Sheet PDF", hint: "Copies on A4 or Letter, with cut marks" },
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
  /** Sheet PDF only: the paper, and the gap and margin in millimetres. */
  sheet?: { paper: SheetPaper; gap: number; margin: number }
}

const MIME: Record<"png" | "jpg" | "webp", string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" }

/** Waits for the design's fonts and images so nothing renders with a fallback. */
export async function ready(node: HTMLElement, design: Design) {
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
export function cleanClone(node: Node) {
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
  return embedAltText(blob, type, alt, designHasAIImages(design))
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

const ext: Record<ExportType, string> = { png: "png", jpg: "jpg", webp: "webp", svg: "svg", pdf: "pdf", print: "pdf", sheet: "pdf" }

export const fileNameFor = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "design"

/** A PDF's subject: the description, plus a note when the design holds AI-made images. */
const pdfSubject = (design: Design, node: HTMLElement, o: ExportOptions) => {
  const base = o.altText?.trim() ? o.altText : buildAltText(design, node)
  return designHasAIImages(design) ? `${base} ${AI_PDF_NOTE}` : base
}

/** Renders and downloads one design. Returns the file's size in bytes when known. */
export async function exportDesign(node: HTMLElement, design: Design, o: ExportOptions, onProgress?: (p: number) => void) {
  const filename = `${o.filename}.${ext[o.type]}`

  if (o.type === "print") {
    await printVector(node, design)
    return null
  }

  if (o.type === "svg") {
    const blob = await buildSvg(node, design, o)
    download(blob, filename)
    return blob.size
  }

  if (o.type === "pdf") {
    const out = await buildPdf(node, design, o, onProgress)
    download(out, filename)
    return out.size
  }

  if (o.type === "sheet") {
    const out = await buildSheet(node, design, o, onProgress)
    download(out, filename)
    return out.size
  }

  const blob = await render(node, design, o, o.type, onProgress)
  download(blob, filename)
  return blob.size
}

const BLEED_MM = 3
const SLUG_MM = 9

async function buildSvg(node: HTMLElement, design: Design, o: ExportOptions) {
  await ready(node, design)
  const { domToForeignObjectSvg } = await screenshot()
  const svg = await domToForeignObjectSvg(node, { font: { preferredFormat: "woff2" }, onCloneEachNode: cleanClone, width: BASE_WIDTH, height: baseHeight(formatOf(design)) })
  const alt = effectiveAltText(design, node, o.altText)
  const withAlt = svgWithAlt(new XMLSerializer().serializeToString(svg), design.name, alt)
  return new Blob([designHasAIImages(design) ? svgWithAiLabel(withAlt) : withAlt], { type: "image/svg+xml" })
}

/**
 * Renders one design to one file, without downloading it: the batch
 * export's building block. A PDF holds every page; a raster or SVG
 * holds the open page.
 */
export async function renderDesignFile(
  design: Design,
  type: "png" | "jpg" | "webp" | "svg" | "pdf",
  width: number,
  quality = 0.92,
  print?: { bleed?: boolean; marks?: boolean },
): Promise<Blob> {
  const { withOffscreen } = await import("@/components/studio/offscreen")
  const o: ExportOptions = {
    type,
    width,
    quality,
    filename: fileNameFor(design.name),
    background: design.style.paper,
    bleed: print?.bleed,
    marks: print?.marks,
  }
  return withOffscreen(design, async (node) => {
    if (type === "svg") return buildSvg(node, design, o)
    if (type === "pdf") return buildPdf(node, design, o)
    return render(node, design, o, type)
  })
}

/**
 * One PDF page per design page, each a rendered image at the exact print
 * size. A single-page design gives a one-page PDF, as before; a multi-page
 * design (a double-sided card, a booklet) gives one page for each of its pages.
 */
async function buildPdf(node: HTMLElement, design: Design, o: ExportOptions, onProgress?: (p: number) => void) {
  const { jsPDF } = await import("jspdf")
  const mm = sizeMm(formatOf(design))
  const bleed = o.bleed ? BLEED_MM : 0
  const slug = o.marks ? SLUG_MM : 0
  const pageW = mm.w + 2 * (bleed + slug)
  const pageH = mm.h + 2 * (bleed + slug)
  const orientation = pageH >= pageW ? "portrait" : "landscape"
  const count = pageCount(design)
  const pdf = new jsPDF({ unit: "mm", format: [pageW, pageH], orientation, compress: true })

  for (let i = 0; i < count; i++) {
    let blob =
      count === 1
        ? await render(node, design, o, "jpg", onProgress)
        : await renderPage(design, i, o, (p) => onProgress?.((i + p) / count))
    if (bleed) blob = await extendEdges(blob, Math.round((bleed / mm.w) * o.width), o.quality)
    if (i > 0) pdf.addPage([pageW, pageH], orientation)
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
  }
  pdf.setProperties({ title: design.name, subject: pdfSubject(design, node, o), creator: "Paperlume" })
  return pdf.output("blob")
}

/** Renders one page of a multi-page design off-screen. */
async function renderPage(design: Design, i: number, o: ExportOptions, onProgress?: (p: number) => void) {
  const { withOffscreen } = await import("@/components/studio/offscreen")
  const page = pageDesign(design, i)
  return withOffscreen(page, (n) => render(n, page, o, "jpg", onProgress))
}

/** Renders every page of a design to an image, in order. */
export async function renderPages(design: Design, type: "png" | "jpg" | "webp", width: number, quality = 0.92, altText?: string, onProgress?: (p: number) => void) {
  const { withOffscreen } = await import("@/components/studio/offscreen")
  const out: Blob[] = []
  const count = pageCount(design)
  for (let i = 0; i < count; i++) {
    const page = pageDesign(design, i)
    out.push(await withOffscreen(page, (n) => renderBlob(n, page, type, width, quality, altText)))
    onProgress?.((i + 1) / count)
  }
  return out
}

/**
 * Many designs as one PDF: a page for every page of every design, in
 * order, at the exact print size. Bulk create's certificates and batch
 * export's print runs land here. Every design shares the first one's
 * size, which is true of a bulk run by construction.
 */
export async function renderDesignsPdf(designs: Design[], width: number, quality = 0.92, onProgress?: (p: number) => void) {
  if (designs.length === 0) throw new Error("There is nothing to export yet.")
  const { jsPDF } = await import("jspdf")
  const { withOffscreen } = await import("@/components/studio/offscreen")
  const mm = sizeMm(formatOf(designs[0]))
  const orientation = mm.h >= mm.w ? "portrait" : "landscape"
  const pdf = new jsPDF({ unit: "mm", format: [mm.w, mm.h], orientation, compress: true })
  const total = designs.reduce((n, d) => n + pageCount(d), 0)
  let done = 0
  for (const design of designs) {
    for (let i = 0; i < pageCount(design); i++) {
      const page = pageDesign(design, i)
      const blob = await withOffscreen(page, (n) =>
        render(n, page, { type: "jpg", width, quality, filename: "", background: page.style.paper }, "jpg"),
      )
      if (done > 0) pdf.addPage([mm.w, mm.h], orientation)
      pdf.addImage(new Uint8Array(await blob.arrayBuffer()), "JPEG", 0, 0, mm.w, mm.h, undefined, "FAST")
      done++
      onProgress?.(done / total)
    }
  }
  const aiNote = designs.some(designHasAIImages) ? ` ${AI_PDF_NOTE}` : ""
  pdf.setProperties({
    title: designs.length === 1 ? designs[0].name : `${designs[0].name} and ${designs.length - 1} more`,
    subject: `${designs.length} designs from Paperlume.${aiNote}`,
    creator: "Paperlume",
  })
  return pdf.output("blob")
}

/** Cuts a wide image into equal slides, left to right: a carousel panorama's seamless slides. */
export async function sliceImage(blob: Blob, slides: number): Promise<Blob[]> {
  const bmp = await createImageBitmap(blob)
  const out: Blob[] = []
  for (let i = 0; i < slides; i++) {
    const sx = Math.round((i * bmp.width) / slides)
    const sw = Math.round(((i + 1) * bmp.width) / slides) - sx
    const c = Object.assign(document.createElement("canvas"), { width: sw, height: bmp.height })
    c.getContext("2d")!.drawImage(bmp, sx, 0, sw, bmp.height, 0, 0, sw, bmp.height)
    out.push(await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Couldn’t cut the slides"))), "image/png")))
  }
  bmp.close()
  return out
}

/**
 * N-up sheet: the design repeated on A4 or Letter, centred, with optional
 * cut marks in the gaps. The design is drawn once and placed many times.
 */
async function buildSheet(node: HTMLElement, design: Design, o: ExportOptions, onProgress?: (p: number) => void) {
  const sheet = o.sheet ?? { paper: "a4" as const, gap: 4, margin: 8 }
  const { jsPDF } = await import("jspdf")
  const item = sizeMm(formatOf(design))
  const gap = o.marks ? Math.max(sheet.gap, 3) : sheet.gap
  const imp = impose(sheet.paper, item, sheet.margin, gap)
  if (imp.count < 1) throw new Error("This design is bigger than the sheet. Pick a smaller size, or a larger paper.")
  const blob = await render(node, design, o, "jpg", onProgress)
  const pdf = new jsPDF({ unit: "mm", format: [imp.pageW, imp.pageH], orientation: imp.landscape ? "landscape" : "portrait", compress: true })
  const data = new Uint8Array(await blob.arrayBuffer())
  const spots = cells(imp, item)
  for (const c of spots) pdf.addImage(data, "JPEG", c.x, c.y, item.w, item.h, "paperlume-item", "FAST")
  if (o.marks) {
    pdf.setDrawColor(0, 0, 0)
    pdf.setLineWidth(0.1)
    for (const c of spots) for (const [x1, y1, x2, y2] of cutMarks(c, item, gap)) pdf.line(x1, y1, x2, y2)
  }
  pdf.setProperties({ title: `${design.name} (${imp.count} per sheet)`, subject: pdfSubject(design, node, o), creator: "Paperlume" })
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
