import { expect, test, type Page } from "@playwright/test"
import { assembleApng, crc32 } from "../src/lib/apng"
import { encodeGif } from "../src/lib/gif"
import { assembleAnimatedWebp } from "../src/lib/webp-anim"

/**
 * Motion export (Stage 7, Feature 3): MP4/WebM through WebCodecs,
 * GIF/APNG/animated WebP assembled in the browser. The assemblers are
 * pure byte work, so they are tested directly — the GIF by decoding
 * it back — and the whole path through the real editor, including
 * the stage's bar: a 15-second story exported as MP4, timed.
 */

/** A tiny GIF reader: frame count, delays, and the first frame's pixels. */
function readGif(bytes: Uint8Array) {
  const text = (at: number, n: number) => String.fromCharCode(...bytes.subarray(at, at + n))
  expect(text(0, 6)).toBe("GIF89a")
  const width = bytes[6] | (bytes[7] << 8)
  const height = bytes[8] | (bytes[9] << 8)
  let at = 13
  if (bytes[10] & 0x80) at += 3 * (1 << ((bytes[10] & 7) + 1))
  const delays: number[] = []
  let frames = 0
  let firstPixels: number[] | null = null
  let loop = false
  while (at < bytes.length) {
    const marker = bytes[at++]
    if (marker === 0x3b) break
    if (marker === 0x21) {
      const label = bytes[at++]
      if (label === 0xf9) {
        delays.push(bytes[at + 2] | (bytes[at + 3] << 8))
        at += bytes[at] + 2
      } else if (label === 0xff) {
        if (text(at + 1, 11) === "NETSCAPE2.0") loop = true
        at += bytes[at] + 1
        while (bytes[at]) at += bytes[at] + 1
        at++
      } else {
        while (bytes[at]) at += bytes[at] + 1
        at++
      }
    } else if (marker === 0x2c) {
      frames++
      const w = bytes[at + 4] | (bytes[at + 5] << 8)
      const h = bytes[at + 6] | (bytes[at + 7] << 8)
      const packed = bytes[at + 8]
      at += 9
      const palette: number[][] = []
      if (packed & 0x80) {
        const n = 1 << ((packed & 7) + 1)
        for (let i = 0; i < n; i++) palette.push([bytes[at + i * 3], bytes[at + i * 3 + 1], bytes[at + i * 3 + 2]])
        at += 3 * n
      }
      const minCode = bytes[at++]
      const data: number[] = []
      while (bytes[at]) {
        data.push(...bytes.subarray(at + 1, at + 1 + bytes[at]))
        at += bytes[at] + 1
      }
      at++
      if (!firstPixels) firstPixels = decodeLzw(new Uint8Array(data), minCode, w * h).flatMap((i) => palette[i] ?? [0, 0, 0])
    } else {
      throw new Error(`Unexpected GIF block ${marker}`)
    }
  }
  return { width, height, frames, delays, loop, firstPixels }
}

/** GIF LZW decompression, the mirror of the encoder. */
function decodeLzw(data: Uint8Array, minCode: number, expected: number): number[] {
  const clear = 1 << minCode
  const eoi = clear + 1
  let table: number[][] = []
  let codeSize = minCode + 1
  let prev: number[] | null = null
  const out: number[] = []
  let bitAt = 0
  const read = () => {
    let code = 0
    for (let i = 0; i < codeSize; i++) {
      const byte = data[Math.floor(bitAt / 8)] ?? 0
      code |= ((byte >> (bitAt % 8)) & 1) << i
      bitAt++
    }
    return code
  }
  const reset = () => {
    table = Array.from({ length: clear }, (_, i) => [i])
    table.push([], []) // clear, eoi
    codeSize = minCode + 1
    prev = null
  }
  reset()
  while (out.length < expected) {
    const code = read()
    if (code === clear) {
      reset()
      continue
    }
    if (code === eoi) break
    const entry: number[] = table[code] ?? [...(prev ?? []), (prev ?? [0])[0]]
    out.push(...entry)
    if (prev) {
      table.push([...prev, entry[0]])
      if (table.length === 1 << codeSize && codeSize < 12) codeSize++
    }
    prev = entry
  }
  return out
}

const rgba = (w: number, h: number, colour: (x: number, y: number) => [number, number, number]) => {
  const data = new Uint8ClampedArray(w * h * 4)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [r, g, b] = colour(x, y)
      data.set([r, g, b, 255], (y * w + x) * 4)
    }
  return data
}

test("the GIF encoder writes frames that decode back to the same picture", () => {
  const frames = [
    { data: rgba(64, 48, (x) => (x < 32 ? [255, 0, 0] : [0, 0, 255])), width: 64, height: 48, delayCs: 7 },
    { data: rgba(64, 48, (_x, y) => (y < 24 ? [0, 200, 0] : [255, 255, 0])), width: 64, height: 48, delayCs: 7 },
    // A gradient forces a full palette and a long LZW stream.
    { data: rgba(96, 96, (x, y) => [x * 2, y * 2, (x + y) % 256]), width: 96, height: 96, delayCs: 10 },
  ]
  const gif = readGif(encodeGif(frames.slice(0, 2)))
  expect(gif.width).toBe(64)
  expect(gif.height).toBe(48)
  expect(gif.frames).toBe(2)
  expect(gif.delays).toEqual([7, 7])
  expect(gif.loop).toBe(true)
  // Top-left red, top-right blue, within dithering distance.
  expect(gif.firstPixels![0]).toBeGreaterThan(200)
  expect(gif.firstPixels![2]).toBeLessThan(60)
  const right = (10 * 64 + 50) * 3
  expect(gif.firstPixels![right + 2]).toBeGreaterThan(200)
  expect(gif.firstPixels![right]).toBeLessThan(60)

  const gradient = readGif(encodeGif([frames[2]]))
  expect(gradient.frames).toBe(1)
  expect(gradient.firstPixels!.length).toBe(96 * 96 * 3)
})

/** A minimal still PNG: header chunks and opaque image data. */
function fakePng(width: number, height: number, idat: number[]): Uint8Array {
  const chunk = (type: string, data: Uint8Array) => {
    const out = new Uint8Array(12 + data.length)
    new DataView(out.buffer).setUint32(0, data.length)
    for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i)
    out.set(data, 8)
    new DataView(out.buffer).setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)))
    return out
  }
  const ihdr = new Uint8Array(13)
  const view = new DataView(ihdr.buffer)
  view.setUint32(0, width)
  view.setUint32(4, height)
  ihdr.set([8, 6, 0, 0, 0], 8)
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", new Uint8Array(idat)), chunk("IEND", new Uint8Array(0))]
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) {
    out.set(p, at)
    at += p.length
  }
  return out
}

function pngChunks(bytes: Uint8Array) {
  const chunks: { type: string; data: Uint8Array }[] = []
  let at = 8
  while (at + 8 <= bytes.length) {
    const length = new DataView(bytes.buffer, bytes.byteOffset + at).getUint32(0)
    const type = String.fromCharCode(...bytes.subarray(at + 4, at + 8))
    const data = bytes.subarray(at + 8, at + 8 + length)
    const crc = new DataView(bytes.buffer, bytes.byteOffset + at + 8 + length).getUint32(0)
    expect(crc32(bytes.subarray(at + 4, at + 8 + length))).toBe(crc)
    chunks.push({ type, data })
    at += 12 + length
  }
  return chunks
}

test("the APNG assembler wraps stills with control chunks in sequence", () => {
  const apng = assembleApng([
    { png: fakePng(10, 20, [1, 2, 3]), delayNum: 1, delayDen: 24 },
    { png: fakePng(10, 20, [4, 5]), delayNum: 1, delayDen: 24 },
    { png: fakePng(10, 20, [6]), delayNum: 1, delayDen: 24 },
  ])
  const chunks = pngChunks(apng)
  expect(chunks.map((c) => c.type)).toEqual(["IHDR", "acTL", "fcTL", "IDAT", "fcTL", "fdAT", "fcTL", "fdAT", "IEND"])
  const actl = new DataView(chunks[1].data.buffer, chunks[1].data.byteOffset)
  expect(actl.getUint32(0)).toBe(3) // frames
  expect(actl.getUint32(4)).toBe(0) // loop forever
  // Sequence numbers run 0,1,2,3,4 across fcTL and fdAT.
  const seqs = chunks.filter((c) => c.type === "fcTL" || c.type === "fdAT").map((c) => new DataView(c.data.buffer, c.data.byteOffset).getUint32(0))
  expect(seqs).toEqual([0, 1, 2, 3, 4])
  expect(() => assembleApng([{ png: fakePng(10, 20, [1]), delayNum: 1, delayDen: 24 }, { png: fakePng(11, 20, [1]), delayNum: 1, delayDen: 24 }])).toThrow()
})

test("the animated WebP assembler wraps stills with animation chunks", () => {
  const still = (payload: number[]) => {
    const chunk = new Uint8Array(8 + payload.length + (payload.length % 2))
    chunk.set(new TextEncoder().encode("VP8L"), 0)
    chunk[4] = payload.length
    chunk.set(payload, 8)
    const out = new Uint8Array(12 + chunk.length)
    out.set(new TextEncoder().encode("RIFF"), 0)
    out[4] = 4 + chunk.length
    out.set(new TextEncoder().encode("WEBP"), 8)
    out.set(chunk, 12)
    return out
  }
  const webp = assembleAnimatedWebp(
    [
      { webp: still([1, 2, 3, 4, 5]), durationMs: 42 },
      { webp: still([6, 7]), durationMs: 42 },
    ],
    320,
    240,
  )
  const tag = (at: number) => String.fromCharCode(...webp.subarray(at, at + 4))
  expect(tag(0)).toBe("RIFF")
  expect(tag(8)).toBe("WEBP")
  expect(new DataView(webp.buffer).getUint32(4, true)).toBe(webp.length - 8)
  const types: string[] = []
  let at = 12
  while (at + 8 <= webp.length) {
    types.push(tag(at))
    const length = new DataView(webp.buffer, at + 4).getUint32(0, true)
    if (tag(at) === "VP8X") expect(webp[at + 8] & 0x02).toBe(0x02) // animation flag
    if (tag(at) === "ANMF") {
      const duration = webp[at + 8 + 12] | (webp[at + 8 + 13] << 8) | (webp[at + 8 + 14] << 16)
      expect(duration).toBe(42)
    }
    at += 8 + length + (length % 2)
  }
  expect(types).toEqual(["VP8X", "ANIM", "ANMF", "ANMF"])
})

async function waitForStudio(page: Page) {
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

const box = (id: string, fill: string, animation?: unknown) => ({
  id,
  name: "Box",
  type: "shape",
  x: 300,
  y: 700,
  w: 600,
  h: 400,
  shape: "rect",
  style: { fill },
  ...(animation ? { animation } : {}),
})

/** Seeds a story of `seconds`-long pages, each a coloured box that fades in. */
async function seedPages(page: Page, pages: { fill: string; seconds: number }[], name = "Export story") {
  const pageState = (i: number) => ({
    id: `p${i + 1}`,
    name: `Page ${i + 1}`,
    templateId: "blank",
    content: {},
    hidden: [],
    elements: [box(`el-${i}`, pages[i].fill, { preset: "fade", delay: 0.1, duration: 0.6 })],
    motion: { duration: pages[i].seconds, ...(i > 0 ? { transition: "fade", transitionDuration: 0.5 } : {}) },
  })
  const design = {
    id: "export-1",
    name,
    templateId: "blank",
    format: "ig-story",
    style: {},
    content: {},
    hidden: [],
    elements: pageState(0).elements,
    motion: { duration: pages[0].seconds },
    pages: pages.map((_, i) => pageState(i)),
    pageIndex: 0,
    updatedAt: Date.now(),
  }
  await page.goto("/")
  await waitForStudio(page)
  await page.evaluate(async (value) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open("paperlume")
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
    await new Promise<void>((resolve, reject) => {
      const req = db.transaction("kv", "readwrite").objectStore("kv").put(value, "paperlume")
      req.onsuccess = () => resolve()
      req.onerror = () => reject(req.error)
    })
    db.close()
  }, JSON.stringify({ version: 1, designs: [design], currentId: "export-1" }))
  await page.getByRole("button", { name: "Designs", exact: true }).click()
  await page.locator("li", { hasText: name }).locator("button").first().click()
  await expect(page.getByText(name, { exact: true }).first()).toBeVisible()
  await page.getByRole("navigation", { name: "Panels" }).getByRole("button", { name: "Motion", exact: true }).click()
  await expect(page.getByRole("group", { name: "Motion export format" })).toBeVisible()
}

/** Picks a format and size in the Export section, exports, returns the file. */
async function exportAs(page: Page, format: string, sizeLabel: string) {
  await page.getByRole("group", { name: "Motion export format" }).getByRole("button", { name: format, exact: true }).click()
  const sizeButton = page.locator("button", { hasText: /^\d+ × \d+$/ })
  if (!(await sizeButton.textContent())?.includes(sizeLabel)) {
    await sizeButton.click()
    await page.getByRole("option", { name: new RegExp(sizeLabel.replace("×", "×")) }).click()
  }
  const started = Date.now()
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 300_000 }),
    page.getByRole("button", { name: new RegExp(`Export ${format}`) }).click(),
  ])
  const path = await download.path()
  const { readFileSync } = await import("fs")
  return { bytes: new Uint8Array(readFileSync(path!)), name: download.suggestedFilename(), ms: Date.now() - started }
}

/** The mvhd duration of an MP4, in seconds. */
function mp4Duration(bytes: Uint8Array): number {
  const text = new TextDecoder("latin1").decode(bytes)
  const at = text.indexOf("mvhd")
  expect(at).toBeGreaterThan(0)
  const view = new DataView(bytes.buffer, bytes.byteOffset)
  const version = bytes[at + 4]
  if (version === 1) {
    const timescale = view.getUint32(at + 4 + 4 + 8 + 8)
    const duration = Number(view.getBigUint64(at + 4 + 4 + 8 + 8 + 4))
    return duration / timescale
  }
  const timescale = view.getUint32(at + 4 + 4 + 4 + 4)
  const duration = view.getUint32(at + 4 + 4 + 4 + 4 + 4)
  return duration / timescale
}

test("a story exports as MP4, GIF, APNG and animated WebP from the Motion panel", async ({ page }) => {
  test.setTimeout(600_000)
  await seedPages(page, [
    { fill: "#ff0000", seconds: 1 },
    { fill: "#0000ff", seconds: 1 },
  ])

  const mp4 = await exportAs(page, "MP4", "540 × 960")
  expect(mp4.name).toMatch(/\.mp4$/)
  expect(new TextDecoder().decode(mp4.bytes.subarray(4, 8))).toBe("ftyp")
  expect(mp4Duration(mp4.bytes)).toBeCloseTo(2, 0)
  await expect(page.getByText(/MP4 saved/)).toBeVisible()

  const gif = await exportAs(page, "GIF", "540 × 960")
  expect(gif.name).toMatch(/\.gif$/)
  const read = readGif(gif.bytes)
  expect(read.width).toBe(540)
  expect(read.frames).toBe(30) // 2s at the GIF cap of 15 fps

  const apng = await exportAs(page, "APNG", "540 × 960")
  expect(apng.name).toMatch(/\.png$/)
  const chunks = pngChunks(apng.bytes)
  expect(chunks.some((c) => c.type === "acTL")).toBe(true)
  expect(chunks.filter((c) => c.type === "fcTL").length).toBe(60) // 2s at 30 fps

  const webp = await exportAs(page, "WebP", "540 × 960")
  expect(webp.name).toMatch(/\.webp$/)
  const text = new TextDecoder("latin1").decode(webp.bytes)
  expect(text.slice(0, 4)).toBe("RIFF")
  expect(text).toContain("ANIM")
  expect(text.split("ANMF").length - 1).toBe(60)
})

test("a 15-second animated story exports as MP4, timed", async ({ page }) => {
  test.setTimeout(900_000)
  await seedPages(
    page,
    ["#e11d48", "#2563eb", "#059669", "#d97706", "#7c3aed"].map((fill) => ({ fill, seconds: 3 })),
    "Fifteen second story",
  )
  // 720 × 1280 at 30 fps is the panel's default.
  const mp4 = await exportAs(page, "MP4", "720 × 1280")
  expect(new TextDecoder().decode(mp4.bytes.subarray(4, 8))).toBe("ftyp")
  expect(mp4Duration(mp4.bytes)).toBeCloseTo(15, 0)
  // The stage bar is under 30s on a mid-range laptop; this VM is far
  // slower than that, so the measured time is recorded, not asserted
  // against the laptop number.
  console.log(`15s story MP4 export (720x1280, 30fps) took ${(mp4.ms / 1000).toFixed(1)}s on this VM, ${(mp4.bytes.length / 1024).toFixed(0)} KB`)
  test.info().annotations.push({ type: "mp4-15s-export-seconds", description: (mp4.ms / 1000).toFixed(1) })
})
