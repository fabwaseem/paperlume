"use client"

import { Maximize } from "lucide-react"
import { useEffect, useRef, useState, type Ref } from "react"
import { DesignCanvas } from "@/components/DesignCanvas"
import type { Design } from "@/lib/design"
import { BASE_WIDTH, baseHeight, formatOf } from "@/lib/formats"
import { useEditor } from "@/lib/editor"
import { useEditHooks } from "./CanvasEditor"
import { cx } from "./ui"

/**
 * The desk: centres the design and scales it to fit or to the chosen zoom.
 * Ctrl/⌘ + wheel and two-finger pinch zoom; double-click returns to fit.
 */
export function Stage({
  design,
  zoom,
  onFit,
  canvasRef,
  onZoom,
  onFitRequest,
  padding = 48,
}: {
  design: Design
  zoom: number | "fit"
  onFit: (scale: number) => void
  canvasRef: Ref<HTMLDivElement>
  onZoom: (z: number) => void
  onFitRequest: () => void
  padding?: number
}) {
  const box = useRef<HTMLDivElement>(null)
  const edit = useEditHooks()
  const [size, setSize] = useState({ w: 0, h: 0 })
  const h = baseHeight(formatOf(design))

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const fit = size.w ? Math.max(0.05, Math.min((size.w - padding * 2) / BASE_WIDTH, (size.h - padding * 2) / h)) : 0.3
  const scale = zoom === "fit" ? fit : zoom

  useEffect(() => onFit(fit), [fit, onFit])

  // Ctrl/⌘ + wheel (and trackpad pinch, which arrives as ctrl + wheel).
  useEffect(() => {
    const el = box.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      onZoom(scale * Math.exp(-e.deltaY * 0.01))
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [scale, onZoom])

  // Two-finger pinch on touch screens.
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ d: number; scale: number } | null>(null)
  const dist = () => {
    const [a, b] = [...pointers.current.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }

  return (
    <div
      ref={box}
      onMouseDown={(e) => {
        // Chrome puts the caret in the nearest editable text when you press
        // empty space beside it. Only a press on the text itself may edit it.
        const target = e.target as HTMLElement
        if (!target.closest("[data-k], [data-el-id], button, input, textarea, select, a")) e.preventDefault()
      }}
      onPointerDown={(e) => {
        // A press outside any editable element clears the selection.
        const target = e.target as HTMLElement
        if (!target.closest("[data-k], [data-el-id]") && useEditor.getState().selected) {
          ;(document.activeElement as HTMLElement | null)?.blur?.()
          useEditor.getState().select(null)
        }
        if (e.pointerType !== "touch") return
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
        if (pointers.current.size === 2) pinch.current = { d: dist(), scale }
      }}
      onPointerMove={(e) => {
        if (!pointers.current.has(e.pointerId)) return
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
        if (pinch.current && pointers.current.size === 2) onZoom(pinch.current.scale * (dist() / pinch.current.d))
      }}
      onPointerUp={(e) => {
        pointers.current.delete(e.pointerId)
        if (pointers.current.size < 2) pinch.current = null
      }}
      onPointerCancel={(e) => {
        pointers.current.delete(e.pointerId)
        pinch.current = null
      }}
      onDoubleClick={(e) => e.target === e.currentTarget && onFitRequest()}
      id="design-canvas"
      role="region"
      aria-label="Design canvas"
      tabIndex={-1}
      style={{ "--zoom": scale } as React.CSSProperties}
      className="desk pl-editing scroll-thin relative min-h-0 min-w-0 flex-1 overflow-auto [touch-action:pan_x_pan_y]"
    >
      <div
        className="grid min-h-full min-w-full place-items-center"
        style={{ width: BASE_WIDTH * scale + padding * 2, height: h * scale + padding * 2, padding }}
        onDoubleClick={(e) => e.target === e.currentTarget && onFitRequest()}
      >
        <div
          className="relative rounded-[2px] shadow-[0_1px_2px_rgb(0_0_0/0.08),0_30px_70px_-30px_rgb(0_0_0/0.45)]"
          style={{ width: BASE_WIDTH * scale, height: h * scale }}
        >
          <div
            style={{ transform: `scale(${scale})`, transformOrigin: "0 0", width: BASE_WIDTH, height: h }}
          >
            <DesignCanvas design={design} ref={canvasRef} edit={edit} />
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={onFitRequest}
        className={cx(
          "press sticky bottom-3 left-full mr-3 flex h-9 items-center gap-1.5 rounded-full bg-fg px-3.5 text-[12.5px] font-[700] text-bg shadow-[0_10px_24px_-10px_rgb(0_0_0/0.5)] transition-[opacity,translate] duration-300 ease-out-soft md:hidden",
          zoom === "fit" ? "pointer-events-none translate-y-3 opacity-0" : "opacity-100",
        )}
      >
        <Maximize size={13} /> Fit
      </button>
    </div>
  )
}
