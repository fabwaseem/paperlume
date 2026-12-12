"use client"

import { useEffect, useRef, useState, type Ref } from "react"
import { DesignCanvas } from "@/components/DesignCanvas"
import type { Design } from "@/lib/design"
import { BASE_WIDTH, baseHeight, getFormat } from "@/lib/formats"

/** The desk: centres the design and scales it to fit or to the chosen zoom. */
export function Stage({
  design,
  zoom,
  onFit,
  canvasRef,
  onZoom,
}: {
  design: Design
  zoom: number | "fit"
  onFit: (scale: number) => void
  canvasRef: Ref<HTMLDivElement>
  onZoom: (z: number) => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const h = baseHeight(getFormat(design.format))

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const fit = size.w ? Math.min((size.w - 96) / BASE_WIDTH, (size.h - 96) / h) : 0.4
  const scale = zoom === "fit" ? Math.max(0.05, fit) : zoom

  useEffect(() => onFit(fit), [fit, onFit])

  // Ctrl/⌘ + wheel zooms the design, like other design tools.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      onZoom(Math.min(3, Math.max(0.1, scale * (e.deltaY < 0 ? 1.1 : 0.9))))
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [scale, onZoom])

  return (
    <div ref={box} className="desk scroll-thin relative min-h-0 min-w-0 flex-1 overflow-auto">
      <div className="grid min-h-full min-w-full place-items-center p-12" style={{ width: BASE_WIDTH * scale + 96, height: h * scale + 96 }}>
        <div
          className="relative shadow-[0_1px_2px_rgb(0_0_0/0.08),0_30px_70px_-30px_rgb(0_0_0/0.45)]"
          style={{ width: BASE_WIDTH * scale, height: h * scale }}
        >
          <div style={{ transform: `scale(${scale})`, transformOrigin: "0 0", width: BASE_WIDTH, height: h }}>
            <DesignCanvas design={design} ref={canvasRef} />
          </div>
        </div>
      </div>
    </div>
  )
}
