/**
 * A GIF89a encoder, written for motion export: median-cut colour
 * quantisation to 256 colours per frame, Floyd–Steinberg dithering,
 * and LZW compression. Frames are opaque and full-size, which is what
 * a story export produces, so there is no transparency bookkeeping.
 */

export type GifFrame = {
  /** RGBA pixels, width × height × 4. */
  data: Uint8ClampedArray
  width: number
  height: number
  /** Frame delay in centiseconds (GIF's unit). */
  delayCs: number
}

type Bin = { r: number; g: number; b: number; count: number; sr: number; sg: number; sb: number }

/** Median-cut palette of at most 256 colours for one frame. */
function quantize(data: Uint8ClampedArray, pixels: number): { palette: Uint8Array; indexOf: Uint8Array } {
  // Histogram over 5-bit channels: 32768 bins, sampled on big frames.
  const bins = new Map<number, Bin>()
  const stride = Math.max(1, Math.floor(pixels / 60_000))
  for (let p = 0; p < pixels; p += stride) {
    const i = p * 4
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3)
    let bin = bins.get(key)
    if (!bin) {
      bin = { r: r >> 3, g: g >> 3, b: b >> 3, count: 0, sr: 0, sg: 0, sb: 0 }
      bins.set(key, bin)
    }
    bin.count++
    bin.sr += r
    bin.sg += g
    bin.sb += b
  }
  const all = [...bins.values()]

  type Box = { bins: Bin[]; count: number }
  const boxes: Box[] = [{ bins: all, count: all.reduce((n, b) => n + b.count, 0) }]
  const range = (box: Box) => {
    let rMin = 31, rMax = 0, gMin = 31, gMax = 0, bMin = 31, bMax = 0
    for (const b of box.bins) {
      rMin = Math.min(rMin, b.r); rMax = Math.max(rMax, b.r)
      gMin = Math.min(gMin, b.g); gMax = Math.max(gMax, b.g)
      bMin = Math.min(bMin, b.b); bMax = Math.max(bMax, b.b)
    }
    return [rMax - rMin, gMax - gMin, bMax - bMin]
  }
  while (boxes.length < 256) {
    // Split the box whose colours spread widest, weighted by how many
    // pixels it holds, so busy colours get the palette entries.
    let best = -1
    let bestScore = 0
    for (let i = 0; i < boxes.length; i++) {
      if (boxes[i].bins.length < 2) continue
      const score = Math.max(...range(boxes[i])) * Math.sqrt(boxes[i].count)
      if (score > bestScore) {
        bestScore = score
        best = i
      }
    }
    if (best < 0) break
    const box = boxes[best]
    const ranges = range(box)
    const channel = ranges.indexOf(Math.max(...ranges))
    const key = (["r", "g", "b"] as const)[channel]
    const sorted = [...box.bins].sort((a, b) => a[key] - b[key])
    let half = box.count / 2
    let cut = 0
    while (cut < sorted.length - 1 && half > 0) {
      half -= sorted[cut].count
      cut++
    }
    const left = sorted.slice(0, Math.max(1, cut))
    const right = sorted.slice(Math.max(1, cut))
    boxes.splice(
      best,
      1,
      { bins: left, count: left.reduce((n, b) => n + b.count, 0) },
      { bins: right, count: right.reduce((n, b) => n + b.count, 0) },
    )
  }

  const palette = new Uint8Array(256 * 3)
  boxes.forEach((box, i) => {
    let sr = 0, sg = 0, sb = 0, n = 0
    for (const b of box.bins) {
      sr += b.sr; sg += b.sg; sb += b.sb; n += b.count
    }
    palette[i * 3] = Math.round(sr / n)
    palette[i * 3 + 1] = Math.round(sg / n)
    palette[i * 3 + 2] = Math.round(sb / n)
  })

  // Nearest palette colour for every 5-bit bin, computed once.
  const indexOf = new Uint8Array(32768)
  const colours = boxes.length
  for (let key = 0; key < 32768; key++) {
    const r = ((key >> 10) & 31) << 3
    const g = ((key >> 5) & 31) << 3
    const b = (key & 31) << 3
    let best = 0
    let bestDist = Infinity
    for (let i = 0; i < colours; i++) {
      const dr = r - palette[i * 3]
      const dg = g - palette[i * 3 + 1]
      const db = b - palette[i * 3 + 2]
      // Green weighs most, as eyes see it.
      const dist = dr * dr * 3 + dg * dg * 4 + db * db * 2
      if (dist < bestDist) {
        bestDist = dist
        best = i
      }
    }
    indexOf[key] = best
  }
  return { palette, indexOf }
}

/** Maps a frame to palette indices, dithering the error forward. */
function indexFrame(frame: GifFrame, palette: Uint8Array, indexOf: Uint8Array): Uint8Array {
  const { data, width, height } = frame
  const out = new Uint8Array(width * height)
  // Two rows of float error, the classic Floyd–Steinberg carry.
  let errCurr = new Float32Array(width * 3)
  let errNext = new Float32Array(width * 3)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x
      const i = p * 4
      const e = x * 3
      const r = Math.max(0, Math.min(255, data[i] + errCurr[e]))
      const g = Math.max(0, Math.min(255, data[i + 1] + errCurr[e + 1]))
      const b = Math.max(0, Math.min(255, data[i + 2] + errCurr[e + 2]))
      const idx = indexOf[(((r >> 3) & 31) << 10) | (((g >> 3) & 31) << 5) | ((b >> 3) & 31)]
      out[p] = idx
      const er = r - palette[idx * 3]
      const eg = g - palette[idx * 3 + 1]
      const eb = b - palette[idx * 3 + 2]
      // 7/16 right, 3/16 down-left, 5/16 down, 1/16 down-right.
      if (x + 1 < width) {
        errCurr[e + 3] += (er * 7) / 16
        errCurr[e + 4] += (eg * 7) / 16
        errCurr[e + 5] += (eb * 7) / 16
      }
      if (y + 1 < height) {
        if (x > 0) {
          errNext[e - 3] += (er * 3) / 16
          errNext[e - 2] += (eg * 3) / 16
          errNext[e - 1] += (eb * 3) / 16
        }
        errNext[e] += (er * 5) / 16
        errNext[e + 1] += (eg * 5) / 16
        errNext[e + 2] += (eb * 5) / 16
        if (x + 1 < width) {
          errNext[e + 3] += er / 16
          errNext[e + 4] += eg / 16
          errNext[e + 5] += eb / 16
        }
      }
    }
    const swap = errCurr
    errCurr = errNext
    errNext = swap
    errNext.fill(0)
  }
  return out
}

/** GIF LZW: variable-width codes packed into 255-byte sub-blocks. */
function lzw(indices: Uint8Array): Uint8Array {
  const MIN_CODE = 8
  const CLEAR = 1 << MIN_CODE
  const EOI = CLEAR + 1
  const out: number[] = []
  let block: number[] = []
  let bitBuffer = 0
  let bitCount = 0
  const flushBlock = () => {
    if (!block.length) return
    out.push(block.length, ...block)
    block = []
  }
  const emit = (code: number, size: number) => {
    bitBuffer |= code << bitCount
    bitCount += size
    while (bitCount >= 8) {
      block.push(bitBuffer & 0xff)
      bitBuffer >>= 8
      bitCount -= 8
      if (block.length === 255) flushBlock()
    }
  }

  let table = new Map<number, number>()
  let nextCode = EOI + 1
  let codeSize = MIN_CODE + 1
  const reset = () => {
    table = new Map()
    nextCode = EOI + 1
    codeSize = MIN_CODE + 1
  }
  emit(CLEAR, codeSize)
  let prefix = indices[0]
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i]
    const key = (prefix << 8) | k
    const found = table.get(key)
    if (found !== undefined) {
      prefix = found
      continue
    }
    emit(prefix, codeSize)
    if (nextCode < 4096) {
      table.set(key, nextCode++)
      if (nextCode > (1 << codeSize) && codeSize < 12) codeSize++
    } else {
      emit(CLEAR, codeSize)
      reset()
    }
    prefix = k
  }
  emit(prefix, codeSize)
  emit(EOI, codeSize)
  if (bitCount > 0) block.push(bitBuffer & 0xff)
  flushBlock()
  out.push(0) // block terminator
  return new Uint8Array(out)
}

const u16 = (v: number) => [v & 0xff, (v >> 8) & 0xff]

/** Encodes frames as a looping GIF. All frames share the first frame's size. */
export function encodeGif(frames: GifFrame[]): Uint8Array {
  if (!frames.length) throw new Error("A GIF needs at least one frame.")
  const { width, height } = frames[0]
  const parts: Uint8Array[] = []
  const push = (bytes: number[] | Uint8Array) => parts.push(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes))

  push([...new TextEncoder().encode("GIF89a"), ...u16(width), ...u16(height), 0x70, 0, 0])
  // Loop forever.
  push([0x21, 0xff, 11, ...new TextEncoder().encode("NETSCAPE2.0"), 3, 1, 0, 0, 0])

  for (const frame of frames) {
    const { palette, indexOf } = quantize(frame.data, width * height)
    const indices = indexFrame(frame, palette, indexOf)
    // Graphic control: disposal 1 (keep), no transparency, the delay.
    push([0x21, 0xf9, 4, 0x04, ...u16(Math.max(2, frame.delayCs)), 0, 0])
    // Image descriptor with a local 256-colour table.
    push([0x2c, 0, 0, 0, 0, ...u16(width), ...u16(height), 0x87])
    push(palette)
    push([8]) // LZW minimum code size
    push(lzw(indices))
  }
  push([0x3b])

  const total = parts.reduce((n, p) => n + p.length, 0)
  const out = new Uint8Array(total)
  let at = 0
  for (const p of parts) {
    out.set(p, at)
    at += p.length
  }
  return out
}
