"use client"

import { Check, RotateCcw } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { findElement, maskRadius, resolvePhoto, updateElement, type CanvasElement } from "@/lib/elements"
import { displayPhotoSrc } from "@/lib/design"
import { useEditor } from "@/lib/editor"
import { useCurrent, useStudio } from "@/lib/store"
import { PlaceholderArt } from "@/templates/kit"
import { Button, cx } from "./ui"

/**
 * Cropping an image on the canvas: drag the image to pan it inside
 * its frame, slide to zoom. The crop lives in local state while it
 * runs, so the canvas never re-renders mid-drag, and commits once
 * when the crop ends — on Done, on Escape, or on leaving, so a stray
 * click never loses the work.
 */

export type Crop = { x: number; y: number; zoom: number }

const clampCrop = (c: Crop): Crop => ({
  x: Math.min(100, Math.max(0, Math.round(c.x))),
  y: Math.min(100, Math.max(0, Math.round(c.y))),
  zoom: Math.min(3, Math.max(1, Math.round(c.zoom * 100) / 100)),
})

export function CropOverlay({ target, rect }: { target: string; rect: DOMRect }) {
  const design = useCurrent()
  const el: CanvasElement | null = target.startsWith("el:") ? findElement(design.elements, target.slice(3)) : null
  const isPhoto = target === "photo" || !!el?.photo
  // The crop starts where the image already sits, so opening it never jumps.
  const [initial] = useState<Crop>(() => {
    const p = isPhoto ? design.content.photo : resolvePhoto(el!, design)
    return { x: p.x, y: p.y, zoom: p.zoom }
  })
  const [crop, setCrop] = useState<Crop>(initial)
  const cropRef = useRef(crop)
  useEffect(() => {
    cropRef.current = crop
  })
  const committed = useRef(false)
  const drag = useRef<{ x: number; y: number; crop: Crop } | null>(null)

  const p = isPhoto ? design.content.photo : resolvePhoto(el!, design)
  const radius = isPhoto
    ? design.style.photoShape === "template"
      ? undefined
      : maskRadius(design.style.photoShape)
    : maskRadius(el?.mask)

  const commit = () => {
    if (committed.current) return
    committed.current = true
    const next = clampCrop(cropRef.current)
    const start = initial
    if (next.x === start.x && next.y === start.y && next.zoom === start.zoom) return
    if (isPhoto) {
      useStudio.getState().update((d) => {
        Object.assign(d.content.photo, next)
      }, "photo.crop")
    } else if (el) {
      useStudio.getState().update((d) => {
        d.elements = updateElement(d.elements, el.id, (e) => ({ ...e, crop: next }))
      }, `el-crop:${el.id}`)
    }
  }

  // Leaving the crop keeps the work: Done, Escape and a stray click
  // all end up here.
  useEffect(() => () => commit(), []) // eslint-disable-line react-hooks/exhaustive-deps

  const finish = () => {
    commit()
    useEditor.getState().setCropping(null)
  }

  // Escape ends the crop (keeping it); the toolbar's own Escape
  // handler stands aside while cropping, so this one decides.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      e.stopPropagation()
      finish()
    }
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
    // The finish closes over the crop through its ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onPointerDown = (e: React.PointerEvent) => {
    e.preventDefault()
    drag.current = { x: e.clientX, y: e.clientY, crop }
    const onMove = (ev: PointerEvent) => {
      const s = drag.current
      if (!s) return
      const dx = ((ev.clientX - s.x) / rect.width) * 100
      const dy = ((ev.clientY - s.y) / rect.height) * 100
      setCrop((prev) => ({
        ...prev,
        x: Math.min(100, Math.max(0, s.crop.x - dx / s.crop.zoom)),
        y: Math.min(100, Math.max(0, s.crop.y - dy / s.crop.zoom)),
      }))
    }
    const onUp = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      drag.current = null
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
  }

  const filter = `grayscale(${p.grayscale}) brightness(${p.brightness}) contrast(${p.contrast}) saturate(${p.saturate})`
  const transform = `scale(${crop.zoom}) ${p.flip ? "scaleX(-1)" : ""}`

  return (
    <div data-crop-overlay data-editor-ui className="fixed z-40" style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}>
      <div
        className="absolute inset-0 cursor-grab touch-none overflow-hidden active:cursor-grabbing"
        style={{ borderRadius: radius }}
        onPointerDown={onPointerDown}
      >
        {p.src ? (
          // eslint-disable-next-line @next/next/no-img-element -- exported with the DOM; next/image would route through a loader
          <img
            src={displayPhotoSrc(p)}
            alt=""
            draggable={false}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: `${crop.x}% ${crop.y}%`,
              transform,
              transformOrigin: `${crop.x}% ${crop.y}%`,
              filter,
            }}
          />
        ) : (
          <div style={{ position: "absolute", inset: 0, transform, transformOrigin: `${crop.x}% ${crop.y}%`, filter }}>
            <PlaceholderArt seed={p.seed} />
          </div>
        )}
      </div>
      {/* Focal point marker. */}
      <span
        aria-hidden
        className="round pointer-events-none absolute size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.4),0_4px_12px_rgb(0_0_0/0.4)]"
        style={{ left: `${crop.x}%`, top: `${crop.y}%` }}
      />
      {/* Zoom, reset and done, riding below the frame so the whole
          image stays draggable; above it when the frame sits at the
          bottom of the screen. */}
      <div
        className={cx(
          "absolute left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-card/95 p-1.5 text-fg shadow-pop ring-1 ring-hair backdrop-blur-xl",
          rect.bottom + 64 <= window.innerHeight ? "top-full mt-2" : "bottom-full mb-2",
        )}
      >
        <input
          type="range"
          min={1}
          max={3}
          step={0.01}
          value={crop.zoom}
          aria-label="Zoom"
          onChange={(e) => setCrop((prev) => ({ ...prev, zoom: Number(e.target.value) }))}
          className="w-32 accent-[var(--fg)]"
        />
        <span className="w-11 text-center font-mono text-[12px] tabular-nums text-fg-2">{Math.round(crop.zoom * 100)}%</span>
        <button
          type="button"
          aria-label="Reset crop"
          title="Reset crop"
          onClick={() => setCrop({ x: 50, y: 50, zoom: 1 })}
          className="press grid size-8 place-items-center rounded-full text-fg-2 transition-colors hover:bg-card-2 hover:text-fg"
        >
          <RotateCcw size={14} />
        </button>
        <Button size="sm" variant="volt" onClick={finish} className={cx("h-8")}>
          <Check size={14} /> Done
        </Button>
      </div>
    </div>
  )
}
