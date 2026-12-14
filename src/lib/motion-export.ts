"use client"

import { assembleApng } from "./apng"
import type { Design } from "./design"
import { encodeGif, type GifFrame } from "./gif"
import { buildStoryScene, compositeStory, prepareStoryFrame } from "./motion-scene"
import { buildSoundtrack, designHasSound } from "./soundtrack"
import { assembleAnimatedWebp } from "./webp-anim"

/**
 * Motion export (Stage 7): the story composited frame by frame and
 * encoded in the browser. MP4 and WebM go through WebCodecs with a
 * muxer; GIF, APNG and animated WebP are assembled from still frames.
 * Where WebCodecs is missing, MP4/WebM fall back to recording the
 * canvas in real time, and the result says so.
 */

export type MotionFormat = "mp4" | "webm" | "gif" | "apng" | "webp"

export const MOTION_FORMATS: { id: MotionFormat; label: string; hint: string; ext: string }[] = [
  { id: "mp4", label: "MP4", hint: "For Instagram, TikTok and everywhere else", ext: "mp4" },
  { id: "webm", label: "WebM", hint: "Small files for the web", ext: "webm" },
  { id: "gif", label: "GIF", hint: "Plays anywhere, bigger files", ext: "gif" },
  { id: "apng", label: "APNG", hint: "Lossless animated PNG", ext: "png" },
  { id: "webp", label: "WebP", hint: "Small animated image for the web", ext: "webp" },
]

export type MotionExportOptions = {
  format: MotionFormat
  /** Output width in px. Height follows the design's shape. */
  width: number
  fps: number
  /** 0 to 1: encoder bitrate for video, still quality for WebP. */
  quality: number
  onProgress?: (p: number) => void
}

export type MotionExportResult = {
  blob: Blob
  ext: string
  /** Anything the person should know: a fallback used, sound dropped. */
  note?: string
  seconds: number
  frames: number
}

const even = (v: number) => Math.max(2, Math.round(v / 2) * 2)

/** GIFs stay small: fewer frames, narrower picture. */
export const GIF_MAX_WIDTH = 720
export const GIF_MAX_FPS = 15

export async function exportMotion(design: Design, opts: MotionExportOptions): Promise<MotionExportResult> {
  const started = performance.now()
  const width = even(opts.format === "gif" ? Math.min(opts.width, GIF_MAX_WIDTH) : opts.width)
  const fps = opts.format === "gif" ? Math.min(opts.fps, GIF_MAX_FPS) : opts.fps
  const story = await buildStoryScene(design, width)
  const frames = Math.max(1, Math.round(story.total * fps))
  const height = even(story.height)

  const canvas = Object.assign(document.createElement("canvas"), { width, height })
  const ctx = canvas.getContext("2d", { willReadFrequently: opts.format === "gif" })!
  const scratchA = document.createElement("canvas")
  const scratchB = document.createElement("canvas")
  const drawFrame = async (i: number) => {
    await prepareStoryFrame(story, i / fps)
    compositeStory(ctx, story, i / fps, scratchA, scratchB)
  }
  // The soundtrack rides along in video formats; still formats say so.
  const audio = opts.format === "mp4" || opts.format === "webm" ? await buildSoundtrack(design, story) : null
  const silentNote = !audio && designHasSound(design) ? "This format carries no sound, so the music was left out." : undefined

  let blob: Blob
  let ext = MOTION_FORMATS.find((f) => f.id === opts.format)!.ext
  let note: string | undefined

  if (opts.format === "mp4" || opts.format === "webm") {
    const out = await encodeVideo(canvas, drawFrame, frames, fps, opts, audio)
    blob = out.blob
    ext = out.ext
    note = out.note
  } else if (opts.format === "gif") {
    const gifFrames: GifFrame[] = []
    for (let i = 0; i < frames; i++) {
      await drawFrame(i)
      gifFrames.push({
        data: ctx.getImageData(0, 0, width, height).data,
        width,
        height,
        delayCs: Math.round(100 / fps),
      })
      opts.onProgress?.((i + 1) / frames)
      if (i % 4 === 3) await tick()
    }
    blob = new Blob([encodeGif(gifFrames) as BlobPart], { type: "image/gif" })
    note = silentNote
  } else if (opts.format === "apng") {
    const pngs = []
    for (let i = 0; i < frames; i++) {
      await drawFrame(i)
      pngs.push({ png: new Uint8Array(await (await canvasBlob(canvas, "image/png")).arrayBuffer()), delayNum: 1, delayDen: fps })
      opts.onProgress?.((i + 1) / frames)
    }
    blob = new Blob([assembleApng(pngs) as BlobPart], { type: "image/png" })
    note = silentNote
  } else {
    const stills = []
    for (let i = 0; i < frames; i++) {
      await drawFrame(i)
      stills.push({
        webp: new Uint8Array(await (await canvasBlob(canvas, "image/webp", 0.55 + opts.quality * 0.45)).arrayBuffer()),
        durationMs: 1000 / fps,
      })
      opts.onProgress?.((i + 1) / frames)
    }
    blob = new Blob([assembleAnimatedWebp(stills, width, height) as BlobPart], { type: "image/webp" })
    note = silentNote
  }

  story.dispose()
  return { blob, ext, note, seconds: (performance.now() - started) / 1000, frames }
}

const tick = () => new Promise((r) => setTimeout(r, 0))

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("A frame could not be drawn."))), type, quality),
  )
}

/** Picks the first H.264 profile/level this browser encodes at this size. */
async function pickAvc(width: number, height: number, bitrate: number, framerate: number): Promise<string | null> {
  for (const codec of ["avc1.640033", "avc1.64002a", "avc1.640028", "avc1.4d4028", "avc1.42001f"]) {
    try {
      const support = await VideoEncoder.isConfigSupported({ codec, width, height, bitrate, framerate })
      if (support.supported) return codec
    } catch {
      // Try the next profile down.
    }
  }
  return null
}

async function encodeVideo(
  canvas: HTMLCanvasElement,
  drawFrame: (i: number) => Promise<void>,
  frames: number,
  fps: number,
  opts: MotionExportOptions,
  audio: AudioBuffer | null,
): Promise<{ blob: Blob; ext: string; note?: string }> {
  const { width, height } = canvas
  const bitrate = Math.round(width * height * fps * (0.05 + opts.quality * 0.2))
  const canEncode = typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined"

  if (canEncode) {
    const isMp4 = opts.format === "mp4"
    const codec = isMp4 ? await pickAvc(width, height, bitrate, fps) : "vp09.00.10.08"
    const supported =
      codec &&
      (await VideoEncoder.isConfigSupported({ codec, width, height, bitrate, framerate: fps }).catch(() => null))?.supported
    if (supported && codec) {
      return encodeWithWebCodecs(canvas, drawFrame, frames, fps, opts, codec, bitrate, audio)
    }
    if (isMp4) {
      // No H.264 encoder here: WebM still works, and says so.
      const webm = await encodeVideo(canvas, drawFrame, frames, fps, { ...opts, format: "webm" }, audio)
      return { ...webm, note: "This browser cannot encode MP4, so the export is WebM instead." }
    }
  }
  return recordCanvas(canvas, drawFrame, frames, fps, opts, audio)
}

async function encodeWithWebCodecs(
  canvas: HTMLCanvasElement,
  drawFrame: (i: number) => Promise<void>,
  frames: number,
  fps: number,
  opts: MotionExportOptions,
  codec: string,
  bitrate: number,
  audio: AudioBuffer | null,
): Promise<{ blob: Blob; ext: string; note?: string }> {
  const isMp4 = opts.format === "mp4"
  const { width, height } = canvas
  let note: string | undefined

  // Sound first: it encodes in a blink, and the muxer wants each
  // track's chunks in decode order.
  let audioCodec: "aac" | "opus" | null = null
  if (audio && typeof AudioEncoder !== "undefined") {
    const candidates: ("aac" | "opus")[] = isMp4 ? ["aac", "opus"] : ["opus"]
    for (const candidate of candidates) {
      const support = await AudioEncoder.isConfigSupported({
        codec: candidate === "aac" ? "mp4a.40.2" : "opus",
        sampleRate: audio.sampleRate,
        numberOfChannels: audio.numberOfChannels,
        bitrate: 160_000,
      }).catch(() => null)
      if (support?.supported) {
        audioCodec = candidate
        break
      }
    }
    if (!audioCodec) note = "This browser could not encode the sound, so the export is silent."
    else if (isMp4 && audioCodec === "opus") note = "The sound is Opus inside the MP4, which some players cannot hear."
  } else if (audio) {
    note = "This browser could not encode the sound, so the export is silent."
  }

  const muxer = isMp4
    ? await import("mp4-muxer").then(
        ({ Muxer, ArrayBufferTarget }) =>
          new Muxer({
            target: new ArrayBufferTarget(),
            video: { codec: "avc", width, height },
            audio: audioCodec ? { codec: audioCodec, sampleRate: audio!.sampleRate, numberOfChannels: audio!.numberOfChannels } : undefined,
            fastStart: "in-memory",
          }),
      )
    : await import("webm-muxer").then(
        ({ Muxer, ArrayBufferTarget }) =>
          new Muxer({
            target: new ArrayBufferTarget(),
            video: { codec: codec.startsWith("vp09") ? "V_VP9" : "V_VP8", width, height, frameRate: fps },
            audio: audioCodec ? { codec: "A_OPUS", sampleRate: audio!.sampleRate, numberOfChannels: audio!.numberOfChannels } : undefined,
          }),
      )

  if (audio && audioCodec) {
    await encodeAudio(audio, audioCodec, (chunk, meta) => muxer.addAudioChunk(chunk, meta))
  }

  let encodeError: Error | null = null
  const encoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (e) => (encodeError = e),
  })
  encoder.configure({ codec, width, height, bitrate, framerate: fps, latencyMode: "quality" })
  const frameUs = Math.round(1_000_000 / fps)
  for (let i = 0; i < frames; i++) {
    if (encodeError) throw encodeError
    await drawFrame(i)
    const frame = new VideoFrame(canvas, { timestamp: i * frameUs, duration: frameUs })
    encoder.encode(frame, { keyFrame: i % (fps * 2) === 0 })
    frame.close()
    opts.onProgress?.((i + 1) / frames)
    while (encoder.encodeQueueSize > 8) await tick()
  }
  await encoder.flush()
  encoder.close()
  if (encodeError) throw encodeError
  muxer.finalize()
  const buffer = (muxer.target as { buffer: ArrayBuffer }).buffer
  return { blob: new Blob([buffer], { type: isMp4 ? "video/mp4" : "video/webm" }), ext: isMp4 ? "mp4" : "webm", note }
}

/** Encodes a mixed soundtrack buffer into muxer-ready chunks. */
async function encodeAudio(
  audio: AudioBuffer,
  codec: "aac" | "opus",
  onChunk: (chunk: EncodedAudioChunk, meta?: EncodedAudioChunkMetadata) => void,
) {
  let encodeError: Error | null = null
  const encoder = new AudioEncoder({
    output: onChunk,
    error: (e) => (encodeError = e),
  })
  encoder.configure({
    codec: codec === "aac" ? "mp4a.40.2" : "opus",
    sampleRate: audio.sampleRate,
    numberOfChannels: audio.numberOfChannels,
    bitrate: 160_000,
  })
  const channels = audio.numberOfChannels
  const chunkFrames = 1024
  for (let at = 0; at < audio.length; at += chunkFrames) {
    const n = Math.min(chunkFrames, audio.length - at)
    const planar = new Float32Array(n * channels)
    for (let c = 0; c < channels; c++) {
      planar.set(audio.getChannelData(c).subarray(at, at + n), c * n)
    }
    const data = new AudioData({
      format: "f32-planar",
      sampleRate: audio.sampleRate,
      numberOfFrames: n,
      numberOfChannels: channels,
      timestamp: Math.round((at / audio.sampleRate) * 1_000_000),
      data: planar,
    })
    encoder.encode(data)
    data.close()
    if (encodeError) throw encodeError
  }
  await encoder.flush()
  encoder.close()
  if (encodeError) throw encodeError
}

/**
 * The fallback where WebCodecs is missing: record the canvas as it
 * plays, in real time. The file is whatever the browser records —
 * WebM in most, MP4 in Safari — and the note says which.
 */
async function recordCanvas(
  canvas: HTMLCanvasElement,
  drawFrame: (i: number) => Promise<void>,
  frames: number,
  fps: number,
  opts: MotionExportOptions,
  audio: AudioBuffer | null,
): Promise<{ blob: Blob; ext: string; note?: string }> {
  const wanted = opts.format === "mp4" ? ["video/mp4", "video/webm"] : ["video/webm", "video/mp4"]
  const mimeType = wanted.find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m))
  if (!mimeType) throw new Error("This browser cannot encode video. GIF, APNG and WebP still work.")
  const stream = canvas.captureStream(0)
  const track = stream.getVideoTracks()[0] as CanvasCaptureMediaStreamTrack
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: Math.round(canvas.width * canvas.height * fps * 0.15) })
  const chunks: Blob[] = []
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  const done = new Promise<void>((resolve) => (recorder.onstop = () => resolve()))
  recorder.start(250)
  const frameMs = 1000 / fps
  for (let i = 0; i < frames; i++) {
    const at = performance.now()
    await drawFrame(i)
    track.requestFrame()
    opts.onProgress?.((i + 1) / frames)
    const wait = frameMs - (performance.now() - at)
    if (wait > 0) await new Promise((r) => setTimeout(r, wait))
  }
  recorder.stop()
  await done
  const ext = mimeType.includes("mp4") ? "mp4" : "webm"
  const note =
    ext !== opts.format
      ? `This browser records ${ext.toUpperCase()} instead of ${opts.format.toUpperCase()}, in real time.`
      : "Recorded in real time, because this browser has no video encoder."
  return { blob: new Blob(chunks, { type: mimeType }), ext, note: audio ? `${note} The sound was left out.` : note }
}
