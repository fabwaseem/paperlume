"use client"

import { memo, useEffect, useLayoutEffect, useRef, type CSSProperties, type Ref } from "react"
import type { Design } from "@/lib/design"
import { flattenElements } from "@/lib/elements"
import { ensureFont, fontStack } from "@/lib/fonts"
import { aspect, BASE_WIDTH, baseHeight, formatOf } from "@/lib/formats"
import { DesignProvider, onColor, type Density, type EditHooks } from "@/templates/kit"
import { getTemplate } from "@/templates/registry"
import { KIND_ASPECT } from "@/templates/types"
import { ElementLayer } from "./ElementNode"

/**
 * Where the layout sits on the page. Inside the template's shape range it
 * fills the page; outside it, it keeps the nearest shape it was built for and
 * is centred, scaled to fit.
 */
export function layoutBox(design: Design) {
  const format = formatOf(design)
  const height = baseHeight(format)
  const t = getTemplate(design.templateId)
  const [min, max] = t.aspect ?? KIND_ASPECT[t.kind]
  const a = aspect(format)
  const boxAspect = Math.min(max, Math.max(min, a))
  const boxHeight = Math.round(BASE_WIDTH * boxAspect)
  const scale = Math.min(1, height / boxHeight)
  return { height, boxHeight, boxAspect, scale, letterbox: boxAspect !== a }
}

/** CSS variables and data attributes that carry a design's style into any template. */
export function designAttrs(design: Design) {
  const s = design.style
  const format = formatOf(design)
  const height = baseHeight(format)
  const vars = {
    "--accent": s.accent,
    "--accent-2": s.accent2,
    "--on-accent": onColor(s.accent),
    "--on-accent-2": onColor(s.accent2),
    "--paper": s.paper,
    "--ink": s.ink,
    "--on-paper-muted": `color-mix(in srgb, ${s.ink} 62%, ${s.paper})`,
    "--font-heading": fontStack(s.headingFont),
    "--font-body": fontStack(s.bodyFont),
    "--hs": String(s.headingScale),
    "--r": String(s.roundness),
    "--hw": s.headingWeight ? String(s.headingWeight) : undefined,
    "--tracking": s.tracking != null ? `${s.tracking}em` : undefined,
    width: BASE_WIDTH,
    height,
  } as CSSProperties
  const a = layoutBox(design).boxAspect
  const density: Density = a < 0.75 ? "wide" : a < 1.15 ? "compact" : "full"
  return {
    height,
    density,
    props: {
      className: "design",
      "data-density": density,
      style: vars,
      "data-template": design.templateId,
      "data-hw": s.headingWeight ? "" : undefined,
      "data-tracking": s.tracking != null ? "" : undefined,
      "data-upper": s.uppercase ? "" : undefined,
      "data-flat": s.shadows ? undefined : "",
      "data-texture": s.texture === "none" ? undefined : s.texture,
      "data-glow": s.glow === "none" ? undefined : s.glow,
      "data-bg": s.background === "template" ? undefined : s.background,
      "data-photo-shape": s.photoShape === "template" ? undefined : s.photoShape,
      "data-photo-ring": s.photoRing ? "" : undefined,
      "data-squircle": s.squircle ? "" : undefined,
    },
  }
}

/**
 * One design at layout size (BASE_WIDTH wide). The editor scales a wrapper
 * around it; export renders this element itself at the chosen size.
 */
export const DesignCanvas = memo(function DesignCanvas({
  design,
  ref,
  loadFonts = true,
  edit,
}: {
  design: Design
  ref?: Ref<HTMLDivElement>
  /** Only on the editor's stage: makes text editable and elements selectable. */
  edit?: EditHooks
  /** Thumbnails skip this: at that size a fallback font looks the same, and it saves a download per template. */
  loadFonts?: boolean
}) {
  const { headingFont, bodyFont } = design.style
  useEffect(() => {
    if (!loadFonts) return
    void ensureFont(headingFont)
    void ensureFont(bodyFont)
  }, [headingFont, bodyFont, loadFonts])

  // Fonts picked for single elements on the canvas.
  const elementFonts = [
    ...Object.values(design.overrides ?? {}).map((o) => o.font),
    ...flattenElements(design.elements).map((el) => el.style?.font),
  ]
    .filter(Boolean)
    .join()
  useEffect(() => {
    if (!loadFonts || !elementFonts) return
    for (const f of elementFonts.split(",")) void ensureFont(f)
  }, [elementFonts, loadFonts])

  const { Component } = getTemplate(design.templateId)
  const { density, props } = designAttrs(design)
  const { boxHeight, scale: boxScale, letterbox } = layoutBox(design)
  const fit = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)

  /*
   * Auto-fit: when a template's content is taller (or wider) than the page,
   * lay it out on a proportionally bigger page and scale it back with zoom.
   * Done on the DOM before paint, so there is no flicker and no re-render.
   */
  useLayoutEffect(() => {
    const el = fit.current
    if (!el) return
    const run = () => {
      el.style.removeProperty("zoom")
      el.style.width = "100%"
      el.style.height = "100%"
      let scale = 1
      for (let i = 0; i < 6; i++) {
        const page = el.firstElementChild as HTMLElement | null
        if (!page || !page.clientHeight) return
        const need = Math.max(page.scrollHeight / page.clientHeight, page.scrollWidth / page.clientWidth, contentNeed(page))
        if (need <= 1.003) break
        scale = Math.max(0.25, (scale / need) * 0.995)
        el.style.zoom = String(scale)
        el.style.width = `${BASE_WIDTH / scale}px`
        el.style.height = `${boxHeight / scale}px`
      }
      el.dataset.fit = scale.toFixed(3)
      // Letterboxed: the page around the layout takes the layout's own background.
      const outer = root.current
      const page = el.firstElementChild as HTMLElement | null
      if (outer && page) {
        const cs = getComputedStyle(page)
        outer.style.backgroundColor = letterbox ? (cs.backgroundColor === "rgba(0, 0, 0, 0)" ? "var(--paper)" : cs.backgroundColor) : ""
        outer.style.backgroundImage = letterbox ? cs.backgroundImage : ""
      }
    }
    run()
    document.fonts.addEventListener("loadingdone", run)
    const imgs = Array.from(el.querySelectorAll("img"))
    imgs.forEach((img) => img.addEventListener("load", run))
    return () => {
      document.fonts.removeEventListener("loadingdone", run)
      imgs.forEach((img) => img.removeEventListener("load", run))
    }
  }, [design, boxHeight, letterbox])

  return (
    <div ref={ref} {...props}>
      <div ref={root} className="pl-box" style={{ display: "grid", placeItems: "center", width: "100%", height: "100%", backgroundSize: "cover" }}>
        <div style={{ width: BASE_WIDTH, height: boxHeight, zoom: boxScale === 1 ? undefined : boxScale, flex: "none" }}>
          <div ref={fit} className="pl-fit" style={{ width: "100%", height: "100%", position: "relative" }}>
            <DesignProvider value={{ design, density, height: boxHeight, edit }}>
              {Component ? (
                <Component />
              ) : (
                // A tree template has no component: the page is its own
                // surface, and its elements already live in the design.
                <div data-surface style={{ position: "absolute", inset: 0, background: "var(--paper)" }} />
              )}
              {/* Inside the provider: free elements can use the design context, like the QR code does. */}
              <ElementLayer design={design} edit={edit} />
            </DesignProvider>
          </div>
        </div>
      </div>
    </div>
  )
})

/**
 * How much taller the page needs to be so its in-flow content keeps its
 * bottom padding. scrollHeight misses this: when flex children overflow,
 * the padding is silently eaten and the last block touches the edge.
 */
function contentNeed(page: HTMLElement) {
  const box = page.getBoundingClientRect()
  if (!box.height) return 1
  const cs = getComputedStyle(page)
  const k = box.height / page.clientHeight
  let bottom = 0
  for (const child of Array.from(page.children) as HTMLElement[]) {
    const pos = getComputedStyle(child).position
    if (pos === "absolute" || pos === "fixed") continue
    const r = child.getBoundingClientRect()
    if (r.height) bottom = Math.max(bottom, r.bottom - box.top)
  }
  const needed = bottom + parseFloat(cs.paddingBottom) * k
  return needed / box.height
}
