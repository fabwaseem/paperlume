/**
 * Thumbnails, rendered once and kept. The old live previews re-rendered a
 * full design tree for every template on every panel open; now each
 * thumbnail is a small raster image, cached in memory and in IndexedDB
 * under a key built from the design itself. Renders run one at a time on
 * idle, so opening a panel never blocks typing.
 *
 * A worker was tried for the raster step and removed: Chromium cannot
 * decode SVG in a worker (createImageBitmap refuses it), and the templates
 * are React DOM, so the raster has to happen where the DOM is. The main
 * thread is protected instead by the cache, the idle queue, and only
 * rendering thumbnails near the viewport.
 */

import type { Design } from "./design"
import { dbGet, dbPut } from "./db"
import { renderBlob } from "./exporter"
import { onIdle } from "./idle"
import { withOffscreen } from "@/components/studio/offscreen"

function hash(s: string): string {
  let h = 5381
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

/** Content-addressed: same design, same thumbnail. The photo's bytes are not hashed, only their length. */
export function thumbKey(design: Design, width: number): string {
  const { photo, ...rest } = design.content
  const fp = JSON.stringify({
    t: design.templateId,
    f: design.format,
    c: design.custom,
    s: design.style,
    h: design.hidden,
    o: design.overrides,
    // Image bytes are not hashed, only their length, as with the photo.
    e: JSON.stringify(design.elements, (k, v) => (typeof v === "string" && (k === "src" || k === "adjustedSrc") ? v.length : v)),
    c2: { ...rest, photo: { ...photo, src: photo.src ? photo.src.length : 0 } },
  })
  return `${design.templateId}-${width}-${hash(fp)}`
}

const memory = new Map<string, Promise<string>>()

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result))
    r.onerror = () => reject(r.error ?? new Error("Couldn’t read the thumbnail"))
    r.readAsDataURL(blob)
  })
}

async function renderThumb(design: Design, width: number): Promise<string> {
  const blob = await withOffscreen(design, (node) => renderBlob(node, design, "png", width))
  return blobToDataUrl(blob)
}

/*
 * A few renders at a time, on idle. One at a time left the panel
 * filling slowly on modest machines; three keeps typing smooth and
 * the list fills in a third of the time.
 */
const CONCURRENT = 3
const queue: Array<() => void> = []
let running = 0

function drain() {
  while (running < CONCURRENT && queue.length > 0) {
    running++
    onIdle(() => {
      const next = queue.shift()
      if (next) next()
      else running--
      drain()
    })
  }
}

function schedule<T>(run: () => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    queue.push(() => {
      void run()
        .then(resolve, reject)
        .finally(() => {
          running--
          drain()
        })
    })
    drain()
  })
}

/** The thumbnail for a design at a width, as a data URL. Cached in memory and on disk. */
export function getThumb(design: Design, width: number): Promise<string> {
  const key = thumbKey(design, width)
  const hit = memory.get(key)
  if (hit) return hit
  const p = (async () => {
    try {
      const stored = await dbGet(`thumb:${key}`)
      if (stored) return stored
    } catch {
      // A cache that cannot be read is just a miss.
    }
    const url = await schedule(() => renderThumb(design, width))
    try {
      await dbPut(`thumb:${key}`, url)
    } catch {
      // A cache that cannot be written is just a miss next time.
    }
    return url
  })()
  memory.set(key, p)
  // A failed render must not poison later calls.
  p.catch(() => memory.delete(key))
  return p
}
