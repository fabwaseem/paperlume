"use client"

/**
 * Animated stickers (Stage 7) run on Lottie, canvas renderer, loaded
 * on demand so the first-load budget holds. The same player drives
 * the editing canvas, the panel's sticker grid, the motion scene's
 * per-frame drawing and cover stills.
 */

export type LottieAnimation = {
  totalFrames: number
  frameRate: number
  goToAndStop: (frame: number, isFrame?: boolean) => void
  setSpeed: (speed: number) => void
  play: () => void
  pause: () => void
  destroy: () => void
  addEventListener: (event: string, cb: () => void) => void
}

type LottiePlayer = {
  loadAnimation: (params: {
    container?: HTMLElement
    renderer: "canvas"
    loop: boolean
    autoplay: boolean
    animationData: unknown
    rendererSettings?: { context?: CanvasRenderingContext2D; preserveAspectRatio?: string; clearCanvas?: boolean }
  }) => LottieAnimation
}

let playerPromise: Promise<LottiePlayer> | null = null

/** The Lottie player, fetched once when a sticker first appears. */
export function loadLottie(): Promise<LottiePlayer> {
  playerPromise ??= import("lottie-web/build/player/lottie_canvas").then(
    (m) => (m as { default?: LottiePlayer }).default ?? (m as unknown as LottiePlayer),
  )
  return playerPromise
}

/** A playing sticker inside a container element. */
export async function playSticker(
  container: HTMLElement,
  data: unknown,
  opts: { loop?: boolean; speed?: number } = {},
): Promise<LottieAnimation> {
  const lottie = await loadLottie()
  const anim = lottie.loadAnimation({
    container,
    renderer: "canvas",
    loop: opts.loop !== false,
    autoplay: true,
    // Lottie mutates the data it is given; the design keeps its own copy.
    animationData: structuredClone(data),
    rendererSettings: { preserveAspectRatio: "xMidYMid meet" },
  })
  if (opts.speed) anim.setSpeed(opts.speed)
  return anim
}

/**
 * A sticker bound to a canvas the scene draws from: seek it to a page
 * time and the canvas holds that frame.
 */
export async function stickerCanvas(
  data: unknown,
  width: number,
  height: number,
): Promise<{ canvas: HTMLCanvasElement; anim: LottieAnimation; duration: number }> {
  const lottie = await loadLottie()
  const canvas = Object.assign(document.createElement("canvas"), { width, height })
  const anim = lottie.loadAnimation({
    renderer: "canvas",
    loop: false,
    autoplay: false,
    animationData: structuredClone(data),
    rendererSettings: { context: canvas.getContext("2d")!, preserveAspectRatio: "xMidYMid meet", clearCanvas: true },
  })
  const duration = anim.frameRate > 0 ? anim.totalFrames / anim.frameRate : 2
  anim.goToAndStop(0, true)
  return { canvas, anim, duration }
}

/** Where in a sticker's loop a page time lands, as a frame number. */
export function stickerFrameAt(duration: number, totalFrames: number, speed: number, loop: boolean, pageTime: number): number {
  const t = pageTime * (speed || 1)
  const at = loop ? t % duration : Math.min(t, Math.max(0, duration - 0.001))
  return Math.min(totalFrames - 1, Math.max(0, Math.floor((at / duration) * totalFrames)))
}

/** A still from part-way through the sticker, for thumbnails and still exports. */
export async function stickerCover(data: unknown): Promise<string> {
  const { canvas, anim, duration } = await stickerCanvas(data, 480, 480)
  anim.goToAndStop(Math.floor(anim.totalFrames * 0.4), true)
  const cover = canvas.toDataURL("image/png")
  anim.destroy()
  void duration
  return cover
}

/** True when a parsed JSON file looks like a Lottie animation. */
export function isLottieData(data: unknown): boolean {
  if (!data || typeof data !== "object") return false
  const d = data as Record<string, unknown>
  return Array.isArray(d.layers) && typeof d.fr === "number" && typeof d.op === "number"
}
