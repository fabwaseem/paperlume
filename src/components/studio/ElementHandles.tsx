"use client"

import { RotateCw } from "lucide-react"
import { useEffect, useState } from "react"
import { findElement, scaleElements, updateElement, type CanvasElement } from "@/lib/elements"
import { useEditor } from "@/lib/editor"
import { BASE_WIDTH, baseHeight, formatOf } from "@/lib/formats"
import { snapAngle, snapEdge, snapMove, type Box, type Guide } from "@/lib/snap"
import { useCurrent, useStudio } from "@/lib/store"
import { find, useAnchorRect } from "./CanvasEditor"

/**
 * The free-form layer mode (Stage 2, Feature 2): a selected element gets
 * move, resize and rotate handles with snapping and smart guides.
 *
 * A drag writes straight to the element's DOM node while it runs, so the
 * canvas never re-renders mid-drag (the auto-fit pass runs on every
 * design change and would jank at pointer speed), and commits once to
 * the store on release, which is one undo step. Snapping is in layout
 * pixels; the threshold is screen pixels, so it feels the same at any
 * zoom. A click without movement is not a drag: the element just stays
 * selected, and a text element edits on a second click, like any
 * design tool.
 *
 * The drag session lives in state, mutated in place while it runs, so
 * the move never re-renders and the window listeners (keyed on the
 * session) always see the same object.
 */

const HANDLE = 10
const ROTATE_OFFSET = 28
const DRAG_THRESHOLD_PX = 3
const SNAP_SCREEN_PX = 6
const MIN_SIZE = 8

// The touch drag in progress, if any, and the touch pointers down:
// a second finger ends the first finger's drag, since the gesture
// becomes a pinch, not two drags. Plain module state, not refs: the
// refs lint rule traces through the helpers called from JSX, so a
// ref here would flag every handler that touches it.
let touchDrag: DragSession | null = null
const touchPointers = new Set<number>()

type ResizeHandle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"

type DragSession = {
  mode: "move" | "resize" | "rotate"
  id: string
  node: HTMLElement
  /** The pointer that owns this drag: other fingers never move it. */
  pointerId: number
  startClient: { x: number; y: number }
  /** Absolute layout box at drag start. */
  startAbs: Box
  /** The stored box at drag start (relative for children of a group). */
  startRel: Box
  /** Absolute layout position of the parent, or 0,0 for top-level elements. */
  parentAbs: { x: number; y: number }
  rotation: number
  flipH: boolean
  flipV: boolean
  handle?: ResizeHandle
  startAngle?: number
  centerScreen?: { x: number; y: number }
  /** Direct children with their start boxes, for scaling a group live. */
  children?: { node: HTMLElement; start: Box }[]
  lastAbs: Box
  lastRotation: number
  moved: boolean
  ended: boolean
  /** The guides shown at the last pointer move, so a move that snaps
   * to the same lines does not set state and re-render. */
  lastGuides: Guide[]
  /** Removes the window listeners this drag attached. */
  detach?: () => void
  scaleX: number
  scaleY: number
  pageH: number
}

const layoutFromClient = (clientX: number, clientY: number, fit: DOMRect, pageH: number) => ({
  x: ((clientX - fit.left) * BASE_WIDTH) / fit.width,
  y: ((clientY - fit.top) * pageH) / fit.height,
})

const screenFromLayout = (lx: number, ly: number, fit: DOMRect, pageH: number) => ({
  x: fit.left + (lx * fit.width) / BASE_WIDTH,
  y: fit.top + (ly * fit.height) / pageH,
})

function writeBox(node: HTMLElement, x: number, y: number, w: number, h: number) {
  node.style.left = `${x}px`
  node.style.top = `${y}px`
  node.style.width = `${w}px`
  node.style.height = `${h}px`
}

function writeTransform(node: HTMLElement, rotation: number, flipH: boolean, flipV: boolean) {
  const parts = [rotation ? `rotate(${rotation}deg)` : "", flipH ? "scaleX(-1)" : "", flipV ? "scaleY(-1)" : ""].filter(Boolean)
  node.style.transform = parts.join(" ")
}

/** The element's box in page coordinates: its own box plus every ancestor's offset. Ancestor rotation is ignored: a child of a rotated group renders its outline from this box, which is exact for the unrotated groups the app can make today. */
function absoluteBox(elements: CanvasElement[], id: string, ox = 0, oy = 0): Box | null {
  for (const el of elements) {
    if (el.id === id) return { x: el.x + ox, y: el.y + oy, w: el.w, h: el.h }
    if (el.children) {
      const found = absoluteBox(el.children, id, ox + el.x, oy + el.y)
      if (found) return found
    }
  }
  return null
}

/** The id of the element that contains `id`, or null when it is top-level. */
function findParentId(elements: CanvasElement[], id: string): string | null {
  for (const el of elements) {
    if (el.children?.some((c) => c.id === id)) return el.id
    if (el.children) {
      const found = findParentId(el.children, id)
      if (found) return found
    }
  }
  return null
}

/** Follows the fit box on screen, so layout pixels turn into screen pixels. */
function useFitRect() {
  const [rect, setRect] = useState<DOMRect | null>(null)
  useEffect(() => {
    let raf = 0
    let last = ""
    const tick = () => {
      const r = document.querySelector(".pl-fit")?.getBoundingClientRect() ?? null
      const key = r ? `${r.x | 0},${r.y | 0},${r.width | 0},${r.height | 0}` : ""
      if (key !== last) {
        last = key
        setRect(r)
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [])
  return rect
}

export function ElementHandles() {
  const { selected, kind, cropping } = useEditor()
  const design = useCurrent()
  const id = kind === "element" && selected ? selected.slice(3) : null
  const el = id ? findElement(design.elements, id) : null
  const rect = useAnchorRect(selected)
  const fitRect = useFitRect()
  const [guides, setGuides] = useState<Guide[]>([])
  const [dragging, setDragging] = useState(false)

  // While a drag runs, the page must not select text under the pointer.
  // An effect owns the body style; handlers only flip the state.
  useEffect(() => {
    if (!dragging) return
    document.body.style.userSelect = "none"
    return () => {
      document.body.style.userSelect = ""
    }
  }, [dragging])

  // The last guides live on the drag session, not in a ref, so a
  // pointer move that snaps to the same lines sets no state.
  const setGuidesIfChanged = (s: DragSession, g: Guide[]) => {
    const prev = s.lastGuides
    if (prev.length === g.length && prev.every((p, i) => p.axis === g[i].axis && p.at === g[i].at)) return
    s.lastGuides = g
    setGuides(g)
  }

  const restoreDom = (s: DragSession) => {
    writeBox(s.node, s.startRel.x, s.startRel.y, s.startRel.w, s.startRel.h)
    writeTransform(s.node, s.rotation, s.flipH, s.flipV)
    if (s.children) for (const c of s.children) writeBox(c.node, c.start.x, c.start.y, c.start.w, c.start.h)
  }

  const endDrag = (s: DragSession, commit: boolean) => {
    if (s.ended) return
    s.ended = true
    s.detach?.()
    if (touchDrag === s) touchDrag = null
    setDragging(false)
    setGuidesIfChanged(s, [])
    if (!s.moved) return
    // A deselect mid-drag (Escape) cancels instead of committing.
    if (!commit || useEditor.getState().selected !== `el:${s.id}`) {
      restoreDom(s)
      return
    }
    // Commits land on whole layout pixels (and a tenth of a degree),
    // so a drag that lands between pixels does not leave a fractional box.
    const rel: Box = {
      x: Math.round(s.lastAbs.x - s.parentAbs.x),
      y: Math.round(s.lastAbs.y - s.parentAbs.y),
      w: Math.round(s.lastAbs.w),
      h: Math.round(s.lastAbs.h),
    }
    const rotation = Math.round(s.lastRotation * 10) / 10
    const changed =
      rel.x !== s.startRel.x || rel.y !== s.startRel.y || rel.w !== s.startRel.w || rel.h !== s.startRel.h || rotation !== s.rotation
    if (!changed) return
    useStudio.getState().update((d) => {
      d.elements = updateElement(d.elements, s.id, (el) => {
        const next: CanvasElement = { ...el, x: rel.x, y: rel.y, w: rel.w, h: rel.h, rotation: rotation || undefined }
        if (s.mode === "resize" && el.children) {
          next.children = scaleElements(el.children, rel.w / s.startRel.w, rel.h / s.startRel.h)
        }
        return next
      })
    })
  }

  const applyMove = (e: PointerEvent, s: DragSession) => {
    const dx = (e.clientX - s.startClient.x) / s.scaleX
    const dy = (e.clientY - s.startClient.y) / s.scaleY
    const design = useStudio.getState().design
    const others = design.elements.filter((o) => o.id !== s.id).map((o) => ({ x: o.x, y: o.y, w: o.w, h: o.h }))
    const snapped = snapMove(
      { x: s.startAbs.x + dx, y: s.startAbs.y + dy, w: s.startAbs.w, h: s.startAbs.h },
      others,
      BASE_WIDTH,
      s.pageH,
      SNAP_SCREEN_PX / s.scaleX,
    )
    setGuidesIfChanged(s, snapped.guides)
    s.lastAbs = { ...s.startAbs, x: snapped.x, y: snapped.y }
    writeBox(s.node, s.lastAbs.x - s.parentAbs.x, s.lastAbs.y - s.parentAbs.y, s.lastAbs.w, s.lastAbs.h)
  }

  const applyResize = (e: PointerEvent, s: DragSession) => {
    const fit = document.querySelector(".pl-fit")?.getBoundingClientRect()
    if (!fit) return
    const p = layoutFromClient(e.clientX, e.clientY, fit, s.pageH)
    const theta = (s.rotation * Math.PI) / 180
    const cx = s.startAbs.x + s.startAbs.w / 2
    const cy = s.startAbs.y + s.startAbs.h / 2
    // Into the element's local frame, as if it were not rotated.
    const dx = p.x - cx
    const dy = p.y - cy
    const lx = cx + dx * Math.cos(theta) + dy * Math.sin(theta)
    const ly = cy - dx * Math.sin(theta) + dy * Math.cos(theta)
    const h = s.handle!
    let { x, y, w } = s.startAbs
    let hh = s.startAbs.h
    if (h.includes("e")) w = Math.max(MIN_SIZE, lx - x)
    if (h.includes("s")) hh = Math.max(MIN_SIZE, ly - y)
    if (h.includes("w")) {
      const right = x + w
      x = Math.min(lx, right - MIN_SIZE)
      w = right - x
    }
    if (h.includes("n")) {
      const bottom = y + hh
      y = Math.min(ly, bottom - MIN_SIZE)
      hh = bottom - y
    }
    // Shift keeps the aspect ratio on a corner handle, anchored at the opposite corner.
    if (e.shiftKey && h.length === 2) {
      const ratio = s.startAbs.h / s.startAbs.w
      const dw = Math.abs(w - s.startAbs.w) / s.startAbs.w
      const dh = Math.abs(hh - s.startAbs.h) / s.startAbs.h
      if (dw >= dh) hh = Math.max(MIN_SIZE, w * ratio)
      else w = Math.max(MIN_SIZE, hh / ratio)
      if (h.includes("w")) x = s.startAbs.x + s.startAbs.w - w
      if (h.includes("n")) y = s.startAbs.y + s.startAbs.h - hh
    }
    // Snap the moving edges to the page and to other elements.
    const design = useStudio.getState().design
    const others = design.elements.filter((o) => o.id !== s.id).map((o) => ({ x: o.x, y: o.y, w: o.w, h: o.h }))
    const threshold = SNAP_SCREEN_PX / s.scaleX
    const found: Guide[] = []
    if (h.includes("e")) {
      const r = snapEdge(x + w, "x", others, BASE_WIDTH, s.pageH, threshold)
      if (r.guide) {
        w = Math.max(MIN_SIZE, r.value - x)
        found.push(r.guide)
      }
    }
    if (h.includes("w")) {
      const r = snapEdge(x, "x", others, BASE_WIDTH, s.pageH, threshold)
      if (r.guide) {
        w = Math.max(MIN_SIZE, x + w - r.value)
        x = r.value
        found.push(r.guide)
      }
    }
    if (h.includes("s")) {
      const r = snapEdge(y + hh, "y", others, BASE_WIDTH, s.pageH, threshold)
      if (r.guide) {
        hh = Math.max(MIN_SIZE, r.value - y)
        found.push(r.guide)
      }
    }
    if (h.includes("n")) {
      const r = snapEdge(y, "y", others, BASE_WIDTH, s.pageH, threshold)
      if (r.guide) {
        hh = Math.max(MIN_SIZE, y + hh - r.value)
        y = r.value
        found.push(r.guide)
      }
    }
    setGuidesIfChanged(s, found)
    s.lastAbs = { x, y, w, h: hh }
    writeBox(s.node, x - s.parentAbs.x, y - s.parentAbs.y, w, hh)
    if (s.children) {
      const sx = w / s.startAbs.w
      const sy = hh / s.startAbs.h
      for (const c of s.children) writeBox(c.node, c.start.x * sx, c.start.y * sy, c.start.w * sx, c.start.h * sy)
    }
  }

  const applyRotate = (e: PointerEvent, s: DragSession) => {
    const c = s.centerScreen!
    const angle = (Math.atan2(e.clientY - c.y, e.clientX - c.x) * 180) / Math.PI
    let deg = s.rotation + (angle - s.startAngle!)
    deg = snapAngle(deg, e.shiftKey)
    deg = ((((deg + 180) % 360) + 360) % 360) - 180
    s.lastRotation = deg
    setGuidesIfChanged(s, [])
    writeTransform(s.node, deg, s.flipH, s.flipV)
  }

  const onPointerMove = (e: PointerEvent, s: DragSession) => {
    if (s.ended) return
    // A context menu opened mid-press (a touch long-press): the press
    // is over, put the element back where it was.
    if (document.querySelector("[data-context-menu]")) return endDrag(s, false)
    // A deselect mid-drag (Escape) cancels it: put the element back.
    if (useEditor.getState().selected !== `el:${s.id}`) return endDrag(s, false)
    if (!s.moved) {
      if (Math.hypot(e.clientX - s.startClient.x, e.clientY - s.startClient.y) < DRAG_THRESHOLD_PX) return
      s.moved = true
      setDragging(true)
      ;(document.activeElement as HTMLElement | null)?.blur?.()
      window.getSelection()?.removeAllRanges()
    }
    if (s.mode === "move") applyMove(e, s)
    else if (s.mode === "resize") applyResize(e, s)
    else applyRotate(e, s)
  }

  // The drag listeners attach the moment a drag starts, not after a
  // re-render: pointer moves arrive faster than React commits, and
  // the first moves would otherwise be lost. They close over the
  // session object, which is mutated in place for the whole drag.
  const startDragSession = (s: DragSession) => {
    const move = (e: PointerEvent) => {
      if (e.pointerId !== s.pointerId) return
      onPointerMove(e, s)
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== s.pointerId) return
      endDrag(s, true)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
    s.detach = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
    }
  }

  // The drag listeners follow the session: while one is open they run,
  // and a stale pointerup after the drag ended finds it ended already.

  /**
   * Builds a drag session. The pointerdown itself is only a candidate
   * until it moves past the threshold; handle drags arm immediately.
   */
  const beginDrag = (mode: DragSession["mode"], id: string, node: HTMLElement, e: PointerEvent, handle?: ResizeHandle): DragSession | null => {
    const design = useStudio.getState().design
    const el = findElement(design.elements, id)
    if (!el || el.locked) return null
    const fit = document.querySelector(".pl-fit")?.getBoundingClientRect()
    if (!fit) return null
    const pageH = baseHeight(formatOf(design))
    const abs = absoluteBox(design.elements, id)
    if (!abs) return null
    const parentAbs = { x: abs.x - el.x, y: abs.y - el.y }
    const session: DragSession = {
      mode,
      id,
      node,
      pointerId: e.pointerId,
      startClient: { x: e.clientX, y: e.clientY },
      startAbs: abs,
      startRel: { x: el.x, y: el.y, w: el.w, h: el.h },
      parentAbs,
      rotation: el.rotation ?? 0,
      flipH: !!el.flipH,
      flipV: !!el.flipV,
      handle,
      lastAbs: abs,
      lastRotation: el.rotation ?? 0,
      moved: false,
      ended: false,
      lastGuides: [],
      scaleX: fit.width / BASE_WIDTH,
      scaleY: fit.height / pageH,
      pageH,
    }
    if (mode === "rotate") {
      const c = screenFromLayout(abs.x + abs.w / 2, abs.y + abs.h / 2, fit, pageH)
      session.centerScreen = c
      session.startAngle = (Math.atan2(e.clientY - c.y, e.clientX - c.x) * 180) / Math.PI
    }
    if (mode === "resize" && el.children) {
      const children: { node: HTMLElement; start: Box }[] = []
      const walk = (parent: HTMLElement, list: CanvasElement[]) => {
        for (const child of list) {
          const n = parent.querySelector(`:scope > [data-el-id="${CSS.escape(child.id)}"]`) as HTMLElement | null
          if (!n) continue
          children.push({ node: n, start: { x: child.x, y: child.y, w: child.w, h: child.h } })
          if (child.children) walk(n, child.children)
        }
      }
      walk(node, el.children)
      session.children = children
    }
    return session
  }

  // A press on a free element selects it and may become a move drag.
  // A single click on a text element must not focus it: the first click
  // selects, the second (or a double-click) edits, like any design tool.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        const first = touchPointers.size === 0
        touchPointers.add(e.pointerId)
        if (!first) {
          // A second finger starts a pinch: the first finger's drag
          // ends without committing, and the second starts no drag.
          if (touchDrag && !touchDrag.ended) endDrag(touchDrag, false)
          return
        }
      }
      if (e.button !== 0) return
      const t = e.target as HTMLElement
      const node = t.closest?.("[data-el-id]") as HTMLElement | null
      if (!node || !document.querySelector(".desk")?.contains(node)) return
      const id = node.dataset.elId!
      const el = findElement(useStudio.getState().design.elements, id)
      if (!el || el.locked) return
      const already = useEditor.getState().selected === `el:${id}`
      if (e.shiftKey) {
        // Shift adds to the selection instead of replacing it, and
        // shift-clicking one that is already in takes it back out.
        // This listener owns selection for free elements: the node's
        // own handler must not select too, or a shift-click would
        // toggle the element straight back off.
        e.preventDefault()
        useEditor.getState().select(`el:${id}`, "element", true)
      } else if (!already) {
        e.preventDefault()
        useEditor.getState().select(`el:${id}`, "element")
      }
      const session = beginDrag("move", id, node, e)
      if (session) {
        startDragSession(session)
        if (e.pointerType === "touch") touchDrag = session
      }
    }
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") touchPointers.delete(e.pointerId)
    }
    window.addEventListener("pointerdown", onDown, true)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
    return () => {
      window.removeEventListener("pointerdown", onDown, true)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
    }
    // The handler reads fresh store state on every press; re-registering
    // it on each render would be churn for no benefit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Handles for the selected element: corners, edge midpoints, rotate.
  // Positions come from the absolute box, so a child of a group lands
  // where it actually renders.
  const topLevel = el && !findParentId(design.elements, el.id)
  const abs = id ? absoluteBox(design.elements, id) : null
  const rotation = el?.rotation ?? 0
  const theta = (rotation * Math.PI) / 180
  const pageH = baseHeight(formatOf(design))
  const corners = abs
    ? ([
        ["nw", abs.x, abs.y],
        ["ne", abs.x + abs.w, abs.y],
        ["se", abs.x + abs.w, abs.y + abs.h],
        ["sw", abs.x, abs.y + abs.h],
      ] as const).map(([name, lx, ly]) => {
        const cx = abs.x + abs.w / 2
        const cy = abs.y + abs.h / 2
        const dx = lx - cx
        const dy = ly - cy
        return { name, lx: cx + dx * Math.cos(theta) - dy * Math.sin(theta), ly: cy + dx * Math.sin(theta) + dy * Math.cos(theta) }
      })
    : []
  const mids = abs
    ? ([
        ["n", abs.x + abs.w / 2, abs.y],
        ["e", abs.x + abs.w, abs.y + abs.h / 2],
        ["s", abs.x + abs.w / 2, abs.y + abs.h],
        ["w", abs.x, abs.y + abs.h / 2],
      ] as const).map(([name, lx, ly]) => {
        const cx = abs.x + abs.w / 2
        const cy = abs.y + abs.h / 2
        const dx = lx - cx
        const dy = ly - cy
        return { name, lx: cx + dx * Math.cos(theta) - dy * Math.sin(theta), ly: cy + dx * Math.sin(theta) + dy * Math.cos(theta) }
      })
    : []
  const topMid = mids.find((m) => m.name === "n")
  const rotateAt = topMid && fitRect ? (() => {
    const p = screenFromLayout(topMid.lx, topMid.ly, fitRect, pageH)
    return { x: p.x + Math.sin(theta) * ROTATE_OFFSET, y: p.y - Math.cos(theta) * ROTATE_OFFSET }
  })() : null

  if (!el || el.locked || !rect || !fitRect || cropping) return null

  const toScreen = (lx: number, ly: number) => screenFromLayout(lx, ly, fitRect, pageH)
  const points = corners.map((c) => toScreen(c.lx, c.ly))
  // Arms a handle drag, in the handler itself: no threshold wait,
  // resizing or rotating from the start.
  const armDrag = (e: React.PointerEvent, mode: "resize" | "rotate", handle: ResizeHandle | undefined) => {
    const node = find(`el:${id!}`)
    if (!node) return
    e.preventDefault()
    e.stopPropagation()
    const session = beginDrag(mode, id!, node, e.nativeEvent, handle)
    if (!session) return
    session.moved = true
    setDragging(true)
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    window.getSelection()?.removeAllRanges()
    startDragSession(session)
    // Handle drags do not join the touch-drag tracking: that is for
    // the move drag a second finger cancels, and a handle drag plus a
    // pinch at once needs three fingers.
  }

  // The overlay sits above the selection toolbar (z-40), or the
  // toolbar would cover the rotate handle; the modal is a top-layer
  // dialog, so it still wins.
  return (
    <div className="pointer-events-none fixed inset-0 z-50" aria-hidden data-editor-ui>
      <svg className="absolute inset-0 h-full w-full">
        {/* Selection outline, through the element's rotated corners. */}
        <polygon
          points={points.map((p) => `${p.x},${p.y}`).join(" ")}
          fill="none"
          stroke="#2563eb"
          strokeWidth="1.5"
        />
        {/* Connector from the top edge to the rotate handle. */}
        {topLevel && rotateAt && topMid && (
          <line x1={toScreen(topMid.lx, topMid.ly).x} y1={toScreen(topMid.lx, topMid.ly).y} x2={rotateAt.x} y2={rotateAt.y} stroke="#2563eb" strokeWidth="1" />
        )}
        {/* Smart guides: full-page lines at the snapped positions. */}
        {guides.map((g, i) =>
          g.axis === "x" ? (
            <line
              key={i}
              data-guide="x"
              x1={fitRect.left + (g.at * fitRect.width) / BASE_WIDTH}
              y1={fitRect.top}
              x2={fitRect.left + (g.at * fitRect.width) / BASE_WIDTH}
              y2={fitRect.top + fitRect.height}
              stroke="#f43f5e"
              strokeWidth="1"
            />
          ) : (
            <line
              key={i}
              data-guide="y"
              x1={fitRect.left}
              y1={fitRect.top + (g.at * fitRect.height) / pageH}
              x2={fitRect.left + fitRect.width}
              y2={fitRect.top + (g.at * fitRect.height) / pageH}
              stroke="#f43f5e"
              strokeWidth="1"
            />
          ),
        )}
      </svg>
      {topLevel &&
        [...corners, ...mids].map((h) => {
          const p = toScreen(h.lx, h.ly)
          const cursor =
            h.name === "nw" || h.name === "se" ? "nwse-resize" : h.name === "ne" || h.name === "sw" ? "nesw-resize" : h.name === "n" || h.name === "s" ? "ns-resize" : "ew-resize"
          return (
            <button
              key={h.name}
              type="button"
              tabIndex={-1}
              data-handle={h.name}
              aria-label={`Resize ${h.name}`}
              onPointerDown={(e) => armDrag(e, "resize", h.name as ResizeHandle)}
              className="pointer-events-auto absolute rounded-[2px] border border-[#2563eb] bg-white shadow-[0_1px_4px_rgb(0_0_0/0.3)]"
              style={{ left: p.x - HANDLE / 2, top: p.y - HANDLE / 2, width: HANDLE, height: HANDLE, cursor }}
            />
          )
        })}
      {topLevel && rotateAt && (
        <button
          type="button"
          tabIndex={-1}
          data-handle="rotate"
          aria-label="Rotate"
          onPointerDown={(e) => armDrag(e, "rotate", undefined)}
          className="pointer-events-auto absolute grid place-items-center rounded-full border border-[#2563eb] bg-white text-[#2563eb] shadow-[0_1px_4px_rgb(0_0_0/0.3)]"
          style={{ left: rotateAt.x - 11, top: rotateAt.y - 11, width: 22, height: 22, cursor: "grab" }}
        >
          <RotateCw size={12} />
        </button>
      )}
    </div>
  )
}
