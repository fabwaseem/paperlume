import { dbGetBytes, dbPutBytes } from "./db"

/**
 * The shared way to run a small ONNX model in the browser: the runtime
 * is lazy-loaded as its own chunk, its WASM files come from the jsDelivr
 * CDN, the model is fetched on first use and cached in IndexedDB, and
 * inference prefers WebGPU and falls back to WASM when WebGPU is
 * unavailable. A failed load never poisons a later try.
 */
export type Ort = typeof import("onnxruntime-web")
export type OrtSession = import("onnxruntime-web").InferenceSession

const ORT_VERSION = "1.22.0"
const WASM_PATHS = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`

const sessions = new Map<string, Promise<{ session: OrtSession; provider: string; ort: Ort }>>()

export function loadOrtSession(key: string, url: string, minBytes: number, label: string): Promise<{ session: OrtSession; provider: string; ort: Ort }> {
  const cached = sessions.get(key)
  if (cached) return cached
  const promise = (async () => {
    const ort: Ort = await import("onnxruntime-web")
    ort.env.wasm.wasmPaths = WASM_PATHS
    let bytes = await dbGetBytes(key).catch(() => null)
    if (!bytes) {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`Couldn’t download the ${label} (${res.status})`)
      bytes = await res.arrayBuffer()
      if (bytes.byteLength < minBytes) throw new Error("The model download looks incomplete, try again")
      await dbPutBytes(key, bytes).catch(() => undefined)
    }
    const providers: string[] = []
    if (typeof navigator !== "undefined" && "gpu" in navigator) providers.push("webgpu")
    providers.push("wasm")
    let lastError: unknown = null
    for (const provider of providers) {
      try {
        const session = await ort.InferenceSession.create(bytes, { executionProviders: [provider] })
        return { session, provider, ort }
      } catch (e) {
        lastError = e
      }
    }
    throw lastError instanceof Error ? lastError : new Error("Couldn’t start the model")
  })()
  sessions.set(key, promise)
  promise.catch(() => {
    sessions.delete(key)
  })
  return promise
}
