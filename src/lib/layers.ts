import { useEffect, useState } from "react"
import type { Design } from "./design"
import { pathLabel } from "./editor"
import { BASE_WIDTH } from "./formats"

/** One editable slot of the template, measured from the rendered canvas. */
export type TemplateLayer = {
  /** The content path ("headline.lead") or "photo". */
  key: string
  label: string
  kind: "text" | "photo"
  /** Layout px at BASE_WIDTH, or null when the slot is hidden and has no box. */
  rect: { x: number; y: number; w: number; h: number } | null
  hidden: boolean
}

/**
 * The template's editable slots, measured from the rendered page. The
 * template lays its slots out in flow, so their boxes only exist in the
 * DOM: every [data-k] node inside the stage is measured against the fit
 * box and converted to layout pixels, which is the same space the
 * free-form tree lives in. Free elements are excluded: they sit inside
 * [data-elements] and carry their own geometry. A hidden slot leaves no
 * node behind, so those come from the overrides and the section list
 * instead, with no box, and sort last so they can be found and shown
 * again from the panel.
 */
export function measureTemplateLayers(design: Design): TemplateLayer[] {
  const seen = new Set<string>()
  const layers: TemplateLayer[] = []
  const fit = document.querySelector(".desk .pl-fit")
  if (fit) {
    const f = fit.getBoundingClientRect()
    const k = f.width > 0 ? BASE_WIDTH / f.width : 0
    for (const node of Array.from(document.querySelectorAll(".desk [data-k]"))) {
      const el = node as HTMLElement
      if (el.closest("[data-elements]")) continue
      const key = el.dataset.k
      if (!key || key.startsWith("el:") || seen.has(key)) continue
      seen.add(key)
      const r = el.getBoundingClientRect()
      layers.push({
        key,
        label: pathLabel(key),
        kind: key === "photo" ? "photo" : "text",
        rect: k
          ? {
              x: Math.round((r.left - f.left) * k),
              y: Math.round((r.top - f.top) * k),
              w: Math.round(r.width * k),
              h: Math.round(r.height * k),
            }
          : null,
        hidden: false,
      })
    }
  }
  for (const [key, o] of Object.entries(design.overrides ?? {})) {
    if (o?.hidden && !seen.has(key)) {
      seen.add(key)
      layers.push({ key, label: pathLabel(key), kind: key === "photo" ? "photo" : "text", rect: null, hidden: true })
    }
  }
  // The photo is hidden through the section list, not an override.
  if (design.hidden.includes("photo") && !seen.has("photo")) {
    layers.push({ key: "photo", label: "Photo", kind: "photo", rect: null, hidden: true })
  }
  // Reading order: top to bottom, then left to right. Unmeasurable rows last.
  layers.sort((a, b) => {
    if (!a.rect && !b.rect) return 0
    if (!a.rect) return 1
    if (!b.rect) return -1
    return a.rect.y - b.rect.y || a.rect.x - b.rect.x
  })
  return layers
}

/** The template's layers, re-measured when the design changes, the page is resized, or fonts finish loading. */
export function useTemplateLayers(design: Design): TemplateLayer[] {
  const [layers, setLayers] = useState<TemplateLayer[]>([])
  useEffect(() => {
    let alive = true
    const measure = () => {
      if (alive) setLayers(measureTemplateLayers(design))
    }
    measure()
    const fit = document.querySelector(".desk .pl-fit")
    const ro = fit ? new ResizeObserver(measure) : null
    if (fit) ro?.observe(fit)
    document.fonts.addEventListener("loadingdone", measure)
    return () => {
      alive = false
      ro?.disconnect()
      document.fonts.removeEventListener("loadingdone", measure)
    }
  }, [design])
  return layers
}
