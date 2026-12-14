/**
 * APNG assembly for motion export. Each frame arrives as a still PNG
 * (from the canvas encoder); the frames' image data is re-wrapped
 * with the APNG control chunks — acTL once, fcTL before every frame,
 * the first frame's data as IDAT and the rest as fdAT. Lossless,
 * because nothing is re-encoded.
 */

const CRC_TABLE = (() => {
  const table = new Int32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c
  }
  return table
})()

export function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

type Chunk = { type: string; data: Uint8Array }

function readChunks(png: Uint8Array): Chunk[] {
  const signature = [137, 80, 78, 71, 13, 10, 26, 10]
  if (png.length < 8 || signature.some((b, i) => png[i] !== b)) throw new Error("That frame is not a PNG.")
  const chunks: Chunk[] = []
  let at = 8
  while (at + 8 <= png.length) {
    const length = ((png[at] << 24) | (png[at + 1] << 16) | (png[at + 2] << 8) | png[at + 3]) >>> 0
    const type = String.fromCharCode(png[at + 4], png[at + 5], png[at + 6], png[at + 7])
    chunks.push({ type, data: png.subarray(at + 8, at + 8 + length) })
    at += 12 + length
    if (type === "IEND") break
  }
  return chunks
}

function writeChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length)
  const view = new DataView(out.buffer)
  view.setUint32(0, data.length)
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i)
  out.set(data, 8)
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)))
  return out
}

const u32 = (v: number) => {
  const b = new Uint8Array(4)
  new DataView(b.buffer).setUint32(0, v)
  return b
}

export type ApngFrame = {
  png: Uint8Array
  /** Frame delay as a fraction of a second. */
  delayNum: number
  delayDen: number
}

/** Assembles still PNGs of one size into a looping APNG. */
export function assembleApng(frames: ApngFrame[]): Uint8Array {
  if (!frames.length) throw new Error("An APNG needs at least one frame.")
  const parsed = frames.map((f) => readChunks(f.png))
  const ihdr = parsed[0].find((c) => c.type === "IHDR")
  if (!ihdr) throw new Error("That frame is not a PNG.")
  const width = new DataView(ihdr.data.buffer, ihdr.data.byteOffset).getUint32(0)
  const height = new DataView(ihdr.data.buffer, ihdr.data.byteOffset).getUint32(4)
  for (const chunks of parsed) {
    const h = chunks.find((c) => c.type === "IHDR")
    const view = h && new DataView(h.data.buffer, h.data.byteOffset)
    if (!view || view.getUint32(0) !== width || view.getUint32(4) !== height) {
      throw new Error("Every APNG frame must be the same size.")
    }
  }

  const parts: Uint8Array[] = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])]
  // Header chunks from the first frame, up to its image data.
  for (const chunk of parsed[0]) {
    if (chunk.type === "IDAT" || chunk.type === "IEND") break
    parts.push(writeChunk(chunk.type, chunk.data))
  }
  // acTL: frame count, loop forever.
  const actl = new Uint8Array(8)
  actl.set(u32(frames.length), 0)
  actl.set(u32(0), 4)
  parts.push(writeChunk("acTL", actl))

  let seq = 0
  frames.forEach((frame, i) => {
    const fctl = new Uint8Array(26)
    const view = new DataView(fctl.buffer)
    view.setUint32(0, seq++)
    view.setUint32(4, width)
    view.setUint32(8, height)
    view.setUint32(12, 0) // x offset
    view.setUint32(16, 0) // y offset
    view.setUint16(20, frame.delayNum)
    view.setUint16(22, frame.delayDen)
    fctl[24] = 0 // dispose: none, the next frame replaces this one
    fctl[25] = 0 // blend: source
    parts.push(writeChunk("fcTL", fctl))
    for (const chunk of parsed[i]) {
      if (chunk.type !== "IDAT") continue
      if (i === 0) {
        parts.push(writeChunk("IDAT", chunk.data))
      } else {
        const fdat = new Uint8Array(4 + chunk.data.length)
        fdat.set(u32(seq++), 0)
        fdat.set(chunk.data, 4)
        parts.push(writeChunk("fdAT", fdat))
      }
    }
  })
  parts.push(writeChunk("IEND", new Uint8Array(0)))

  const total = parts.reduce((n, p) => n + p.length, 0)
  const out = new Uint8Array(total)
  let at = 0
  for (const p of parts) {
    out.set(p, at)
    at += p.length
  }
  return out
}
