"use client"

import type { Design } from "./design"
import { formatOf } from "./formats"

/**
 * Alt text for exports: a plain description of the design, generated from
 * its own text and embedded in the file where the format allows it.
 *
 * - PNG: a tEXt chunk (iTXt when the text needs UTF-8), keyword
 *   "Description", the field readers look for.
 * - JPEG and WebP: an EXIF ImageDescription tag, the standard field.
 * - SVG: <title> and <desc> on the root element.
 * - PDF: the document subject. The image inside a PDF cannot carry its
 *   own /Alt through jsPDF, so the document carries it instead.
 */

export function assembleAltText(name: string, formatLabel: string, texts: string[]): string {
  const full = [`${name}, ${formatLabel}.`, ...texts].join(" ")
  return full.length > 500 ? `${full.slice(0, 497).trimEnd()}…` : full
}

/** The design described in its own words, in reading order. */
export function buildAltText(design: Design, node: HTMLElement | null): string {
  const texts: string[] = []
  if (node) {
    for (const el of node.querySelectorAll<HTMLElement>("[data-k]")) {
      const k = el.dataset.k
      if (!k || k === "photo") continue
      const t = el.textContent?.trim().replace(/\s+/g, " ")
      if (t) texts.push(t)
    }
  }
  return assembleAltText(design.name, formatOf(design).label, texts)
}

/** A stored override wins; otherwise the description is generated fresh. */
export function effectiveAltText(design: Design, node: HTMLElement, override?: string): string {
  return override?.trim() ? override.trim() : buildAltText(design, node)
}

/** CRC-32, for PNG chunks. */
let crcTable: Uint32Array | null = null

export function crc32(data: Uint8Array): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256)
    for (let n = 0; n < 256; n++) {
      let c = n
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      crcTable[n] = c
    }
  }
  let crc = 0xffffffff
  for (const b of data) crc = crcTable[(crc ^ b) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

const concat = (...parts: Uint8Array[]): Uint8Array => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) {
    out.set(p, at)
    at += p.length
  }
  return out
}

const be32 = (n: number): Uint8Array => new Uint8Array([(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff])

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = new TextEncoder().encode(type)
  return concat(be32(data.length), typeBytes, data, be32(crc32(concat(typeBytes, data))))
}

/** A PNG with a Description text chunk, inserted before IEND. */
export function addPngText(png: Uint8Array, alt: string): Uint8Array {
  const latin1 = [...alt].every((c) => c.charCodeAt(0) <= 255)
  const enc = new TextEncoder()
  const data = latin1
    ? concat(enc.encode("Description\0"), enc.encode(alt))
    : concat(enc.encode("Description\0"), new Uint8Array([0, 0]), enc.encode("\0\0"), enc.encode(alt))
  const type = latin1 ? "tEXt" : "iTXt"
  const chunk = pngChunk(type, data)
  // IEND is the last 12 bytes; the new chunk goes just before it.
  return concat(png.slice(0, png.length - 12), chunk, png.slice(png.length - 12))
}

/**
 * A TIFF payload with one tag: ImageDescription. Shared by JPEG (inside an
 * APP1 segment) and WebP (inside an EXIF chunk).
 */
export function buildExifTiff(alt: string): Uint8Array {
  const text = new TextEncoder().encode(`${alt}\0`)
  const header = new Uint8Array([0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00])
  const count = new Uint8Array([0x01, 0x00])
  const valueAt = 8 + 2 + 12 + 4
  const entry = new Uint8Array(12)
  const view = new DataView(entry.buffer)
  view.setUint16(0, 0x010e, true) // ImageDescription
  view.setUint16(2, 2, true) // ASCII
  view.setUint32(4, text.length, true)
  view.setUint32(8, valueAt, true)
  const next = new Uint8Array([0, 0, 0, 0])
  return concat(header, count, entry, next, text)
}

/** A JPEG with an EXIF segment carrying the description, after SOI. */
export function addJpegExif(jpeg: Uint8Array, alt: string): Uint8Array {
  const tiff = buildExifTiff(alt)
  const exif = concat(new TextEncoder().encode("Exif\0\0"), tiff)
  const segment = concat(new Uint8Array([0xff, 0xe1]), be32(0).slice(2), exif)
  // The APP1 length counts its own two bytes.
  const view = new DataView(segment.buffer)
  view.setUint16(2, exif.length + 2, false)
  return concat(jpeg.slice(0, 2), segment, jpeg.slice(2))
}

/** A WebP with an EXIF chunk carrying the description. */
export function addWebpExif(webp: Uint8Array, alt: string): Uint8Array {
  const tiff = buildExifTiff(alt)
  const size = new Uint8Array(4)
  new DataView(size.buffer).setUint32(0, tiff.length, true)
  const chunk = concat(new TextEncoder().encode("EXIF"), size, tiff, tiff.length % 2 === 1 ? new Uint8Array([0]) : new Uint8Array())
  // After the VP8X chunk when there is one, else right after the header.
  let at = 12
  while (at + 8 <= webp.length) {
    const fourcc = new TextDecoder().decode(webp.slice(at, at + 4))
    const len = new DataView(webp.buffer, webp.byteOffset + at + 4, 4).getUint32(0, true)
    at += 8 + len + (len % 2)
    if (fourcc === "VP8X") break
    if (fourcc !== "VP8 " && fourcc !== "VP8L") break
    if (at >= webp.length) break
  }
  const out = concat(webp.slice(0, at), chunk, webp.slice(at))
  // The RIFF size counts everything after its own 8 bytes.
  new DataView(out.buffer).setUint32(4, out.length - 8, true)
  return out
}

/** The description embedded in the file, by format. */
export async function embedAltText(blob: Blob, type: "png" | "jpg" | "webp", alt: string): Promise<Blob> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  if (type === "png") return new Blob([addPngText(bytes, alt) as BlobPart], { type: "image/png" })
  if (type === "jpg") return new Blob([addJpegExif(bytes, alt) as BlobPart], { type: "image/jpeg" })
  return new Blob([addWebpExif(bytes, alt) as BlobPart], { type: "image/webp" })
}

const escapeXml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

/** An SVG with <title> and <desc> on the root element. */
export function svgWithAlt(svg: string, title: string, alt: string): string {
  const insert = `<title>${escapeXml(title)}</title><desc>${escapeXml(alt)}</desc>`
  return svg.replace(/(<svg[^>]*>)/, `$1${insert}`)
}
