"use client"

import type { Design } from "./design"
import { ensureFont } from "./fonts"
import { BASE_WIDTH, baseHeight, getFormat, sizeMm } from "./formats"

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
    height: baseHeight(getFormat(design.format)),
    backgroundColor: type === "jpg" ? o.background : null,
    font: { preferredFormat: "woff2" },
    maximumCanvasSize: 16384,
    progress: onProgress ? (c, t) => onProgress(t ? c / t : 0) : null,
  })
  return blob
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
    const svg = await domToForeignObjectSvg(node, { font: { preferredFormat: "woff2" }, width: BASE_WIDTH, height: baseHeight(getFormat(design.format)) })
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" })
    download(blob, filename)
    return blob.size
  }

  if (o.type === "pdf") {
    const blob = await render(node, design, o, "jpg", onProgress)
    const { jsPDF } = await import("jspdf")
    const mm = sizeMm(getFormat(design.format))
    const pdf = new jsPDF({ unit: "mm", format: [mm.w, mm.h], orientation: mm.h >= mm.w ? "portrait" : "landscape", compress: true })
    const bytes = new Uint8Array(await blob.arrayBuffer())
    pdf.addImage(bytes, "JPEG", 0, 0, mm.w, mm.h, undefined, "FAST")
    pdf.setProperties({ title: design.name, creator: "Paperlume" })
    const out = pdf.output("blob")
    download(out, filename)
    return out.size
  }

  const blob = await render(node, design, o, o.type, onProgress)
  download(blob, filename)
  return blob.size
}

/** Copies the design to the clipboard as a PNG. */
export async function copyImage(node: HTMLElement, design: Design, width: number) {
  const blob = render(node, design, { type: "png", width, quality: 1, filename: "", background: "#fff" }, "png")
  // Safari wants the ClipboardItem created synchronously with a promise inside.
  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
}

/**
 * True-vector PDF: the design is printed from a hidden frame at its physical
 * page size, so text stays text. The person picks "Save as PDF".
 */
async function printVector(node: HTMLElement, design: Design) {
  await ready(node, design)
  const mm = sizeMm(getFormat(design.format))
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
