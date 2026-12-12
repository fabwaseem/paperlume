"use client"

import { memo, useEffect, type CSSProperties, type Ref } from "react"
import type { Design } from "@/lib/design"
import { ensureFont, fontStack } from "@/lib/fonts"
import { aspect, BASE_WIDTH, baseHeight, formatOf } from "@/lib/formats"
import { DesignProvider, onColor, type Density } from "@/templates/kit"
import { getTemplate } from "@/templates/registry"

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
  const a = aspect(format)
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
}: {
  design: Design
  ref?: Ref<HTMLDivElement>
  /** Thumbnails skip this: at that size a fallback font looks the same, and it saves a download per template. */
  loadFonts?: boolean
}) {
  const { headingFont, bodyFont } = design.style
  useEffect(() => {
    if (!loadFonts) return
    void ensureFont(headingFont)
    void ensureFont(bodyFont)
  }, [headingFont, bodyFont, loadFonts])

  const { Component } = getTemplate(design.templateId)
  const { height, density, props } = designAttrs(design)

  return (
    <div ref={ref} {...props}>
      <DesignProvider value={{ design, density, height }}>
        <Component />
      </DesignProvider>
    </div>
  )
})
