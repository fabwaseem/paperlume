/**
 * Animated WebP assembly for motion export. Each frame arrives as a
 * still WebP (from the canvas encoder); its VP8/VP8L bitstream is a
 * keyframe, so it can be re-wrapped in the animation chunks — VP8X
 * with the animation flag, ANIM, and one ANMF per frame — without
 * re-encoding anything.
 */

type Chunk = { type: string; data: Uint8Array }

function readChunks(webp: Uint8Array): Chunk[] {
  const tag = (at: number) => String.fromCharCode(webp[at], webp[at + 1], webp[at + 2], webp[at + 3])
  if (webp.length < 12 || tag(0) !== "RIFF" || tag(8) !== "WEBP") throw new Error("That frame is not a WebP.")
  const chunks: Chunk[] = []
  let at = 12
  while (at + 8 <= webp.length) {
    const type = tag(at)
    const length = (webp[at + 4] | (webp[at + 5] << 8) | (webp[at + 6] << 16) | (webp[at + 7] << 24)) >>> 0
    chunks.push({ type, data: webp.subarray(at + 8, at + 8 + length) })
    at += 8 + length + (length % 2)
  }
  return chunks
}

function writeChunk(type: string, data: Uint8Array): Uint8Array {
  const padded = data.length + (data.length % 2)
  const out = new Uint8Array(8 + padded)
  for (let i = 0; i < 4; i++) out[i] = type.charCodeAt(i)
  out[4] = data.length & 0xff
  out[5] = (data.length >> 8) & 0xff
  out[6] = (data.length >> 16) & 0xff
  out[7] = (data.length >> 24) & 0xff
  out.set(data, 8)
  return out
}

const u24 = (v: number) => [v & 0xff, (v >> 8) & 0xff, (v >> 16) & 0xff]

export type WebpFrame = {
  webp: Uint8Array
  durationMs: number
}

/** Assembles still WebPs of one size into a looping animated WebP. */
export function assembleAnimatedWebp(frames: WebpFrame[], width: number, height: number): Uint8Array {
  if (!frames.length) throw new Error("An animated WebP needs at least one frame.")
  const parsed = frames.map((f) => readChunks(f.webp))
  const hasAlpha = parsed.some((chunks) => chunks.some((c) => c.type === "ALPH"))

  const parts: Uint8Array[] = []
  // VP8X: animation flag (0x02), alpha flag (0x10) when any frame has it.
  const vp8x = new Uint8Array(10)
  vp8x[0] = 0x02 | (hasAlpha ? 0x10 : 0)
  vp8x.set(u24(width - 1), 4)
  vp8x.set(u24(height - 1), 7)
  parts.push(writeChunk("VP8X", vp8x))
  // ANIM: background colour (BGRA, opaque white) and loop count 0 = forever.
  parts.push(writeChunk("ANIM", new Uint8Array([255, 255, 255, 255, 0, 0])))

  frames.forEach((frame, i) => {
    const sub: Uint8Array[] = []
    for (const chunk of parsed[i]) {
      if (chunk.type === "ALPH" || chunk.type === "VP8 " || chunk.type === "VP8L") {
        sub.push(writeChunk(chunk.type, chunk.data))
      }
    }
    if (!sub.length) throw new Error("That frame is not a WebP.")
    const header = new Uint8Array(16)
    header.set(u24(0), 0) // x / 2
    header.set(u24(0), 3) // y / 2
    header.set(u24(width - 1), 6)
    header.set(u24(height - 1), 9)
    header.set(u24(Math.max(1, Math.round(frame.durationMs))), 12)
    header[15] = 0x02 // no blending: each frame replaces the last
    const body = new Uint8Array(16 + sub.reduce((n, p) => n + p.length, 0))
    body.set(header, 0)
    let at = 16
    for (const p of sub) {
      body.set(p, at)
      at += p.length
    }
    parts.push(writeChunk("ANMF", body))
  })

  const riffSize = 4 + parts.reduce((n, p) => n + p.length, 0)
  const out = new Uint8Array(8 + riffSize)
  out.set(new TextEncoder().encode("RIFF"), 0)
  out[4] = riffSize & 0xff
  out[5] = (riffSize >> 8) & 0xff
  out[6] = (riffSize >> 16) & 0xff
  out[7] = (riffSize >> 24) & 0xff
  out.set(new TextEncoder().encode("WEBP"), 8)
  let at = 12
  for (const p of parts) {
    out.set(p, at)
    at += p.length
  }
  return out
}
