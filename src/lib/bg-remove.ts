import { dbGetBytes, dbPutBytes } from "./db"

/**
 * Background removal runs entirely in the browser: U2NetP, a 4.4 MB
 * ONNX model, fetched from a public GitHub release on first use and
 * cached in IndexedDB, so later uses work offline. The model never
 * ships in the bundle, and onnxruntime-web is lazy-loaded the same way.
 * Inference prefers WebGPU and falls back to WASM when WebGPU is
 * unavailable, so a machine without a GPU still gets a cutout, just
 * slower.
 */
export const BG_MODEL = {
  name: "U2NetP",
  url: "https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx",
  /** Bytes, as served by the release. */
  bytes: 4574861,
  /** The model takes a 320x320 RGB image and returns a 320x320 mask. */
  input: 320,
} as const

const MODEL_KEY = "bg-remove-model"
const ORT_VERSION = "1.22.0"
const WASM_PATHS = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`

/** The ImageNet mean and std U2Net was trained with. */
const MEAN = [0.485, 0.456, 0.406]
const STD = [0.229, 0.224, 0.225]

export type BgRemoveStage = "model" | "cutout"
export type BgRemoveProgress = { stage: BgRemoveStage; provider?: string }

type Ort = typeof import("onnxruntime-web")
type Session = import("onnxruntime-web").InferenceSession

let sessionPromise: Promise<{ session: Session; provider: string }> | null = null

/** RGBA pixels to the model's NCHW float input, normalized. The pixels must already be 320x320. */
export function toModelInput(pixels: Uint8ClampedArray): Float32Array {
  const n = BG_MODEL.input * BG_MODEL.input
  const input = new Float32Array(3 * n)
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) {
      input[c * n + i] = (pixels[i * 4 + c] / 255 - MEAN[c]) / STD[c]
    }
  }
  return input
}

/** A mask to an alpha channel at the image's own size, bilinear. Values are clamped to 0..255. */
export function maskToAlpha(mask: Float32Array, maskW: number, maskH: number, outW: number, outH: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(outW * outH)
  for (let y = 0; y < outH; y++) {
    const sy = (y + 0.5) * (maskH / outH) - 0.5
    const y0 = Math.max(0, Math.floor(sy))
    const y1 = Math.min(maskH - 1, y0 + 1)
    const fy = Math.min(1, Math.max(0, sy - y0))
    for (let x = 0; x < outW; x++) {
      const sx = (x + 0.5) * (maskW / outW) - 0.5
      const x0 = Math.max(0, Math.floor(sx))
      const x1 = Math.min(maskW - 1, x0 + 1)
      const fx = Math.min(1, Math.max(0, sx - x0))
      const v =
        mask[y0 * maskW + x0] * (1 - fx) * (1 - fy) +
        mask[y0 * maskW + x1] * fx * (1 - fy) +
        mask[y1 * maskW + x0] * (1 - fx) * fy +
        mask[y1 * maskW + x1] * fx * fy
      out[y * outW + x] = Math.round(Math.min(1, Math.max(0, v)) * 255)
    }
  }
  return out
}

async function loadModelBytes(): Promise<ArrayBuffer> {
  const cached = await dbGetBytes(MODEL_KEY).catch(() => null)
  if (cached) return cached
  const res = await fetch(BG_MODEL.url)
  if (!res.ok) throw new Error(`Couldn’t download the cutout model (${res.status})`)
  const bytes = await res.arrayBuffer()
  if (bytes.byteLength < 1_000_000) throw new Error("The cutout model download looks incomplete, try again")
  await dbPutBytes(MODEL_KEY, bytes).catch(() => undefined)
  return bytes
}

async function loadSession(): Promise<{ session: Session; provider: string }> {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      const ort: Ort = await import("onnxruntime-web")
      ort.env.wasm.wasmPaths = WASM_PATHS
      const bytes = await loadModelBytes()
      const providers: string[] = []
      if (typeof navigator !== "undefined" && "gpu" in navigator) providers.push("webgpu")
      providers.push("wasm")
      let lastError: unknown = null
      for (const provider of providers) {
        try {
          const session = await ort.InferenceSession.create(bytes, { executionProviders: [provider] })
          return { session, provider }
        } catch (e) {
          lastError = e
        }
      }
      throw lastError instanceof Error ? lastError : new Error("Couldn’t start the cutout model")
    })()
    // A failed load must not poison later tries.
    sessionPromise.catch(() => {
      sessionPromise = null
    })
  }
  return sessionPromise
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("Couldn’t read that image"))
    img.src = src
  })
}

async function cutout(session: Session, ort: Ort, img: HTMLImageElement): Promise<string> {
  const w = img.naturalWidth
  const h = img.naturalHeight
  if (!w || !h) throw new Error("Couldn’t read that image")
  const small = document.createElement("canvas")
  small.width = small.height = BG_MODEL.input
  const sctx = small.getContext("2d")
  if (!sctx) throw new Error("Couldn’t start the cutout")
  sctx.drawImage(img, 0, 0, BG_MODEL.input, BG_MODEL.input)
  const pixels = sctx.getImageData(0, 0, BG_MODEL.input, BG_MODEL.input).data
  const tensor = new ort.Tensor("float32", toModelInput(pixels), [1, 3, BG_MODEL.input, BG_MODEL.input])
  const out = await session.run({ "input.1": tensor })
  // The full-resolution mask is the output with 320x320 values; the other outputs are the model's smaller side outputs.
  const maskEntry = Object.values(out).find((t) => t.data.length === BG_MODEL.input * BG_MODEL.input)
  if (!maskEntry) throw new Error("The cutout model returned no mask")
  const mask = maskEntry.data as Float32Array
  const full = document.createElement("canvas")
  full.width = w
  full.height = h
  const fctx = full.getContext("2d")
  if (!fctx) throw new Error("Couldn’t start the cutout")
  fctx.drawImage(img, 0, 0)
  const image = fctx.getImageData(0, 0, w, h)
  const alpha = maskToAlpha(mask, BG_MODEL.input, BG_MODEL.input, w, h)
  for (let i = 0; i < w * h; i++) image.data[i * 4 + 3] = alpha[i]
  fctx.putImageData(image, 0, 0)
  return full.toDataURL("image/png")
}

/**
 * Cuts the subject out of an image and returns a PNG data URL with a
 * transparent background. The first call downloads the model; later
 * calls reuse the cached copy. Throws a plain message when it cannot
 * run, so the caller can show it as-is.
 */
export async function removeBackground(src: string, onProgress?: (p: BgRemoveProgress) => void): Promise<string> {
  onProgress?.({ stage: "model" })
  const { session, provider } = await loadSession()
  onProgress?.({ stage: "cutout", provider })
  const ort: Ort = await import("onnxruntime-web")
  const img = await loadImage(src)
  return cutout(session, ort, img)
}
