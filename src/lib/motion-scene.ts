"use client"

import { withOffscreen } from "@/components/studio/offscreen"
import type { Design } from "./design"
import type { CanvasElement } from "./elements"
import { cleanClone, ready } from "./exporter"
import { BASE_WIDTH, baseHeight, formatOf } from "./formats"
import {
  DEFAULT_TRANSITION,
  DEFAULT_TRANSITION_DURATION,
  defaultPageDuration,
  enterState,
  pageAtTime,
  pageEnterState,
  storyTiming,
  transitionState,
  type ElementAnimation,
  type PageEnter,
  type TransitionKind,
} from "./motion"
import { pageCount, pageDesign } from "./pages"

/**
 * Turning a page into moving pictures. The page is rasterised once as
 * the settled design, once with every animated element hidden (the
 * base), and once per animated element with only that one hidden. The
 * difference between the settled page and the page without an element
 * is that element's own pixels, cut out with a feathered edge, so a
 * frame is just the base with each cutout drawn where its enter
 * animation puts it. The preview and every motion export composite
 * frames this way, so what plays is what exports.
 */

export type AnimatedRef = {
  /** "el:<id>" for a free element, a content path for a template slot. */
  key: string
  anim: ElementAnimation
}

/**
 * Everything on the page that enters: template slots first (they sit
 * under the free layer), then free elements in tree order. An animated
 * group's children ride with it, so they are not listed again. A slot
 * a free element is bound to belongs to the element, not the template.
 */
export function collectAnimated(design: Design): AnimatedRef[] {
  const bound = new Set<string>()
  const elements: AnimatedRef[] = []
  const walk = (list: CanvasElement[], ancestorAnimated: boolean) => {
    for (const el of list) {
      if (el.binding) bound.add(el.binding)
      if (el.hidden) continue
      const animated = !!el.animation && !ancestorAnimated
      if (animated) elements.push({ key: `el:${el.id}`, anim: el.animation! })
      if (el.children) walk(el.children, ancestorAnimated || animated)
    }
  }
  walk(design.elements, false)
  const slots: AnimatedRef[] = []
  for (const [path, o] of Object.entries(design.overrides ?? {})) {
    if (o.animation && !o.hidden && !bound.has(path)) slots.push({ key: path, anim: o.animation })
  }
  return [...slots, ...elements]
}

/** True when anything on the page moves: an element enter or a page enter. */
export const pageHasMotion = (design: Design) => !!design.motion?.enter || collectAnimated(design).length > 0

/** How long one page of a design plays: its set duration, or the default. */
export function pageDuration(design: Design): number {
  if (design.motion?.duration) return design.motion.duration
  return defaultPageDuration(
    collectAnimated(design).map((a) => a.anim),
    design.motion?.enter,
  )
}

export type SceneElement = {
  key: string
  anim: ElementAnimation
  /** The element's own pixels, cropped to its box plus room for shadows. */
  bitmap: HTMLCanvasElement
  /** Where the bitmap sits on the page, in output px. */
  x: number
  y: number
  /** Typewriter character boxes, in output px relative to the bitmap. */
  charRects?: { x: number; y: number; w: number; h: number }[]
}

export type PageScene = {
  width: number
  height: number
  /** Output px per layout px. */
  scale: number
  base: HTMLCanvasElement
  elements: SceneElement[]
  enter?: PageEnter
  /** Seconds the page plays. */
  duration: number
  /** Page ground colour, under any transparency. */
  paper: string
  /** Caret colour for the typewriter. */
  ink: string
}

/** Room around an element's box for its shadow and blur, in layout px. */
const PAD = 44

const makeCanvas = (w: number, h: number) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) })

/**
 * Builds one page's scene at an output width. The design is a single
 * page (see pageDesign); its motion settings ride on it.
 */
export async function buildPageScene(design: Design, width: number): Promise<PageScene> {
  const format = formatOf(design)
  const layoutH = baseHeight(format)
  const height = Math.round((width * layoutH) / BASE_WIDTH)
  const scale = width / BASE_WIDTH
  const animated = collectAnimated(design)
  const enter = design.motion?.enter
  const duration = pageDuration(design)

  return withOffscreen(design, async (node) => {
    await ready(node, design)
    const { domToCanvas } = await import("modern-screenshot")
    const rasterize = () =>
      domToCanvas(node, {
        width: BASE_WIDTH,
        height: layoutH,
        scale,
        font: { preferredFormat: "woff2" },
        onCloneEachNode: cleanClone,
      })

    const rootRect = node.getBoundingClientRect()
    const found = animated
      .map((ref) => {
        const el = ref.key.startsWith("el:")
          ? node.querySelector<HTMLElement>(`[data-el-id="${ref.key.slice(3)}"]`)
          : node.querySelector<HTMLElement>(`[data-k="${CSS.escape(ref.key)}"]`)
        return el ? { ...ref, el } : null
      })
      .filter((x): x is AnimatedRef & { el: HTMLElement } => !!x)

    // Boxes and character positions are measured on the settled page,
    // before anything is hidden.
    const boxes = found.map(({ el }) => {
      const r = el.getBoundingClientRect()
      const pad = PAD * scale
      const x = Math.max(0, Math.floor((r.left - rootRect.left) * scale - pad))
      const y = Math.max(0, Math.floor((r.top - rootRect.top) * scale - pad))
      const x2 = Math.min(width, Math.ceil((r.right - rootRect.left) * scale + pad))
      const y2 = Math.min(height, Math.ceil((r.bottom - rootRect.top) * scale + pad))
      return { x, y, w: Math.max(1, x2 - x), h: Math.max(1, y2 - y) }
    })
    const chars = found.map(({ anim, el }, i) =>
      anim.preset === "typewriter" ? measureChars(el, rootRect, scale, boxes[i].x, boxes[i].y) : undefined,
    )

    const settled = await rasterize()

    const hide = (els: HTMLElement[]) => {
      const prior = els.map((el) => el.style.visibility)
      els.forEach((el) => (el.style.visibility = "hidden"))
      return () => els.forEach((el, i) => (el.style.visibility = prior[i]))
    }

    let base: HTMLCanvasElement
    if (found.length === 0) {
      base = settled
    } else {
      const restore = hide(found.map((f) => f.el))
      try {
        base = await rasterize()
      } finally {
        restore()
      }
    }

    const elements: SceneElement[] = []
    for (let i = 0; i < found.length; i++) {
      const restore = hide([found[i].el])
      let without: HTMLCanvasElement
      try {
        without = await rasterize()
      } finally {
        restore()
      }
      elements.push({
        key: found[i].key,
        anim: found[i].anim,
        bitmap: cutout(settled, without, boxes[i]),
        x: boxes[i].x,
        y: boxes[i].y,
        charRects: chars[i]?.length ? chars[i] : undefined,
      })
    }

    return { width, height, scale, base, elements, enter, duration, paper: design.style.paper, ink: design.style.ink }
  })
}

/**
 * The element's own pixels: where the settled page and the page
 * without it differ. The edge is feathered over a few colour levels
 * and un-premultiplied against the background, so at rest the cutout
 * composites back to exactly the settled page.
 */
function cutout(settled: HTMLCanvasElement, without: HTMLCanvasElement, box: { x: number; y: number; w: number; h: number }) {
  const out = makeCanvas(box.w, box.h)
  const sctx = settled.getContext("2d", { willReadFrequently: true })!
  const wctx = without.getContext("2d", { willReadFrequently: true })!
  const s = sctx.getImageData(box.x, box.y, box.w, box.h)
  const b = wctx.getImageData(box.x, box.y, box.w, box.h)
  const o = new ImageData(box.w, box.h)
  const sd = s.data
  const bd = b.data
  const od = o.data
  for (let i = 0; i < sd.length; i += 4) {
    const d = Math.max(Math.abs(sd[i] - bd[i]), Math.abs(sd[i + 1] - bd[i + 1]), Math.abs(sd[i + 2] - bd[i + 2]), Math.abs(sd[i + 3] - bd[i + 3]))
    if (d === 0) continue
    const a = Math.min(1, d / 24)
    od[i + 3] = Math.round(a * 255)
    for (let c = 0; c < 3; c++) {
      const v = (sd[i + c] - (1 - a) * bd[i + c]) / a
      od[i + c] = Math.max(0, Math.min(255, Math.round(v)))
    }
  }
  out.getContext("2d")!.putImageData(o, 0, 0)
  return out
}

/** Character boxes for the typewriter reveal, measured on the live page. */
function measureChars(node: HTMLElement, rootRect: DOMRect, scale: number, originX: number, originY: number) {
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
  const texts: Text[] = []
  let total = 0
  let n: Node | null
  while ((n = walker.nextNode())) {
    texts.push(n as Text)
    total += (n.textContent ?? "").length
  }
  if (!total) return []
  // Long text types in small chunks, so measuring stays cheap.
  const step = Math.max(1, Math.ceil(total / 240))
  const range = document.createRange()
  const rects: { x: number; y: number; w: number; h: number }[] = []
  for (const text of texts) {
    const len = (text.textContent ?? "").length
    for (let i = 0; i < len; i += step) {
      range.setStart(text, i)
      range.setEnd(text, Math.min(len, i + step))
      const r = range.getBoundingClientRect()
      if (!r.width && !r.height) continue
      rects.push({
        x: (r.left - rootRect.left) * scale - originX,
        y: (r.top - rootRect.top) * scale - originY,
        w: r.width * scale,
        h: r.height * scale,
      })
    }
  }
  return rects
}

/** Draws one page at page time t onto a context sized to the scene. */
export function compositePage(ctx: CanvasRenderingContext2D, scene: PageScene, t: number, scratch?: HTMLCanvasElement) {
  const enter = pageEnterState(scene.enter, t)
  if (scene.enter && !enter.done) {
    // The page as a whole is still arriving: draw it aside, then place it.
    const aside = scratch && scratch.width === scene.width && scratch.height === scene.height ? scratch : makeCanvas(scene.width, scene.height)
    drawPage(aside.getContext("2d")!, scene, t)
    ctx.save()
    ctx.fillStyle = scene.paper
    ctx.fillRect(0, 0, scene.width, scene.height)
    ctx.globalAlpha = enter.opacity
    if (enter.reveal < 1) {
      ctx.beginPath()
      ctx.rect(0, 0, scene.width * enter.reveal, scene.height)
      ctx.clip()
    }
    const cx = scene.width / 2
    const cy = scene.height / 2
    ctx.translate(cx, cy + enter.dy * scene.scale)
    ctx.scale(enter.scale, enter.scale)
    ctx.translate(-cx, -cy)
    ctx.drawImage(aside, 0, 0)
    ctx.restore()
    return
  }
  drawPage(ctx, scene, t)
}

function drawPage(ctx: CanvasRenderingContext2D, scene: PageScene, t: number) {
  ctx.save()
  ctx.fillStyle = scene.paper
  ctx.fillRect(0, 0, scene.width, scene.height)
  ctx.drawImage(scene.base, 0, 0)
  for (const el of scene.elements) {
    const s = enterState(el.anim, t)
    if (s.opacity <= 0) continue
    const reveal = el.anim.preset === "typewriter" && !el.charRects ? s.chars : s.reveal
    if (reveal <= 0) continue
    ctx.save()
    if (reveal < 1) {
      ctx.beginPath()
      ctx.rect(el.x, el.y, el.bitmap.width * reveal, el.bitmap.height)
      ctx.clip()
    }
    if (el.charRects && s.chars < 1) {
      const shown = Math.floor(s.chars * el.charRects.length)
      ctx.beginPath()
      for (let i = 0; i < shown; i++) {
        const r = el.charRects[i]
        ctx.rect(el.x + r.x, el.y + r.y, r.w + 1, r.h)
      }
      ctx.clip()
    }
    ctx.globalAlpha = s.opacity
    const cx = el.x + el.bitmap.width / 2
    const cy = el.y + el.bitmap.height / 2
    ctx.translate(cx, cy + s.dy * scene.scale)
    if (s.scale !== 1) ctx.scale(s.scale, s.scale)
    ctx.translate(-cx, -cy)
    ctx.drawImage(el.bitmap, el.x, el.y)
    ctx.restore()

    // The typewriter caret, blinking at the typing point.
    if (el.charRects && !s.done && s.chars > 0 && t % 1 < 0.62) {
      const shown = Math.floor(s.chars * el.charRects.length)
      const at = shown > 0 ? el.charRects[shown - 1] : el.charRects[0]
      const caretX = el.x + at.x + (shown > 0 ? at.w : 0)
      ctx.save()
      ctx.fillStyle = scene.ink
      ctx.fillRect(caretX, el.y + at.y, Math.max(2, 3 * scene.scale), at.h)
      ctx.restore()
    }
  }
  ctx.restore()
}

/** Every page's scene, with the story's timing and transitions. */
export type StoryScene = {
  width: number
  height: number
  scale: number
  pages: PageScene[]
  durations: number[]
  starts: number[]
  total: number
  /** How each page arrives; index 0 never transitions. */
  transitions: { kind: TransitionKind; duration: number }[]
  paper: string
}

/** Builds every page's scene at an output width, in page order. */
export async function buildStoryScene(design: Design, width: number): Promise<StoryScene> {
  const count = pageCount(design)
  const pages: PageScene[] = []
  for (let i = 0; i < count; i++) {
    pages.push(await buildPageScene(pageDesign(design, i), width))
  }
  const durations = pages.map((p) => p.duration)
  const { starts, total } = storyTiming(durations)
  const transitions = pages.map((_, i) => {
    const motion = pageDesign(design, i).motion
    return {
      kind: i === 0 ? ("none" as TransitionKind) : (motion?.transition ?? DEFAULT_TRANSITION),
      duration: motion?.transitionDuration ?? DEFAULT_TRANSITION_DURATION,
    }
  })
  const first = pages[0]
  return { width: first.width, height: first.height, scale: first.scale, pages, durations, starts, total, transitions, paper: first.paper }
}

const sizedScratch = (scratch: HTMLCanvasElement | undefined, w: number, h: number) => {
  const c = scratch ?? makeCanvas(w, h)
  if (c.width !== w) c.width = w
  if (c.height !== h) c.height = h
  return c
}

/**
 * Draws the story at story time t. Inside a transition the outgoing
 * page keeps its own clock (its elements are settled by then) while
 * the incoming page starts its own, and the two are placed by the
 * transition state.
 */
export function compositeStory(
  ctx: CanvasRenderingContext2D,
  story: StoryScene,
  t: number,
  scratchA?: HTMLCanvasElement,
  scratchB?: HTMLCanvasElement,
) {
  const { index, local } = pageAtTime(story.durations, t)
  const transition = story.transitions[index]
  if (index === 0 || transition.kind === "none" || local >= transition.duration) {
    compositePage(ctx, story.pages[index], local, scratchA)
    return
  }
  const p = transition.duration <= 0 ? 1 : local / transition.duration
  const s = transitionState(transition.kind, p)
  const out = sizedScratch(scratchA, story.width, story.height)
  const into = sizedScratch(scratchB, story.width, story.height)
  compositePage(out.getContext("2d")!, story.pages[index - 1], story.durations[index - 1] + local)
  compositePage(into.getContext("2d")!, story.pages[index], local)

  ctx.save()
  ctx.fillStyle = story.paper
  ctx.fillRect(0, 0, story.width, story.height)
  ctx.globalAlpha = s.outOpacity
  ctx.drawImage(out, s.outDx * story.width, s.outDy * story.height)
  ctx.globalAlpha = s.inOpacity
  if (s.inReveal < 1) {
    ctx.beginPath()
    ctx.rect(0, 0, story.width * s.inReveal, story.height)
    ctx.clip()
  }
  ctx.drawImage(into, s.inDx * story.width, s.inDy * story.height)
  ctx.restore()
}
