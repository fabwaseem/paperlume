import { loadOrtSession, type Ort, type OrtSession } from "./ort"

/**
 * Upscaling runs in the browser: Real-ESRGAN General x4v3, a 2.3 MB
 * ONNX model, fetched from Hugging Face on first use and cached in
 * IndexedDB, so later uses work offline. The model never ships in the
 * bundle. Inference prefers WebGPU and falls back to WASM. The image
 * is run in tiles, so a large photo does not need a huge tensor, and
 * the input is capped at 1024px on the long side, so the output stays
 * within 4096px.
 */
export const UPSCALE_MODEL = {
  name: "Real-ESRGAN General x4v3",
  url: "https://huggingface.co/julienkay/sentis-Real-ESRGAN/resolve/main/onnx/realesr-general-x4v3.onnx",
  /** Bytes, as served by Hugging Face. */
  bytes: 2452487,
  scale: 4,
} as const

const MODEL_KEY = "upscale-model"
const TILE = 256
const OVERLAP = 32
const MAX_INPUT = 1024

export type UpscaleStage = "model" | "upscale"
export type UpscaleProgress = { stage: UpscaleStage; provider?: string; done?: number; total?: number }

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("Couldn’t read that image"))
    img.src = src
  })
}

/** The tile starts along one side, the last one shifted back so it ends at the edge. */
export function tileStarts(len: number): number[] {
  const stride = TILE - OVERLAP
  const starts: number[] = []
  for (let s = 0; s + TILE <= len; s += stride) starts.push(s)
  const last = len - TILE
  if (last > 0 && (starts.length === 0 || starts[starts.length - 1] !== last)) starts.push(last)
  if (starts.length === 0) starts.push(0)
  return starts
}

/**
 * Upscales an image 4x and returns a PNG data URL. The alpha channel,
 * when there is one, is upscaled with the browser's own scaling and
 * put back, so a cutout stays a cutout.
 */
export async function upscaleImage(src: string, onProgress?: (p: UpscaleProgress) => void): Promise<string> {
  onProgress?.({ stage: "model" })
  const { session, provider, ort } = await loadOrtSession(MODEL_KEY, UPSCALE_MODEL.url, 1_000_000, "upscaler")
  const img = await loadImage(src)
  const w = img.naturalWidth
  const h = img.naturalHeight
  if (!w || !h) throw new Error("Couldn’t read that image")
  const down = Math.min(1, MAX_INPUT / Math.max(w, h))
  const sw = Math.max(1, Math.round(w * down))
  const sh = Math.max(1, Math.round(h * down))
  const canvas = document.createElement("canvas")
  canvas.width = sw
  canvas.height = sh
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Couldn’t start the upscaler")
  ctx.drawImage(img, 0, 0, sw, sh)
  const image = ctx.getImageData(0, 0, sw, sh)
  const outW = sw * UPSCALE_MODEL.scale
  const outH = sh * UPSCALE_MODEL.scale
  const out = new ImageData(outW, outH)
  const xs = tileStarts(sw)
  const ys = tileStarts(sh)
  const total = xs.length * ys.length
  let done = 0
  for (const sy of ys) {
    for (const sx of xs) {
      const tw = Math.min(TILE, sw - sx)
      const th = Math.min(TILE, sh - sy)
      await runTile(session, ort, image, sw, sh, sx, sy, tw, th, out, outW)
      done++
      onProgress?.({ stage: "upscale", provider, done, total })
    }
  }
  // The alpha channel is upscaled with the browser's scaling, not the model.
  const alphaCanvas = document.createElement("canvas")
  alphaCanvas.width = sw
  alphaCanvas.height = sh
  const actx = alphaCanvas.getContext("2d")
  if (!actx) throw new Error("Couldn’t start the upscaler")
  actx.drawImage(img, 0, 0, sw, sh)
  const alphaData = actx.getImageData(0, 0, sw, sh).data
  const hasAlpha = alphaData.some((_, i) => i % 4 === 3 && alphaData[i] < 255)
  if (hasAlpha) {
    const big = document.createElement("canvas")
    big.width = outW
    big.height = outH
    const bctx = big.getContext("2d")
    if (!bctx) throw new Error("Couldn’t start the upscaler")
    bctx.drawImage(alphaCanvas, 0, 0, outW, outH)
    const bigAlpha = bctx.getImageData(0, 0, outW, outH).data
    for (let i = 0; i < outW * outH; i++) out.data[i * 4 + 3] = bigAlpha[i * 4 + 3]
  } else {
    for (let i = 0; i < outW * outH; i++) out.data[i * 4 + 3] = 255
  }
  const outCanvas = document.createElement("canvas")
  outCanvas.width = outW
  outCanvas.height = outH
  const octx = outCanvas.getContext("2d")
  if (!octx) throw new Error("Couldn’t start the upscaler")
  octx.putImageData(out, 0, 0)
  return outCanvas.toDataURL("image/png")
}

async function runTile(
  session: OrtSession,
  ort: Ort,
  image: ImageData,
  sw: number,
  sh: number,
  sx: number,
  sy: number,
  tw: number,
  th: number,
  out: ImageData,
  outW: number,
): Promise<void> {
  const n = tw * th
  const input = new Float32Array(3 * n)
  for (let y = 0; y < th; y++) {
    for (let x = 0; x < tw; x++) {
      const si = ((sy + y) * sw + (sx + x)) * 4
      for (let c = 0; c < 3; c++) input[c * n + y * tw + x] = image.data[si + c] / 255
    }
  }
  const tensor = new ort.Tensor("float32", input, [1, 3, th, tw])
  const result = await session.run({ input: tensor })
  const data = result.output.data as Float32Array
  const ow = tw * UPSCALE_MODEL.scale
  const oh = th * UPSCALE_MODEL.scale
  // Only the tile's middle is kept: the overlap at the edges is context, not output.
  const vx0 = sx === 0 ? 0 : OVERLAP / 2
  const vx1 = sx + tw >= sw ? tw : tw - OVERLAP / 2
  const vy0 = sy === 0 ? 0 : OVERLAP / 2
  const vy1 = sy + th >= sh ? th : th - OVERLAP / 2
  const ox0 = Math.floor(vx0) * UPSCALE_MODEL.scale
  const ox1 = Math.ceil(vx1) * UPSCALE_MODEL.scale
  const oy0 = Math.floor(vy0) * UPSCALE_MODEL.scale
  const oy1 = Math.ceil(vy1) * UPSCALE_MODEL.scale
  for (let oy = oy0; oy < oy1; oy++) {
    for (let ox = ox0; ox < ox1; ox++) {
      const gx = sx * UPSCALE_MODEL.scale + ox
      const gy = sy * UPSCALE_MODEL.scale + oy
      const di = (gy * outW + gx) * 4
      for (let c = 0; c < 3; c++) {
        const v = data[c * ow * oh + oy * ow + ox]
        out.data[di + c] = Math.round(Math.min(1, Math.max(0, v)) * 255)
      }
    }
  }
}
