"use client"

import { Maximize } from "lucide-react"
import { useEffect, useEffectEvent, useRef, useState, type Ref } from "react"
import { DesignCanvas } from "@/components/DesignCanvas"
import type { Design } from "@/lib/design"
import { findElement, newElement, rotatedBounds, updateElement } from "@/lib/elements"
import { BASE_WIDTH, baseHeight, formatOf } from "@/lib/formats"
import { imageToDataUrl } from "@/lib/images"
import { measureTemplateLayers } from "@/lib/layers"
import { useEditor } from "@/lib/editor"
import { useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import { useEditHooks } from "./CanvasEditor"
import { CanvasOverlays } from "./CanvasOverlays"
import { cx } from "./ui"

// The marquee drag lives outside React state while it runs (like the
// drag session in ElementHandles): the pointer handlers write it
// directly, and only the drawn rect re-renders.
let marqueeSession: { x0: number; y0: number } | null = null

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
  const [marquee, setMarquee] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null)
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

  // Dropping an image file swaps the image under the pointer: a free
  // image element, the design's photo, or an empty page, which gains a
  // new image element at the drop point. The target is outlined while
  // the file hovers it.
  const dropTarget = useRef<HTMLElement | null>(null)
  const markDrop = (node: HTMLElement | null) => {
    if (dropTarget.current === node) return
    dropTarget.current?.removeAttribute("data-drop")
    dropTarget.current = node
    node?.setAttribute("data-drop", "")
  }
  useEffect(() => {
    const overDesk = (e: DragEvent) => {
      const t = e.target as HTMLElement | null
      return t?.closest?.(".desk") ? t : null
    }
    const onDragOver = (e: DragEvent) => {
      const t = overDesk(e)
      if (!t || ![...(e.dataTransfer?.types ?? [])].includes("Files")) {
        markDrop(null)
        return
      }
      e.preventDefault()
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy"
      const node = t.closest?.("[data-el-id], [data-k='photo']") as HTMLElement | null
      const el = node?.dataset.elId ? findElement(useStudio.getState().design.elements, node.dataset.elId) : null
      markDrop(node && (el?.type === "image" || node.dataset.k === "photo") ? node : null)
    }
    const onDrop = async (e: DragEvent) => {
      const t = overDesk(e)
      markDrop(null)
      if (!t) return
      const f = [...(e.dataTransfer?.files ?? [])].find((x) => x.type.startsWith("image/"))
      if (!f) {
        if ([...(e.dataTransfer?.types ?? [])].includes("Files")) toast("Drop an image file")
        return
      }
      e.preventDefault()
      const src = await imageToDataUrl(f)
      const state = useStudio.getState()
      const node = t.closest?.("[data-el-id], [data-k='photo']") as HTMLElement | null
      const el = node?.dataset.elId ? findElement(state.design.elements, node.dataset.elId) : null
      if (node?.dataset.k === "photo" || el?.photo) {
        state.update((d) => {
          Object.assign(d.content.photo, { src, x: 50, y: 35, zoom: 1 })
        }, "photo.src")
        toast("Photo updated", { tone: "success" })
        return
      }
      if (el?.type === "image") {
        state.update((d) => {
          d.elements = updateElement(d.elements, el.id, (e) => ({ ...e, src, crop: { x: 50, y: 50, zoom: 1 } }))
        }, `el-src:${el.id}`)
        toast("Image swapped", { tone: "success" })
        return
      }
      const fit = document.querySelector(".desk .pl-fit")?.getBoundingClientRect()
      if (!fit) return
      const pageH = baseHeight(formatOf(state.design))
      const lx = ((e.clientX - fit.left) * BASE_WIDTH) / fit.width
      const ly = ((e.clientY - fit.top) * pageH) / fit.height
      const img = newElement("image", {
        x: Math.round(Math.min(Math.max(lx - 180, 0), BASE_WIDTH - 360)),
        y: Math.round(Math.min(Math.max(ly - 135, 0), pageH - 270)),
      })
      img.src = src
      state.update((d) => {
        d.elements = [...d.elements, img]
      }, "add:image")
      useEditor.getState().select(`el:${img.id}`, "element")
      toast("Image added", { tone: "success" })
    }
    const onDragLeave = () => markDrop(null)
    window.addEventListener("dragover", onDragOver)
    window.addEventListener("dragleave", onDragLeave)
    window.addEventListener("drop", onDrop)
    return () => {
      window.removeEventListener("dragover", onDragOver)
      window.removeEventListener("dragleave", onDragLeave)
      window.removeEventListener("drop", onDrop)
    }
  }, [])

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

  // Two-finger pinch on touch screens: zooms the desk, and rotates
  // the selected free elements by the turn of the two fingers.
  // These listen on the window in the capture phase, not on the desk:
  // a press on an element stops propagation in React, so the desk's
  // own handlers never see it, while capture listeners always do.
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ d: number; scale: number; angle: number; rotations: { id: string; rotation: number }[] } | null>(null)
  const dist = () => {
    const [a, b] = [...pointers.current.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  const angle = () => {
    const [a, b] = [...pointers.current.values()]
    return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
  }
  // The rotation each selected top-level free element starts the
  // pinch at, so the turn is always measured from the gesture start.
  const captureRotations = () => {
    const design = useStudio.getState().design
    return useEditor
      .getState()
      .multi.filter((k) => k.startsWith("el:"))
      .map((k) => k.slice(3))
      .filter((id) => design.elements.some((e) => e.id === id))
      .map((id) => ({ id, rotation: findElement(design.elements, id)?.rotation ?? 0 }))
  }

  // A touch press held still on a free element opens its menu, like
  // a right-click: the menu already knows how to open from a
  // contextmenu event, so the press fires one at the finger.
  const longPress = useRef<{ x: number; y: number; timer: number } | null>(null)
  const cancelLongPress = () => {
    if (longPress.current) {
      window.clearTimeout(longPress.current.timer)
      longPress.current = null
    }
  }

  const onTouchDown = useEffectEvent((e: PointerEvent) => {
    if (e.pointerType !== "touch") return
    if (!(e.target as HTMLElement).closest?.(".desk")) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      // A second finger starts a pinch: the held press is over,
      // and the turn of the two fingers rotates the selection.
      cancelLongPress()
      pinch.current = { d: dist(), scale, angle: angle(), rotations: captureRotations() }
      return
    }
    const node = (e.target as HTMLElement).closest?.("[data-el-id]") as HTMLElement | null
    if (node) {
      const x = e.clientX
      const y = e.clientY
      longPress.current = {
        x,
        y,
        timer: window.setTimeout(() => {
          longPress.current = null
          node.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: x, clientY: y }))
        }, 500),
      }
    }
  })

  const onTouchMove = useEffectEvent((e: PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return
    if (longPress.current && Math.hypot(e.clientX - longPress.current.x, e.clientY - longPress.current.y) > 10) cancelLongPress()
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pinch.current && pointers.current.size === 2) {
      onZoom(pinch.current.scale * (dist() / pinch.current.d))
      // The turn, unwrapped so crossing the -180/180 line does not
      // snap the element back. One undo step for the whole turn.
      const delta = ((angle() - pinch.current.angle + 540) % 360) - 180
      const rots = pinch.current.rotations
      if (rots.length && Math.abs(delta) > 0.5) {
        useStudio.getState().update((d) => {
          for (const r of rots) {
            d.elements = updateElement(d.elements, r.id, (el) => ({ ...el, rotation: Math.round((r.rotation + delta) * 10) / 10 || undefined }))
          }
        }, "touch-rotate")
      }
    }
  })

  const onTouchUp = useEffectEvent((e: PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return
    cancelLongPress()
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
  })

  useEffect(() => {
    window.addEventListener("pointerdown", onTouchDown, true)
    window.addEventListener("pointermove", onTouchMove, true)
    window.addEventListener("pointerup", onTouchUp, true)
    window.addEventListener("pointercancel", onTouchUp, true)
    return () => {
      window.removeEventListener("pointerdown", onTouchDown, true)
      window.removeEventListener("pointermove", onTouchMove, true)
      window.removeEventListener("pointerup", onTouchUp, true)
      window.removeEventListener("pointercancel", onTouchUp, true)
    }
    // The touch handlers are effect events: stable, and always fresh.
  }, [])

  /** Selects what the marquee covers, live as it grows: free elements by their own box, template slots by measurement. */
  const selectIntersecting = (r: { x0: number; y0: number; x1: number; y1: number }) => {
    const fit = document.querySelector(".desk .pl-fit")
    if (!fit) return
    const f = fit.getBoundingClientRect()
    const k = f.width > 0 ? BASE_WIDTH / f.width : 0
    if (!k) return
    const lx = (Math.min(r.x0, r.x1) - f.left) * k
    const ly = (Math.min(r.y0, r.y1) - f.top) * k
    const lw = Math.abs(r.x1 - r.x0) * k
    const lh = Math.abs(r.y1 - r.y0) * k
    const hits = (bx: number, by: number, bw: number, bh: number) => bx < lx + lw && bx + bw > lx && by < ly + lh && by + bh > ly
    const keys: string[] = []
    for (const el of design.elements) {
      const b = rotatedBounds(el)
      if (hits(b.x, b.y, b.w, b.h)) keys.push(`el:${el.id}`)
    }
    for (const s of measureTemplateLayers(design)) {
      if (s.rect && hits(s.rect.x, s.rect.y, s.rect.w, s.rect.h)) keys.push(s.key)
    }
    const cur = useEditor.getState().multi
    if (cur.length !== keys.length || cur.some((c, i) => c !== keys[i])) useEditor.getState().selectMany(keys)
  }

  return (
    <div
      ref={box}
      onMouseDown={(e) => {
        // Chrome puts the caret in the nearest editable text when you press
        // empty space beside it. Only a press on the text itself may edit it.
        const target = e.target as HTMLElement
        if (!target.closest("[data-k], [data-el-id], [data-ruler], [data-guide], [data-view], button, input, textarea, select, a")) e.preventDefault()
      }}
      onPointerDown={(e) => {
        // A drag on empty page starts a marquee; a click without movement
        // still clears, on release. Anything else keeps the old behaviour:
        // a press outside any editable element clears the selection.
        const target = e.target as HTMLElement
        if (
          e.pointerType !== "touch" &&
          e.button === 0 &&
          target.closest(".pl-fit") &&
          !target.closest("[data-k], [data-el-id], button, input, textarea, select, a")
        ) {
          marqueeSession = { x0: e.clientX, y0: e.clientY }
          setMarquee({ x0: e.clientX, y0: e.clientY, x1: e.clientX, y1: e.clientY })
          e.currentTarget.setPointerCapture(e.pointerId)
          return
        }
        if (!target.closest("[data-k], [data-el-id], [data-ruler], [data-guide], [data-view]") && useEditor.getState().selected) {
          ;(document.activeElement as HTMLElement | null)?.blur?.()
          useEditor.getState().select(null)
        }
      }}
      onPointerMove={(e) => {
        if (marqueeSession) {
          const r = { x0: marqueeSession.x0, y0: marqueeSession.y0, x1: e.clientX, y1: e.clientY }
          setMarquee(r)
          selectIntersecting(r)
        }
      }}
      onPointerUp={(e) => {
        if (marqueeSession) {
          const r = { x0: marqueeSession.x0, y0: marqueeSession.y0, x1: e.clientX, y1: e.clientY }
          marqueeSession = null
          setMarquee(null)
          if (Math.abs(r.x1 - r.x0) < 4 && Math.abs(r.y1 - r.y0) < 4) {
            ;(document.activeElement as HTMLElement | null)?.blur?.()
            useEditor.getState().select(null)
          }
        }
      }}
      onPointerCancel={() => {
        if (marqueeSession) {
          marqueeSession = null
          setMarquee(null)
        }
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
      <CanvasOverlays design={design} />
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
      {marquee && (
        <div
          data-marquee
          aria-hidden
          className="pointer-events-none fixed z-50 rounded-[2px] border border-dashed border-volt bg-volt/15"
          style={{
            left: Math.min(marquee.x0, marquee.x1),
            top: Math.min(marquee.y0, marquee.y1),
            width: Math.abs(marquee.x1 - marquee.x0),
            height: Math.abs(marquee.y1 - marquee.y0),
          }}
        />
      )}
    </div>
  )
}
