"use client"

import {
  AlignCenter,
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignLeft,
  AlignRight,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalDistributeCenter,
  ALargeSmall,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bold,
  BringToFront,
  ClipboardPaste,
  Copy,
  Crop,
  Eye,
  EyeOff,
  FlipHorizontal2,
  FlipVertical2,
  Frame,
  Group,
  ImagePlus,
  Italic,
  LayoutGrid,
  Lock,
  Minus,
  MoreHorizontal,
  MoveHorizontal,
  PanelLeft,
  Pin,
  Plus,
  RotateCcw,
  Rows3,
  Scissors,
  SendToBack,
  Shapes,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Strikethrough,
  Trash2,
  Type,
  Underline,
  Ungroup,
  Unlock,
  X,
} from "lucide-react"
import { MousePointerClick } from "lucide-react"
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { removeBackground } from "@/lib/bg-remove"
import type { ElementStyle, TextStyleId } from "@/lib/design"
import { setElementStyle } from "@/lib/element-style"
import {
  alignElements,
  BLEND_MODES,
  distributeElements,
  duplicateElements,
  elementName,
  findElement,
  flattenElements,
  flipElements,
  gradientCss,
  GRADIENT_PRESETS,
  groupElements,
  IMAGE_MASKS,
  nudgeElements,
  removeElement,
  reorderElements,
  resolvePhoto,
  ungroupElement,
  updateElement,
  type AlignEdge,
  type CanvasElement,
  type ElementConstraints,
  type ElementStyle as FreeElementStyle,
  type ReorderWhere,
} from "@/lib/elements"
import { getPath, pathLabel, setPath, useEditor } from "@/lib/editor"
import { ensureFont, getFont } from "@/lib/fonts"
import { useCurrent, useStudio } from "@/lib/store"
import { hasTextEffect } from "@/lib/text-effects"
import { TEXT_STYLE_IDS, TEXT_STYLE_NAMES, TEXT_STYLE_KEYS, freeLinkProps, templateLinkProps, textStyles } from "@/lib/text-styles"
import { toast } from "@/lib/toast"
import type { EditHooks } from "@/templates/kit"
import { FontSelect } from "./panels/StylePanel"
import { AdjustControls } from "./adjust-ui"
import { CropOverlay } from "./CropOverlay"
import { EmojiPicker, IconPicker, ShapePicker } from "./element-pickers"
import { TextEffectsControls, withTextEffect } from "./text-effects-ui"
import { TextLayoutControls } from "./text-layout-ui"
import { OpenTypeControls, VariableAxesControls } from "./font-ui"
import { Button, ColorPicker, cx, justClosed, Label, Popover, Segmented, Select, Slider, Switch } from "./ui"

/** The hooks a design canvas needs to be edited in place. Stable across renders. */
export function useEditHooks(): EditHooks {
  return useMemo(
    () => ({
      onText: (k, v) => useStudio.getState().update((d) => setPath(d.content, k, v), `text:${k}`),
      onSelect: (k, kind, additive) => useEditor.getState().select(k, kind, additive),
      onElementText: (id, v) =>
        useStudio.getState().update((d) => {
          d.elements = updateElement(d.elements, id, (el) => ({ ...el, text: v }))
        }, `el-text:${id}`),
      onCropPhoto: () => useEditor.getState().setCropping("photo"),
    }),
    [],
  )
}

const find = (k: string) =>
  k.startsWith("el:")
    ? document.querySelector<HTMLElement>(`.desk [data-el-id="${CSS.escape(k.slice(3))}"]`)
    : document.querySelector<HTMLElement>(`.desk [data-k="${CSS.escape(k)}"]`)

/** Finds the selected element's node on the canvas, for handles and toolbars. */
export { find }

/**
 * The selection actions, shared by the keyboard, the toolbar and the
 * context menu. They read fresh store state on every call, so the
 * keydown handler can use them from a stale closure. Nudge, flip,
 * hide, lock and delete work on any selected free element, even a
 * child of a group; duplicate and z-order are top-level only, since
 * they place elements in the page's list.
 */

/** Every selected free element, in tree order. */
function selectedFree(): CanvasElement[] {
  const design = useStudio.getState().design
  const multi = useEditor.getState().multi
  return flattenElements(design.elements).filter((el) => multi.includes(`el:${el.id}`))
}

/** The selected top-level free elements, in tree order. */
function selectedTops(): CanvasElement[] {
  const design = useStudio.getState().design
  const multi = useEditor.getState().multi
  return design.elements.filter((el) => multi.includes(`el:${el.id}`))
}

/** Moves the selection by (dx, dy). One undo step per burst: the key is fixed, so the store merges rapid nudges. */
function nudgeSelection(dx: number, dy: number) {
  const ids = selectedFree().map((el) => el.id)
  if (ids.length === 0) return
  useStudio.getState().update((d) => {
    d.elements = nudgeElements(d.elements, ids, dx, dy)
  }, "nudge")
}

function duplicateSelection() {
  const tops = selectedTops()
  if (tops.length === 0) return
  const done = duplicateElements(useStudio.getState().design.elements, tops.map((el) => el.id))
  if (!done) return
  useStudio.getState().update((d) => {
    d.elements = done.elements
  }, `duplicate:${done.newIds.join()}`)
  useEditor.getState().selectMany(done.newIds.map((id) => `el:${id}`))
}

function flipSelection(axis: "h" | "v") {
  const ids = selectedFree().map((el) => el.id)
  if (ids.length === 0) return
  const next = flipElements(useStudio.getState().design.elements, ids, axis)
  if (!next) return
  useStudio.getState().update((d) => {
    d.elements = next
  }, `flip:${axis}`)
}

function reorderSelection(where: ReorderWhere) {
  const tops = selectedTops()
  if (tops.length === 0) return
  const next = reorderElements(useStudio.getState().design.elements, tops.map((el) => el.id), where)
  if (!next) return
  useStudio.getState().update((d) => {
    d.elements = next
  }, `z:${where}`)
}

function deleteSelection() {
  const ids = selectedFree().map((el) => el.id)
  if (ids.length === 0) return
  useStudio.getState().update((d) => {
    for (const id of ids) d.elements = removeElement(d.elements, id)
  }, `delete:${ids.join()}`)
  useEditor.getState().select(null)
}

function setSelectionHidden(hidden: boolean) {
  const ids = selectedFree().map((el) => el.id)
  if (ids.length === 0) return
  useStudio.getState().update((d) => {
    for (const id of ids) d.elements = updateElement(d.elements, id, (el) => ({ ...el, hidden }))
  }, `hide:${ids.join()}`)
  if (hidden) useEditor.getState().select(null)
}

function setSelectionLocked(locked: boolean) {
  const ids = selectedFree().map((el) => el.id)
  if (ids.length === 0) return
  useStudio.getState().update((d) => {
    for (const id of ids) d.elements = updateElement(d.elements, id, (el) => ({ ...el, locked }))
  }, `lock:${ids.join()}`)
}

/** Marks the selected elements on the canvas, and keeps them marked as the design re-renders. */
function useSelectionMark(multi: string[]) {
  const design = useCurrent()
  useEffect(() => {
    document.querySelectorAll(".desk [data-sel]").forEach((el) => el.removeAttribute("data-sel"))
    for (const k of multi) find(k)?.setAttribute("data-sel", "")
  }, [multi, design])
}

/** Follows the union box of every selected element on screen while it is selected. */
export function useMultiRect(keys: string[]) {
  const [rect, setRect] = useState<DOMRect | null>(null)
  const key = keys.join("|")
  useEffect(() => {
    const ks = key ? key.split("|") : []
    if (ks.length === 0) return
    let raf = 0
    let last = ""
    const tick = () => {
      let union: { x: number; y: number; r: number; b: number } | null = null
      for (const k of ks) {
        const el = find(k)
        if (!el) continue
        const r = el.getBoundingClientRect()
        union = union
          ? { x: Math.min(union.x, r.left), y: Math.min(union.y, r.top), r: Math.max(union.r, r.right), b: Math.max(union.b, r.bottom) }
          : { x: r.left, y: r.top, r: r.right, b: r.bottom }
      }
      const next = union ? new DOMRect(union.x, union.y, union.r - union.x, union.b - union.y) : null
      const sig = next ? `${next.x | 0},${next.y | 0},${next.width | 0},${next.height | 0}` : ""
      if (sig !== last) {
        last = sig
        setRect(next)
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => {
      cancelAnimationFrame(raf)
      setRect(null)
    }
  }, [key])
  return keys.length ? rect : null
}

/** Follows an element's box on screen while it is selected. */
export function useAnchorRect(selected: string | null) {
  const [rect, setRect] = useState<DOMRect | null>(null)
  useEffect(() => {
    if (!selected) return
    let raf = 0
    let last = ""
    const tick = () => {
      const el = find(selected)
      const r = el?.getBoundingClientRect() ?? null
      const key = r ? `${r.x | 0},${r.y | 0},${r.width | 0},${r.height | 0}` : ""
      if (key !== last) {
        last = key
        setRect(r)
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => {
      cancelAnimationFrame(raf)
      setRect(null)
    }
  }, [selected])
  return selected ? rect : null
}

function ToolButton({
  on,
  onClick,
  label,
  children,
  ref,
  disabled,
}: {
  on?: boolean
  onClick: () => void
  label: string
  children: ReactNode
  ref?: React.Ref<HTMLButtonElement>
  disabled?: boolean
}) {
  return (
    <button
      ref={ref}
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={on}
      disabled={disabled}
      // Keep the caret in the text while using the toolbar.
      onPointerDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cx(
        "press grid size-9 flex-none place-items-center rounded-[12px] transition-colors duration-150",
        on ? "bg-fg text-bg" : "text-fg-2 hover:bg-card-2 hover:text-fg",
        "disabled:pointer-events-none disabled:opacity-35",
      )}
    >
      {children}
    </button>
  )
}

const Divider = () => <span className="mx-0.5 h-5 w-px flex-none bg-hair" aria-hidden />

/** One number in the element toolbar: position, size or rotation. Commits on blur or Enter. */
function GeoField({
  label,
  ariaLabel,
  value,
  onChange,
  min = -2400,
  max = 2400,
  suffix,
}: {
  label: string
  ariaLabel: string
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  suffix?: string
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const commit = () => {
    if (draft == null) return
    const n = Number.parseFloat(draft.replace(",", "."))
    if (Number.isFinite(n)) onChange(Math.min(max, Math.max(min, Math.round(n))))
    setDraft(null)
  }
  return (
    <label className="flex h-9 flex-none items-center gap-1 rounded-[10px] px-1.5 text-[12px] font-[650] text-fg-2 hover:bg-card-2">
      <span className="font-mono text-[11px] text-fg-3">{label}</span>
      <input
        aria-label={ariaLabel}
        inputMode="decimal"
        value={draft ?? String(value)}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur()
        }}
        className="w-11 bg-transparent text-center font-mono text-[12.5px] tabular-nums outline-none"
      />
      {suffix && <span className="font-mono text-[11px] text-fg-3">{suffix}</span>}
    </label>
  )
}

/**
 * The floating toolbar for whatever is selected on the canvas: quick text
 * styles inline, everything else in the style popover.
 */
export function SelectionToolbar({ phone, onOpenPanel }: { phone: boolean; onOpenPanel: (tab: "text" | "photo") => void }) {
  const { selected, kind, select, clipboard, setClipboard, multi, cropping, setCropping } = useEditor()
  const design = useCurrent()
  const rect = useMultiRect(multi)
  const bar = useRef<HTMLDivElement>(null)
  const styleBtn = useRef<HTMLButtonElement>(null)
  const colorBtn = useRef<HTMLButtonElement>(null)
  const moreBtn = useRef<HTMLButtonElement>(null)
  const iconBtn = useRef<HTMLButtonElement>(null)
  const emojiBtn = useRef<HTMLButtonElement>(null)
  const shapeBtn = useRef<HTMLButtonElement>(null)
  const frameBtn = useRef<HTMLButtonElement>(null)
  const effectsBtn = useRef<HTMLButtonElement>(null)
  const constraintsBtn = useRef<HTMLButtonElement>(null)
  const textfxBtn = useRef<HTMLButtonElement>(null)
  const fontBtn = useRef<HTMLButtonElement>(null)
  const layoutBtn = useRef<HTMLButtonElement>(null)
  const adjustBtn = useRef<HTMLButtonElement>(null)
  const [pop, setPop] = useState<null | "style" | "color" | "more" | "icon" | "emoji" | "shape" | "frame" | "effects" | "constraints" | "textfx" | "font" | "layout" | "adjust">(null)
  const [menu, setMenu] = useState<{ x: number; y: number; key: string } | null>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [cuttingBg, setCuttingBg] = useState(false)
  useSelectionMark(multi)

  /** The selected top-level free elements, in tree order. */
  const tops = design.elements.filter((el) => multi.includes(`el:${el.id}`))

  // Closes one popover without clobbering another that opened since:
  // the native toggle event fires after the click that switched
  // popovers, so a plain setPop(null) would close the new one too.
  const closePop = (v: NonNullable<typeof pop>) => () => setPop((cur) => (cur === v ? null : cur))

  // A popover belongs to the selection that opened it: a new selection
  // closes whatever was open. Adjusted during render, the way React
  // documents for state that follows a prop, since the selection can
  // change from the canvas, the Layers panel or a marquee, not just
  // from this toolbar.
  const [popFor, setPopFor] = useState(selected)
  if (popFor !== selected) {
    setPopFor(selected)
    if (pop !== null) setPop(null)
  }

  // The menu belongs to the element it opened on: once that element
  // leaves the selection, the menu goes with it. The key travels with
  // the menu, so the right-click that opens it (select, then set menu,
  // in one batch) does not close it again on the same render.
  if (menu && !multi.includes(menu.key)) setMenu(null)

  const o: ElementStyle = (selected && design.overrides?.[selected]) || {}
  const set = (patch: Partial<ElementStyle>) => selected && setElementStyle(selected, patch)

  // Load a font as soon as an element uses it.
  useEffect(() => {
    if (o.font) void ensureFont(o.font)
  }, [o.font])

  // Deselect when every selected element goes away (hidden, template switched).
  const missing = multi.length > 0 && rect === null
  useEffect(() => {
    if (!missing) return
    const t = setTimeout(() => {
      if (useEditor.getState().multi.every((k) => !find(k))) select(null)
    }, 400)
    return () => clearTimeout(t)
  }, [missing, select])

  useEffect(() => {
    const el = bar.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [selected])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector(":popover-open")) {
        // While cropping, Escape ends the crop; the overlay itself
        // commits it, so this handler stands aside.
        if (useEditor.getState().cropping) return
        if (useEditor.getState().selected) {
          ;(document.activeElement as HTMLElement | null)?.blur?.()
          select(null)
          setMenu(null)
        }
        return
      }
      // The rest only runs with a free element selected, and never
      // while typing: arrows move the caret in text, and the number
      // fields use them too. A popover owns the keys while it is open.
      const typing = (e.target as HTMLElement)?.closest?.("input, textarea, [contenteditable]")
      if (typing || document.querySelector(":popover-open")) return
      const { multi } = useEditor.getState()
      if (!multi.some((k) => k.startsWith("el:"))) return
      const mod = e.metaKey || e.ctrlKey
      if (mod && !e.shiftKey && e.key.toLowerCase() === "d") {
        e.preventDefault()
        duplicateSelection()
        return
      }
      if (mod && (e.key === "]" || e.key === "}")) {
        e.preventDefault()
        reorderSelection(e.shiftKey ? "front" : "forward")
        return
      }
      if (mod && (e.key === "[" || e.key === "{")) {
        e.preventDefault()
        reorderSelection(e.shiftKey ? "back" : "backward")
        return
      }
      if (mod || e.altKey) return
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault()
        deleteSelection()
        return
      }
      if (e.shiftKey && e.key.toLowerCase() === "h") {
        flipSelection("h")
        return
      }
      if (e.shiftKey && e.key.toLowerCase() === "v") {
        flipSelection("v")
        return
      }
      const step = e.shiftKey ? 10 : 1
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      }
      const move = moves[e.key]
      if (move) {
        e.preventDefault()
        nudgeSelection(move[0], move[1])
      }
    }
    // Capture phase: runs before Escape closes an open popover, so one press closes one thing.
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [select])

  // Right-click on a free element selects it (keeping a multi-select
  // it is already part of) and opens the menu at the cursor. Anywhere
  // else the browser menu shows and ours closes. The drag listener
  // ignores non-left buttons, so a right press never starts a drag.
  useEffect(() => {
    const onMenu = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest?.("[data-el-id]") as HTMLElement | null
      if (!t || !document.querySelector(".desk")?.contains(t)) {
        setMenu(null)
        return
      }
      e.preventDefault()
      const key = `el:${t.dataset.elId!}`
      const { multi, select: sel } = useEditor.getState()
      if (!multi.includes(key)) sel(key, "element")
      setMenu({ x: e.clientX, y: e.clientY, key })
    }
    const onDown = (e: PointerEvent) => {
      // A press anywhere else closes the menu; a press inside it runs its item.
      if (!(e.target as HTMLElement).closest?.("[data-context-menu]")) setMenu(null)
    }
    window.addEventListener("contextmenu", onMenu)
    window.addEventListener("pointerdown", onDown, true)
    return () => {
      window.removeEventListener("contextmenu", onMenu)
      window.removeEventListener("pointerdown", onDown, true)
    }
  }, [])

  if (!selected) return null

  // Above the element when there is room, otherwise below it; docked on phones.
  // The rotate handle sits 28px above the element and is 22px tall, and it
  // rides above the toolbar: the toolbar clears it by 4px, or the handle
  // would cover whichever button lands at the centre. The toolbar may
  // start a little above the desk, in the gap under the header, rather
  // than drop below the element and cover what is under it.
  const desk = document.querySelector(".desk")?.getBoundingClientRect()
  let style: React.CSSProperties
  if (phone || !rect || !desk) {
    style = { left: 8, right: 8, bottom: desk ? window.innerHeight - desk.bottom + 10 : 90 }
  } else {
    const above = rect.top - size.h - 43
    const top = above >= desk.top - 12 ? above : Math.min(rect.bottom + 12, desk.bottom - size.h - 8)
    const left = Math.min(Math.max(desk.left + 8, rect.left + rect.width / 2 - size.w / 2), desk.right - size.w - 8)
    style = { top, left }
  }

  // The context menu for the selection: every action the toolbar and
  // the shortcuts offer, at the cursor. It rides along with whichever
  // toolbar branch is showing below.
  const anyVisible = tops.some((el) => !el.hidden)
  const anyUnlocked = tops.some((el) => !el.locked)
  const menuEl =
    menu && tops.length > 0 ? (
      <div
        role="menu"
        data-context-menu
        data-editor-ui
        style={{ top: Math.min(menu.y, window.innerHeight - 360), left: Math.min(menu.x, window.innerWidth - 232) }}
        className="rise fixed z-[60] w-[220px] rounded-[16px] bg-card/95 p-1.5 text-fg shadow-pop ring-1 ring-hair backdrop-blur-xl"
        onClick={() => setMenu(null)}
      >
        <MenuItem icon={<Copy size={15} />} onClick={duplicateSelection}>
          Duplicate <span className="ml-auto font-mono text-[11px] text-fg-3">Ctrl D</span>
        </MenuItem>
        <MenuItem icon={<FlipHorizontal2 size={15} />} onClick={() => flipSelection("h")}>
          Flip horizontal <span className="ml-auto font-mono text-[11px] text-fg-3">Shift H</span>
        </MenuItem>
        <MenuItem icon={<FlipVertical2 size={15} />} onClick={() => flipSelection("v")}>
          Flip vertical <span className="ml-auto font-mono text-[11px] text-fg-3">Shift V</span>
        </MenuItem>
        <div className="mx-2 my-1 h-px bg-hair" aria-hidden />
        <MenuItem icon={<BringToFront size={15} />} onClick={() => reorderSelection("front")}>
          Bring to front <span className="ml-auto font-mono text-[11px] text-fg-3">Ctrl Shift ]</span>
        </MenuItem>
        <MenuItem icon={<ArrowUp size={15} />} onClick={() => reorderSelection("forward")}>
          Send forward <span className="ml-auto font-mono text-[11px] text-fg-3">Ctrl ]</span>
        </MenuItem>
        <MenuItem icon={<ArrowDown size={15} />} onClick={() => reorderSelection("backward")}>
          Send backward <span className="ml-auto font-mono text-[11px] text-fg-3">Ctrl [</span>
        </MenuItem>
        <MenuItem icon={<SendToBack size={15} />} onClick={() => reorderSelection("back")}>
          Send to back <span className="ml-auto font-mono text-[11px] text-fg-3">Ctrl Shift [</span>
        </MenuItem>
        <div className="mx-2 my-1 h-px bg-hair" aria-hidden />
        <MenuItem icon={anyVisible ? <EyeOff size={15} /> : <Eye size={15} />} onClick={() => setSelectionHidden(anyVisible)}>
          {anyVisible ? "Hide" : "Show"}
        </MenuItem>
        <MenuItem icon={anyUnlocked ? <Lock size={15} /> : <Unlock size={15} />} onClick={() => setSelectionLocked(anyUnlocked)}>
          {anyUnlocked ? "Lock" : "Unlock"}
        </MenuItem>
        <div className="mx-2 my-1 h-px bg-hair" aria-hidden />
        <MenuItem icon={<Trash2 size={15} />} onClick={deleteSelection} danger>
          Delete <span className="ml-auto font-mono text-[11px] text-fg-3">Delete</span>
        </MenuItem>
      </div>
    ) : null

  // Several selected at once: align, distribute and group. Those only
  // apply to top-level free elements; template slots can be selected
  // together but have no geometry of their own to arrange.
  if (multi.length > 1) {
    const topIds = tops.map((el) => el.id)
    const canAlign = tops.length >= 2
    const canDistribute = tops.length >= 3
    const applyAlign = (edge: AlignEdge) =>
      useStudio.getState().update((d) => {
        const next = alignElements(d.elements, topIds, edge)
        if (next) d.elements = next
      }, `align:${edge}`)
    const applyDistribute = (axis: "x" | "y") =>
      useStudio.getState().update((d) => {
        const next = distributeElements(d.elements, topIds, axis)
        if (next) d.elements = next
      }, `distribute:${axis}`)
    const applyGroup = () => {
      const g = groupElements(design.elements, topIds)
      if (!g) return
      useStudio.getState().update((d) => {
        d.elements = g.elements
      }, `group:${g.groupId}`)
      select(`el:${g.groupId}`, "element")
    }
    return (
      <>
        {menuEl}
        <div
          ref={bar}
          role="toolbar"
          aria-label={`${multi.length} selected`}
        data-editor-ui
        style={style}
        className={cx(
          "rise fixed z-40 flex items-center gap-0.5 rounded-[18px] bg-card/95 p-1 text-fg shadow-pop ring-1 ring-hair backdrop-blur-xl",
          !phone && "max-w-[calc(100vw-16px)]",
        )}
      >
        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto">
          <span className="flex h-9 flex-none items-center rounded-[12px] px-2.5 text-[12px] font-[700] text-fg-2">{multi.length} selected</span>
          <Divider />
          <ToolButton label="Align left" disabled={!canAlign} onClick={() => applyAlign("left")}>
            <AlignStartVertical size={15} />
          </ToolButton>
          <ToolButton label="Align centre" disabled={!canAlign} onClick={() => applyAlign("centerX")}>
            <AlignCenterVertical size={15} />
          </ToolButton>
          <ToolButton label="Align right" disabled={!canAlign} onClick={() => applyAlign("right")}>
            <AlignEndVertical size={15} />
          </ToolButton>
          <ToolButton label="Align top" disabled={!canAlign} onClick={() => applyAlign("top")}>
            <AlignStartHorizontal size={15} />
          </ToolButton>
          <ToolButton label="Align middle" disabled={!canAlign} onClick={() => applyAlign("middleY")}>
            <AlignCenterHorizontal size={15} />
          </ToolButton>
          <ToolButton label="Align bottom" disabled={!canAlign} onClick={() => applyAlign("bottom")}>
            <AlignEndHorizontal size={15} />
          </ToolButton>
          <Divider />
          <ToolButton label="Distribute horizontally" disabled={!canDistribute} onClick={() => applyDistribute("x")}>
            <AlignHorizontalDistributeCenter size={15} />
          </ToolButton>
          <ToolButton label="Distribute vertically" disabled={!canDistribute} onClick={() => applyDistribute("y")}>
            <AlignVerticalDistributeCenter size={15} />
          </ToolButton>
          <Divider />
          <ToolButton label="Group" disabled={!canAlign} onClick={applyGroup}>
            <Group size={15} />
          </ToolButton>
          <Divider />
          <ToolButton label="Duplicate" disabled={tops.length === 0} onClick={duplicateSelection}>
            <Copy size={15} />
          </ToolButton>
          <ToolButton label="Delete" disabled={tops.length === 0} onClick={deleteSelection}>
            <Trash2 size={15} />
          </ToolButton>
        </div>
        <Divider />
          <ToolButton
            label="Done"
            onClick={() => {
              ;(document.activeElement as HTMLElement | null)?.blur?.()
              select(null)
            }}
          >
            <X size={15} />
          </ToolButton>
        </div>
      </>
    )
  }

  // Free elements get a geometry toolbar: position, size and rotation
  // by number, which is also the keyboard path for moving them. Each
  // kind adds the one or two style controls it needs: a text box gets
  // size, colour, alignment and bold; a shape its fill; an icon its
  // colour and which icon; an emoji which emoji; a line its kind and
  // dash; a divider its colour and thickness.
  if (kind === "element") {
    const id = selected.slice(3)
    const el = findElement(design.elements, id)
    if (!el) return null
    // Cropping replaces the toolbar with the crop overlay.
    if (cropping === selected) {
      return rect ? <CropOverlay target={selected} rect={rect} /> : null
    }
    const setGeo = (patch: Partial<{ x: number; y: number; w: number; h: number; rotation: number }>) =>
      useStudio.getState().update((d) => {
        d.elements = updateElement(d.elements, id, (e) => ({ ...e, ...patch, rotation: patch.rotation ?? e.rotation }))
      }, `el-geo:${id}`)
    const setElField = (patch: Partial<CanvasElement>, label: string) =>
      useStudio.getState().update((d) => {
        d.elements = updateElement(d.elements, id, (e) => ({ ...e, ...patch }))
      }, label)
    const setElStyle = (patch: Partial<FreeElementStyle>, label: string) => {
      const style = { ...el.style, ...patch }
      // Editing a property a linked text style governs unlinks the element, so a hand tweak is never overwritten later.
      if (patch.textStyle === undefined && TEXT_STYLE_KEYS.some((key) => key in patch)) delete style.textStyle
      setElField({ style }, label)
    }
    const s = el.style ?? {}
    // Blend, blur, shadow, outline, gradient and glass, at a glance.
    const hasEffects = !!(s.blend || s.blur || s.shadow || s.outline || s.gradient || s.glass)
    // A border is the stroke for kinds that do not paint one of their own.
    const borderKind =
      el.type === "text" || el.type === "image" || el.type === "shape" || el.type === "icon" || el.type === "emoji" || el.type === "qr" || el.type === "frame" || el.type === "group"
    // Gradients and glass fill a shape or a frame.
    const fillKind = el.type === "shape" || el.type === "frame"
    const swatches = [design.style.accent, design.style.accent2, design.style.ink, design.style.paper, "#ffffff", "#000000"]
    // How the element follows a page resize: pin to edges, stay centred,
    // stretch, or scale with the page.
    const c = el.constraints ?? {}
    const hMode = c.left && c.right ? "stretch" : c.hCenter ? "center" : c.right ? "right" : "left"
    const vMode = c.top && c.bottom ? "stretch" : c.vCenter ? "middle" : c.bottom ? "bottom" : "top"
    const setConstraints = (next: ElementConstraints, label: string) => {
      const pruned = Object.fromEntries(Object.entries(next).filter(([, v]) => v)) as ElementConstraints
      setElField({ constraints: Object.keys(pruned).length ? pruned : undefined }, label)
    }
    const setHMode = (mode: "left" | "center" | "right" | "stretch") =>
      setConstraints({ ...c, left: mode === "left" || mode === "stretch", right: mode === "right" || mode === "stretch", hCenter: mode === "center" }, `el-constraints:${id}`)
    const setVMode = (mode: "top" | "middle" | "bottom" | "stretch") =>
      setConstraints({ ...c, top: mode === "top" || mode === "stretch", bottom: mode === "bottom" || mode === "stretch", vCenter: mode === "middle" }, `el-constraints:${id}`)
    // Duplicate and z-order only make sense at the top level: a child
    // of a group has no place in the page's list of its own.
    const isTop = design.elements.some((e) => e.id === id)
    // The colour this kind paints with: fill for shapes, stroke for
    // lines and dividers, colour for text and icons. A CSS variable
    // default does not parse as a hex, so the picker falls back to the
    // design colour it stands for.
    const colorKey = el.type === "shape" ? "fill" : el.type === "line" || el.type === "divider" ? "stroke" : "color"
    const rawColor = s[colorKey] as string | undefined
    const colorValue =
      rawColor && /^#[0-9a-f]{6}$/i.test(rawColor) ? rawColor : el.type === "shape" ? design.style.accent : design.style.ink
    const colorLabel =
      el.type === "shape" ? "Fill colour" : el.type === "line" ? "Line colour" : el.type === "divider" ? "Divider colour" : el.type === "icon" ? "Icon colour" : "Text colour"
    const align = s.align ?? "left"
    const weight = s.weight ?? 400
    const toolbar = (
      <div
        ref={bar}
        role="toolbar"
        aria-label={`Edit ${elementName(el)}`}
        data-editor-ui
        style={style}
        className={cx(
          "rise fixed z-40 flex items-center gap-0.5 rounded-[18px] bg-card/95 p-1 text-fg shadow-pop ring-1 ring-hair backdrop-blur-xl",
          !phone && "max-w-[calc(100vw-16px)]",
        )}
      >
        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto">
          <span className="flex h-9 flex-none items-center gap-1.5 rounded-[12px] px-2.5 text-[12px] font-[700] text-fg-2">
            <MousePointerClick size={14} />
            <span className="max-w-[120px] truncate max-md:hidden">{elementName(el)}</span>
          </span>
          <Divider />
          <GeoField label="X" ariaLabel="X position" value={Math.round(el.x)} onChange={(x) => setGeo({ x })} />
          <GeoField label="Y" ariaLabel="Y position" value={Math.round(el.y)} onChange={(y) => setGeo({ y })} />
          <GeoField label="W" ariaLabel="Width" value={Math.round(el.w)} min={8} onChange={(w) => setGeo({ w })} />
          <GeoField label="H" ariaLabel="Height" value={Math.round(el.h)} min={8} onChange={(h) => setGeo({ h })} />
          <GeoField label="Rotation" ariaLabel="Rotation" value={Math.round(el.rotation ?? 0)} min={-180} max={180} suffix="°" onChange={(rotation) => setGeo({ rotation })} />
          {el.type === "text" && (
            <>
              <Divider />
              <GeoField label="Size" ariaLabel="Text size" value={Math.round(s.size ?? 48)} min={12} max={400} onChange={(size) => setElStyle({ size }, `el-size:${id}`)} />
              <ToolButton label="Bold" on={weight >= 700} onClick={() => setElStyle({ weight: weight >= 700 ? undefined : 800 }, `el-weight:${id}`)}>
                <Bold size={15} />
              </ToolButton>
              <ToolButton
                label={`Align ${align}`}
                onClick={() => setElStyle({ align: align === "left" ? "center" : align === "center" ? "right" : "left" }, `el-align:${id}`)}
              >
                {align === "center" ? <AlignCenter size={15} /> : align === "right" ? <AlignRight size={15} /> : <AlignLeft size={15} />}
              </ToolButton>
              <ToolButton ref={fontBtn} label="Font" on={!!s.font} onClick={() => !justClosed(fontBtn.current) && setPop(pop === "font" ? null : "font")}>
                <Type size={15} />
              </ToolButton>
              <ToolButton ref={textfxBtn} label="Text effects" on={hasTextEffect(s.effect)} onClick={() => !justClosed(textfxBtn.current) && setPop(pop === "textfx" ? null : "textfx")}>
                <ALargeSmall size={15} />
              </ToolButton>
              <ToolButton ref={layoutBtn} label="Text layout" on={!!(s.layout?.fit || s.layout?.wrap || s.layout?.hyphens || s.layout?.list)} onClick={() => !justClosed(layoutBtn.current) && setPop(pop === "layout" ? null : "layout")}>
                <Rows3 size={15} />
              </ToolButton>
            </>
          )}
          {el.type === "line" && (
            <>
              <Divider />
              <div className="flex-none" onPointerDown={(e) => e.stopPropagation()}>
                <Segmented
                  size="sm"
                  value={el.line?.kind ?? "line"}
                  onChange={(kind) => setElField({ line: { kind, dashed: el.line?.dashed } }, `el-line:${id}`)}
                  options={[
                    { value: "line", label: <Minus size={14} />, title: "Line" },
                    { value: "arrow", label: <ArrowRight size={14} />, title: "Arrow" },
                    { value: "arrow-both", label: <MoveHorizontal size={14} />, title: "Double arrow" },
                  ]}
                />
              </div>
              <ToolButton
                label="Dashed line"
                on={!!el.line?.dashed}
                onClick={() => setElField({ line: { kind: el.line?.kind ?? "line", dashed: !el.line?.dashed } }, `el-dash:${id}`)}
              >
                <svg width="18" height="6" aria-hidden>
                  <line x1="0" y1="3" x2="18" y2="3" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
                </svg>
              </ToolButton>
            </>
          )}
          {el.type === "divider" && (
            <>
              <Divider />
              <GeoField label="Thick" ariaLabel="Divider thickness" value={Math.round(s.strokeWidth ?? 2)} min={1} max={24} onChange={(strokeWidth) => setElStyle({ strokeWidth }, `el-thick:${id}`)} />
            </>
          )}
          {(el.type === "text" || el.type === "shape" || el.type === "icon" || el.type === "line" || el.type === "divider") && (
            <>
              <Divider />
              <ToolButton ref={colorBtn} label={colorLabel} onClick={() => !justClosed(colorBtn.current) && setPop(pop === "color" ? null : "color")}>
                <span
                  className="round size-[18px] rounded-full ring-2 ring-hair-2"
                  style={{ background: colorValue }}
                />
              </ToolButton>
            </>
          )}
          {el.type === "shape" && (
            <ToolButton ref={shapeBtn} label="Change shape" onClick={() => !justClosed(shapeBtn.current) && setPop(pop === "shape" ? null : "shape")}>
              <Shapes size={15} />
            </ToolButton>
          )}
          {el.type === "icon" && (
            <ToolButton ref={iconBtn} label="Change icon" onClick={() => !justClosed(iconBtn.current) && setPop(pop === "icon" ? null : "icon")}>
              <LayoutGrid size={15} />
            </ToolButton>
          )}
          {el.type === "emoji" && (
            <ToolButton ref={emojiBtn} label="Change emoji" onClick={() => !justClosed(emojiBtn.current) && setPop(pop === "emoji" ? null : "emoji")}>
              <Smile size={15} />
            </ToolButton>
          )}
          {el.type === "image" && (
            <>
              <Divider />
              <ToolButton label="Crop" onClick={() => setCropping(`el:${id}`)}>
                <Crop size={15} />
              </ToolButton>
              <ToolButton
                label={cuttingBg ? "Removing background…" : "Remove background"}
                disabled={cuttingBg || !resolvePhoto(el, design).src}
                onClick={() => {
                  const src = resolvePhoto(el, design).src
                  if (!src || cuttingBg) return
                  setCuttingBg(true)
                  void removeBackground(src)
                    .then((cut) => {
                      if (el.photo) {
                        useStudio.getState().update((d) => Object.assign(d.content.photo, { src: cut }), `el-bg:${id}`)
                      } else {
                        setElField({ src: cut }, `el-bg:${id}`)
                      }
                      toast("Background removed", { tone: "success" })
                    })
                    .catch((e: unknown) => toast(e instanceof Error ? e.message : "Couldn’t remove the background", { tone: "error" }))
                    .finally(() => setCuttingBg(false))
                }}
              >
                <Scissors size={15} />
              </ToolButton>
              <ToolButton ref={frameBtn} label="Frame" onClick={() => !justClosed(frameBtn.current) && setPop(pop === "frame" ? null : "frame")}>
                <Frame size={15} />
              </ToolButton>
              <ToolButton ref={adjustBtn} label="Adjust" on={!!el.adjust} onClick={() => !justClosed(adjustBtn.current) && setPop(pop === "adjust" ? null : "adjust")}>
                <SlidersHorizontal size={15} />
              </ToolButton>
            </>
          )}
          <ToolButton ref={effectsBtn} label="Effects" on={hasEffects} onClick={() => !justClosed(effectsBtn.current) && setPop(pop === "effects" ? null : "effects")}>
            <Sparkles size={15} />
          </ToolButton>
          {isTop && (
            <ToolButton
              ref={constraintsBtn}
              label="Constraints"
              on={!!(c.scale || c.left || c.right || c.top || c.bottom || c.hCenter || c.vCenter)}
              onClick={() => !justClosed(constraintsBtn.current) && setPop(pop === "constraints" ? null : "constraints")}
            >
              <Pin size={15} />
            </ToolButton>
          )}
          <Divider />
          <ToolButton label="Duplicate (Ctrl+D)" disabled={!isTop} onClick={duplicateSelection}>
            <Copy size={15} />
          </ToolButton>
          <ToolButton label="Flip horizontal (Shift+H)" onClick={() => flipSelection("h")}>
            <FlipHorizontal2 size={15} />
          </ToolButton>
          <ToolButton label="Flip vertical (Shift+V)" onClick={() => flipSelection("v")}>
            <FlipVertical2 size={15} />
          </ToolButton>
          <ToolButton label="Bring to front (Ctrl+Shift+])" disabled={!isTop} onClick={() => reorderSelection("front")}>
            <BringToFront size={15} />
          </ToolButton>
          <ToolButton label="Send to back (Ctrl+Shift+[)" disabled={!isTop} onClick={() => reorderSelection("back")}>
            <SendToBack size={15} />
          </ToolButton>
        </div>
        <Divider />
        {el.type === "group" && (
          <>
            <ToolButton
              label="Ungroup"
              onClick={() => {
                const kids = (el.children ?? []).map((c) => `el:${c.id}`)
                const next = ungroupElement(design.elements, el.id)
                if (!next) return
                useStudio.getState().update((d) => {
                  d.elements = next
                }, `ungroup:${el.id}`)
                useEditor.getState().selectMany(kids)
              }}
            >
              <Ungroup size={15} />
            </ToolButton>
            <Divider />
          </>
        )}
        <ToolButton
          label="Done"
          onClick={() => {
            ;(document.activeElement as HTMLElement | null)?.blur?.()
            select(null)
          }}
        >
          <X size={15} />
        </ToolButton>
      </div>
    )
    return (
      <>
        {toolbar}
        {menuEl}
        <Popover open={pop === "color"} onClose={closePop("color")} anchor={colorBtn} width={268} title={colorLabel}>
          <div className="grid gap-3 p-3">
            <ColorPicker
              value={colorValue}
              onChange={(v) => setElStyle({ [colorKey]: v } as Partial<FreeElementStyle>, `el-${colorKey}:${id}`)}
              swatches={[design.style.accent, design.style.accent2, design.style.ink, design.style.paper, "#ffffff", "#000000"]}
            />
          </div>
        </Popover>
        <Popover open={pop === "shape"} onClose={closePop("shape")} anchor={shapeBtn} width={268} title="Change shape">
          <ShapePicker
            onPick={(shape) => {
              setElField({ shape }, `el-shape:${id}`)
              setPop(null)
            }}
          />
        </Popover>
        <Popover open={pop === "icon"} onClose={closePop("icon")} anchor={iconBtn} width={268} title="Change icon">
          <IconPicker
            onPick={(icon) => {
              setElField({ icon }, `el-icon:${id}`)
              setPop(null)
            }}
          />
        </Popover>
        <Popover open={pop === "emoji"} onClose={closePop("emoji")} anchor={emojiBtn} width={300} title="Change emoji">
          <EmojiPicker
            onPick={(emoji) => {
              setElField({ text: emoji }, `el-emoji:${id}`)
              setPop(null)
            }}
          />
        </Popover>
        <Popover open={pop === "frame"} onClose={closePop("frame")} anchor={frameBtn} width={260} title="Frame">
          <div className="grid grid-cols-3 gap-1.5 p-2">
            {IMAGE_MASKS.map((m) => (
              <button
                key={m.id}
                type="button"
                title={m.label}
                aria-label={`${m.label} frame`}
                aria-pressed={(el.mask ?? "none") === m.id}
                onClick={() => {
                  setElField({ mask: m.id === "none" ? undefined : m.id }, `el-mask:${id}`)
                  setPop(null)
                }}
                className={cx(
                  "press grid place-items-center gap-1 rounded-[12px] p-2 text-[11px] font-[650] transition-colors",
                  (el.mask ?? "none") === m.id ? "bg-fg text-bg" : "bg-card-2/60 text-fg-2 hover:bg-card-2 hover:text-fg",
                )}
              >
                <span className="block size-7 bg-[var(--accent)]" style={{ borderRadius: m.radius }} />
                {m.label}
              </button>
            ))}
          </div>
        </Popover>
        <Popover open={pop === "effects"} onClose={closePop("effects")} anchor={effectsBtn} width={320} title="Effects">
          <div className="grid gap-4 p-3.5">
            <Select
              label="Blend mode"
              value={s.blend ?? "normal"}
              options={BLEND_MODES}
              onChange={(blend) => setElStyle({ blend: blend === "normal" ? undefined : blend }, `el-blend:${id}`)}
            />
            <Slider
              label="Blur"
              value={s.blur ?? 0}
              min={0}
              max={20}
              step={1}
              defaultValue={0}
              format={(v) => `${v}px`}
              onChange={(blur) => setElStyle({ blur: blur === 0 ? undefined : blur }, `el-blur:${id}`)}
            />
            <div>
              <Label>Finish</Label>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  aria-pressed={!!s.shadow}
                  onClick={() => setElStyle({ shadow: s.shadow ? undefined : true }, `el-shadow:${id}`)}
                  className={cx(
                    "press flex h-9 items-center gap-1.5 rounded-[12px] px-3 text-[12.5px] font-[650] transition-colors",
                    s.shadow ? "bg-fg text-bg" : "bg-card-2 text-fg-2 hover:text-fg",
                  )}
                >
                  Shadow
                </button>
                {fillKind && (
                  <button
                    type="button"
                    aria-pressed={!!s.glass}
                    onClick={() => setElStyle({ glass: s.glass ? undefined : true }, `el-glass:${id}`)}
                    className={cx(
                      "press flex h-9 items-center gap-1.5 rounded-[12px] px-3 text-[12.5px] font-[650] transition-colors",
                      s.glass ? "bg-fg text-bg" : "bg-card-2 text-fg-2 hover:text-fg",
                    )}
                  >
                    Glass
                  </button>
                )}
              </div>
            </div>
            <div className="grid gap-4">
              <Slider
                label="Outline width"
                value={s.outline?.width ?? 0}
                min={0}
                max={8}
                step={1}
                defaultValue={0}
                format={(v) => `${v}px`}
                onChange={(width) => setElStyle({ outline: width === 0 ? undefined : { color: s.outline?.color ?? "#ffffff", width } }, `el-outline:${id}`)}
              />
              {s.outline && (
                <SwatchRow
                  label="Outline colour"
                  value={s.outline.color}
                  swatches={swatches}
                  onChange={(color) => setElStyle({ outline: color ? { color, width: s.outline!.width } : undefined }, `el-outline-c:${id}`)}
                />
              )}
            </div>
            {borderKind && (
              <div className="grid gap-4">
                <Slider
                  label="Border width"
                  value={s.strokeWidth ?? 0}
                  min={0}
                  max={12}
                  step={1}
                  defaultValue={0}
                  format={(v) => `${v}px`}
                  onChange={(strokeWidth) =>
                    setElStyle(strokeWidth === 0 ? { stroke: undefined, strokeWidth: undefined } : { stroke: s.stroke ?? design.style.ink, strokeWidth }, `el-border:${id}`)
                  }
                />
                {s.stroke && (
                  <SwatchRow
                    label="Border colour"
                    value={s.stroke}
                    swatches={swatches}
                    onChange={(stroke) => setElStyle(stroke ? { stroke } : { stroke: undefined, strokeWidth: undefined }, `el-border-c:${id}`)}
                  />
                )}
                <Slider
                  label="Corner radius"
                  value={s.radius ?? 0}
                  min={0}
                  max={48}
                  step={1}
                  defaultValue={0}
                  format={(v) => `${v}px`}
                  onChange={(radius) => setElStyle({ radius: radius === 0 ? undefined : radius }, `el-radius:${id}`)}
                />
              </div>
            )}
            {fillKind && (
              <div>
                <Label>Gradient</Label>
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    title="No gradient"
                    aria-label="No gradient"
                    aria-pressed={!s.gradient}
                    onClick={() => setElStyle({ gradient: undefined }, `el-grad:${id}`)}
                    className={cx(
                      "press relative grid size-9 place-items-center overflow-hidden rounded-[10px] bg-card-2 ring-2 transition-shadow",
                      !s.gradient ? "ring-fg" : "ring-transparent",
                    )}
                  >
                    <span className="absolute h-[2px] w-10 rotate-45 bg-red-500/80" />
                  </button>
                  {GRADIENT_PRESETS.map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      title={p.name}
                      aria-label={`${p.name} gradient`}
                      aria-pressed={s.gradient?.from === p.from && s.gradient?.to === p.to}
                      onClick={() => setElStyle({ gradient: { from: p.from, to: p.to, angle: p.angle } }, `el-grad:${id}`)}
                      className={cx("press size-9 rounded-[10px] ring-2 transition-shadow", s.gradient?.from === p.from && s.gradient?.to === p.to ? "ring-fg" : "ring-transparent")}
                      style={{ background: gradientCss(p) }}
                    />
                  ))}
                </div>
                {s.gradient && (
                  <div className="mt-3 grid gap-4">
                    <SwatchRow
                      label="From"
                      value={s.gradient.from}
                      swatches={swatches}
                      onChange={(from) => from && setElStyle({ gradient: { ...s.gradient!, from } }, `el-grad-f:${id}`)}
                    />
                    <SwatchRow
                      label="To"
                      value={s.gradient.to}
                      swatches={swatches}
                      onChange={(to) => to && setElStyle({ gradient: { ...s.gradient!, to } }, `el-grad-t:${id}`)}
                    />
                    <Slider
                      label="Angle"
                      value={s.gradient.angle}
                      min={0}
                      max={360}
                      step={15}
                      defaultValue={135}
                      format={(v) => `${v}°`}
                      onChange={(angle) => setElStyle({ gradient: { ...s.gradient!, angle } }, `el-grad-a:${id}`)}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </Popover>
        <Popover open={pop === "constraints"} onClose={closePop("constraints")} anchor={constraintsBtn} width={300} title="Constraints">
          <div className="grid gap-4 p-3.5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] font-[650]">Scale with the page</span>
              <Switch checked={!!c.scale} onChange={(scale) => setConstraints({ ...c, scale: scale || undefined }, `el-scale:${id}`)} label="Scale with the page" />
            </div>
            <Segmented
              label="Horizontal"
              value={hMode}
              disabled={!!c.scale}
              onChange={setHMode}
              options={[
                { value: "left", label: "Left" },
                { value: "center", label: "Centre" },
                { value: "right", label: "Right" },
                { value: "stretch", label: "Stretch" },
              ]}
            />
            <Segmented
              label="Vertical"
              value={vMode}
              disabled={!!c.scale}
              onChange={setVMode}
              options={[
                { value: "top", label: "Top" },
                { value: "middle", label: "Middle" },
                { value: "bottom", label: "Bottom" },
                { value: "stretch", label: "Stretch" },
              ]}
            />
            <p className="text-[12px] leading-[1.45] text-fg-3">
              Pinned elements keep their distance from the page edge when the size changes. A scaled element grows with the page instead.
            </p>
          </div>
        </Popover>
        <Popover open={pop === "textfx"} onClose={closePop("textfx")} anchor={textfxBtn} width={320} title="Text effects">
          <TextEffectsControls
            value={s.effect}
            allowCurve
            swatches={swatches}
            onChange={(effect) => setElField({ style: withTextEffect(el.style, effect) }, `el-fx:${id}`)}
          />
        </Popover>
        <Popover open={pop === "font"} onClose={closePop("font")} anchor={fontBtn} width={320} title="Font">
          <div className="grid gap-4 p-3.5">
            <Select
              label="Text style"
              value={s.textStyle ?? ""}
              options={[
                { value: "", label: "None" },
                ...TEXT_STYLE_IDS.map((id) => ({ value: id, label: TEXT_STYLE_NAMES[id] })),
              ]}
              onChange={(v) => {
                const id = v as TextStyleId | ""
                if (!id) return setElStyle({ textStyle: undefined }, `el-ts:${id}`)
                setElStyle(freeLinkProps(textStyles(design.style)[id]), `el-ts:${id}`)
              }}
            />
            <div onPointerDown={(e) => e.stopPropagation()}>
            <FontSelect value={s.font ?? ""} onChange={(font) => setElStyle({ font: font || undefined }, `el-font:${id}`)} extra={[{ value: "", label: "Design font" }]} width={280} label="Text font" />
            </div>
            <VariableAxesControls fontId={s.font || design.style.bodyFont} value={s.variation} onChange={(variation) => setElStyle({ variation }, `el-var:${id}`)} />
            <OpenTypeControls value={s.otf} onChange={(otf) => setElStyle({ otf }, `el-otf:${id}`)} />
          </div>
        </Popover>
        <Popover open={pop === "layout"} onClose={closePop("layout")} anchor={layoutBtn} width={320} title="Text layout">
          <TextLayoutControls value={s.layout} allowFit onChange={(layout) => setElStyle({ layout }, `el-layout:${id}`)} />
        </Popover>
        <Popover open={pop === "adjust"} onClose={closePop("adjust")} anchor={adjustBtn} width={340} title="Adjust">
          <div className="p-3.5">
            <AdjustControls
              value={el.adjust}
              cutoutFx={el.cutoutFx}
              src={resolvePhoto(el, design).src}
              bakeKey={`el-${id}`}
              onChange={(adjust) => setElField({ adjust }, `el-adjust:${id}`)}
              onCutoutFxChange={(cutoutFx) => setElField({ cutoutFx }, `el-adjust:${id}`)}
              onBaked={(url) => setElField({ adjustedSrc: url }, `el-adjust:${id}`)}
            />
          </div>
        </Popover>
      </>
    )
  }

  const text = kind === "text"
  const align = o.align ?? "left"
  const weight = o.weight ?? 0
  const label = pathLabel(selected)
  // Cropping the design's photo replaces its toolbar with the crop overlay.
  if (cropping === "photo") {
    return rect ? <CropOverlay target="photo" rect={rect} /> : null
  }
  const hidePhoto = () =>
    useStudio.getState().update((d) => {
      if (!d.hidden.includes("photo")) d.hidden.push("photo")
    })

  const copyStyle = () => {
    setClipboard(o)
    toast("Style copied. Select another element and paste it.")
  }
  const pasteStyle = () => {
    if (!clipboard) return
    setElementStyle(selected, null)
    setElementStyle(selected, clipboard, `paste:${selected}`)
    toast("Style pasted", { tone: "success" })
  }
  const reset = () => {
    setElementStyle(selected, null)
    toast(`${label} reset to the template’s style`)
  }
  const hide = () => {
    const k = selected
    if (kind === "photo") hidePhoto()
    else setElementStyle(k, { hidden: true })
    select(null)
    toast(`${label} hidden`, {
      action: {
        label: "Undo",
        run: () => useStudio.getState().undo(),
      },
    })
  }

  return (
    <>
      {menuEl}
      <div
        ref={bar}
        role="toolbar"
        aria-label={`Edit ${label}`}
        data-editor-ui
        style={style}
        className={cx(
          "rise fixed z-40 flex items-center gap-0.5 rounded-[18px] bg-card/95 p-1 text-fg shadow-pop ring-1 ring-hair backdrop-blur-xl",
          !phone && "max-w-[calc(100vw-16px)]",
        )}
      >
        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto">
          <span className="flex h-9 flex-none items-center gap-1.5 rounded-[12px] px-2.5 text-[12px] font-[700] text-fg-2">
            {text ? <Type size={14} /> : <ImagePlus size={14} />}
            <span className="max-w-[120px] truncate max-md:hidden">{label}</span>
          </span>
          <Divider />
          {text ? (
            <>
              <div className="w-[150px] flex-none [&_button]:h-9 [&_button]:text-[13px]" onPointerDown={(e) => e.stopPropagation()}>
                <FontSelect value={o.font ?? ""} onChange={(font) => set({ font })} extra={[{ value: "", label: "Design font" }]} width={240} />
              </div>
              <ToolButton label="Smaller" onClick={() => set({ size: Math.max(0.3, Math.round(((o.size ?? 1) - 0.1) * 100) / 100) })}>
                <Minus size={15} />
              </ToolButton>
              <button
                type="button"
                title="Reset size"
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => set({ size: 1 })}
                className="h-9 w-11 flex-none rounded-[10px] font-mono text-[12px] tabular-nums text-fg-2 hover:bg-card-2"
              >
                {Math.round((o.size ?? 1) * 100)}%
              </button>
              <ToolButton label="Bigger" onClick={() => set({ size: Math.min(4, Math.round(((o.size ?? 1) + 0.1) * 100) / 100) })}>
                <Plus size={15} />
              </ToolButton>
              <Divider />
              <ToolButton label="Bold" on={weight >= 700} onClick={() => set({ weight: weight >= 700 ? undefined : 800 })}>
                <Bold size={15} />
              </ToolButton>
              <ToolButton label="Italic" on={!!o.italic} onClick={() => set({ italic: !o.italic })}>
                <Italic size={15} />
              </ToolButton>
              <ToolButton label="Underline" on={!!o.underline} onClick={() => set({ underline: !o.underline })}>
                <Underline size={15} />
              </ToolButton>
              <ToolButton
                label={`Align ${align}`}
                on={!!o.align}
                onClick={() => set({ align: align === "left" ? "center" : align === "center" ? "right" : undefined })}
              >
                {align === "center" ? <AlignCenter size={15} /> : align === "right" ? <AlignRight size={15} /> : <AlignLeft size={15} />}
              </ToolButton>
              <ToolButton ref={colorBtn} label="Text colour" onClick={() => !justClosed(colorBtn.current) && setPop(pop === "color" ? null : "color")}>
                <span
                  className="round size-[18px] rounded-full ring-2 ring-hair-2"
                  style={{ background: o.color ?? "conic-gradient(from 90deg, #ff5f6d, #ffc371, #47e891, #2fb3ff, #a66bff, #ff5f6d)" }}
                />
              </ToolButton>
            </>
          ) : (
            <>
              <ToolButton label="Crop" onClick={() => setCropping("photo")}>
                <Crop size={15} />
              </ToolButton>
              <Button size="sm" variant="ghost" onPointerDown={(e) => e.preventDefault()} onClick={() => onOpenPanel("photo")}>
                <ImagePlus size={14} /> Replace or adjust
              </Button>
            </>
          )}
        </div>
        <Divider />
        <ToolButton ref={styleBtn} label="All style options" on={pop === "style"} onClick={() => !justClosed(styleBtn.current) && setPop(pop === "style" ? null : "style")}>
          <SlidersHorizontal size={15} />
        </ToolButton>
        <ToolButton ref={moreBtn} label="More" onClick={() => !justClosed(moreBtn.current) && setPop(pop === "more" ? null : "more")}>
          <MoreHorizontal size={16} />
        </ToolButton>
        <ToolButton
          label="Done"
          onClick={() => {
            ;(document.activeElement as HTMLElement | null)?.blur?.()
            select(null)
          }}
        >
          <X size={15} />
        </ToolButton>
      </div>

      <Popover open={pop === "color"} onClose={closePop("color")} anchor={colorBtn} width={268} title="Text colour">
        <div className="grid gap-3 p-3">
          <ColorPicker
            value={o.color ?? design.style.ink}
            onChange={(color) => setElementStyle(selected, { color }, `el:${selected}:color`)}
            swatches={[design.style.accent, design.style.accent2, design.style.ink, design.style.paper, "#ffffff", "#000000"]}
          />
          <Button size="sm" variant="ghost" onClick={() => set({ color: undefined })}>
            <RotateCcw size={13} /> Template colour
          </Button>
        </div>
      </Popover>

      <Popover open={pop === "style"} onClose={closePop("style")} anchor={styleBtn} width={316} title={`${label} style`}>
        <ElementStylePanel k={selected} text={text} />
      </Popover>

      <Popover open={pop === "more"} onClose={closePop("more")} anchor={moreBtn} width={240} title="More">
        <div className="grid gap-0.5 p-1.5" onClick={() => setPop(null)}>
          <MenuItem icon={<Copy size={15} />} onClick={copyStyle}>
            Copy style
          </MenuItem>
          <MenuItem icon={<ClipboardPaste size={15} />} onClick={pasteStyle} disabled={!clipboard}>
            Paste style
          </MenuItem>
          <MenuItem icon={<RotateCcw size={15} />} onClick={reset} disabled={!Object.keys(o).length}>
            Reset style
          </MenuItem>
          <MenuItem icon={<PanelLeft size={15} />} onClick={() => onOpenPanel(text ? "text" : "photo")}>
            {text ? "Edit in Content panel" : "Open Photo panel"}
          </MenuItem>
          <MenuItem icon={<EyeOff size={15} />} onClick={hide} danger>
            Hide {text ? "this text" : "photo"}
          </MenuItem>
        </div>
      </Popover>
    </>
  )
}

function MenuItem({ icon, children, onClick, disabled, danger }: { icon: ReactNode; children: ReactNode; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cx(
        "press flex h-10 items-center gap-2.5 rounded-[12px] px-2.5 text-left text-[13.5px] font-[600] transition-colors hover:bg-card-2 disabled:pointer-events-none disabled:opacity-40",
        danger ? "text-red-500" : "text-fg",
      )}
    >
      <span className="text-fg-3">{icon}</span>
      {children}
    </button>
  )
}

const pct = (v: number) => `${Math.round(v * 100)}%`

/** Every style option for one element. */
export function ElementStylePanel({ k, text }: { k: string; text: boolean }) {
  const design = useCurrent()
  const o: ElementStyle = design.overrides?.[k] ?? {}
  const set = (patch: Partial<ElementStyle>, key?: string) => setElementStyle(k, patch, key)
  const s = design.style
  const weights = getFont(o.font || s.headingFont).weights
  const swatches = [s.accent, s.accent2, s.ink, s.paper, "#ffffff", "#111214"]
  const value = getPath(design.content, k)

  return (
    <div className="grid gap-4 p-3.5">
      {text && (
        <>
          <Select
            label="Text style"
            value={o.textStyle ?? ""}
            options={[
              { value: "", label: "None" },
              ...TEXT_STYLE_IDS.map((id) => ({ value: id, label: TEXT_STYLE_NAMES[id] })),
            ]}
            onChange={(v) => {
              const id = v as TextStyleId | ""
              if (!id) return set({ textStyle: undefined })
              set(templateLinkProps(textStyles(s)[id]))
            }}
          />
          <FontSelect label="Font" value={o.font ?? ""} onChange={(font) => set({ font })} extra={[{ value: "", label: "Design font" }]} />
          <VariableAxesControls fontId={o.font || s.headingFont} value={o.variation} onChange={(variation) => set({ variation })} />
          <OpenTypeControls value={o.otf} onChange={(otf) => set({ otf })} />
          <div>
            <Label>Weight</Label>
            <div className="flex flex-wrap gap-1">
              {[0, ...weights].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => set({ weight: w || undefined })}
                  className={cx(
                    "press h-8 min-w-10 rounded-[11px] px-2 font-mono text-[12px] transition-colors",
                    (o.weight ?? 0) === w ? "bg-fg text-bg" : "bg-card-2 text-fg-2 hover:text-fg",
                  )}
                >
                  {w || "Auto"}
                </button>
              ))}
            </div>
          </div>
          <Slider label="Size" value={o.size ?? 1} min={0.3} max={4} step={0.05} defaultValue={1} format={pct} onChange={(size) => set({ size }, `el:${k}:size`)} />

          <SwatchRow label="Colour" value={o.color} swatches={swatches} onChange={(color) => set({ color }, `el:${k}:color`)} />
          <SwatchRow label="Highlight" value={o.highlight} swatches={swatches} onChange={(highlight) => set({ highlight }, `el:${k}:hl`)} />

          <div className="grid grid-cols-2 gap-2">
            <Segmented
              label="Case"
              size="sm"
              value={o.case ?? null}
              onChange={(c) => set({ case: c ?? undefined })}
              options={[
                { value: null, label: "—", title: "As written" },
                { value: "upper", label: "AA", title: "Uppercase" },
                { value: "title", label: "Aa", title: "Title Case" },
                { value: "lower", label: "aa", title: "Lowercase" },
              ]}
            />
            <Segmented
              label="Align"
              size="sm"
              value={o.align ?? null}
              onChange={(align) => set({ align: align ?? undefined })}
              options={[
                { value: null, label: "—", title: "Template" },
                { value: "left", label: <AlignLeft size={14} />, title: "Left" },
                { value: "center", label: <AlignCenter size={14} />, title: "Centre" },
                { value: "right", label: <AlignRight size={14} />, title: "Right" },
              ]}
            />
          </div>

          <div>
            <Label>Effects</Label>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  ["italic", <Italic key="i" size={14} />, "Italic"],
                  ["underline", <Underline key="u" size={14} />, "Underline"],
                  ["strike", <Strikethrough key="s" size={14} />, "Strike"],
                  ["shadow", <span key="sh" className="font-[800] [text-shadow:0_2px_6px_rgb(0_0_0/0.45)]">S</span>, "Shadow"],
                ] as const
              ).map(([key, icon, name]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => set({ [key]: !o[key] })}
                  aria-pressed={!!o[key]}
                  className={cx(
                    "press flex h-9 items-center gap-1.5 rounded-[12px] px-3 text-[12.5px] font-[650] transition-colors",
                    o[key] ? "bg-fg text-bg" : "bg-card-2 text-fg-2 hover:text-fg",
                  )}
                >
                  {icon}
                  {name}
                </button>
              ))}
            </div>
          </div>

          <Slider label="Letter spacing" value={o.tracking ?? 0} min={-0.1} max={0.4} step={0.005} defaultValue={0} format={(v) => `${v.toFixed(3)}em`} onChange={(tracking) => set({ tracking }, `el:${k}:tr`)} />
          <Slider label="Line height" value={o.leading ?? 1.25} min={0.8} max={2.4} step={0.05} defaultValue={1.25} format={(v) => v.toFixed(2)} onChange={(leading) => set({ leading }, `el:${k}:lh`)} />
          <div>
            <Label>Text effects</Label>
            <div className="rounded-[16px] bg-card-2/50 shadow-[inset_0_0_0_1px_var(--hair)]">
              <TextEffectsControls value={o.effect} swatches={swatches} onChange={(effect) => set({ effect })} />
            </div>
          </div>
          <div>
            <Label>Text layout</Label>
            <div className="rounded-[16px] bg-card-2/50 shadow-[inset_0_0_0_1px_var(--hair)]">
              <TextLayoutControls value={o.layout} onChange={(layout) => set({ layout })} />
            </div>
          </div>
        </>
      )}
      <Slider label="Opacity" value={o.opacity ?? 1} min={0.1} max={1} step={0.01} defaultValue={1} format={pct} onChange={(opacity) => set({ opacity }, `el:${k}:op`)} />
      <Slider label="Rotate" value={o.rotate ?? 0} min={-30} max={30} step={0.5} defaultValue={0} format={(v) => `${v}°`} onChange={(rotate) => set({ rotate }, `el:${k}:rot`)} />

      {text && typeof value === "string" && (
        <p className="rounded-[12px] bg-card-2 px-3 py-2 text-[11.5px] leading-[1.45] text-fg-3">
          Click the text on the design to type. Press Enter or Esc when you’re done.
        </p>
      )}
      <Button variant="ghost" size="sm" onClick={() => setElementStyle(k, null)} disabled={!Object.keys(o).length}>
        <RotateCcw size={13} /> Reset to template
      </Button>
    </div>
  )
}

function SwatchRow({ label, value, swatches, onChange }: { label: string; value?: string; swatches: string[]; onChange: (v: string | undefined) => void }) {
  const btn = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const unique = [...new Set(swatches.map((x) => x.toLowerCase()))]
  return (
    <div>
      <Label>{label}</Label>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          title="None"
          onClick={() => onChange(undefined)}
          className={cx(
            "press round relative grid size-8 place-items-center overflow-hidden rounded-full bg-card-2 ring-2 transition-shadow",
            !value ? "ring-fg" : "ring-transparent",
          )}
        >
          <span className="absolute h-[2px] w-9 rotate-45 bg-red-500/80" />
        </button>
        {unique.map((c) => (
          <button
            key={c}
            type="button"
            title={c}
            onClick={() => onChange(c)}
            className={cx("press round size-8 rounded-full ring-2 ring-offset-2 ring-offset-card transition-shadow", value?.toLowerCase() === c ? "ring-fg" : "ring-hair")}
            style={{ background: c }}
          />
        ))}
        <button
          ref={btn}
          type="button"
          title="Custom colour"
          onClick={() => !justClosed(btn.current) && setOpen(!open)}
          className="press round size-8 rounded-full ring-2 ring-hair"
          style={{ background: "conic-gradient(from 90deg, #ff5f6d, #ffc371, #47e891, #2fb3ff, #a66bff, #ff5f6d)" }}
        />
      </div>
      <Popover open={open} onClose={() => setOpen(false)} anchor={btn} width={260} title={label}>
        <div className="p-3">
          <ColorPicker value={value ?? "#111214"} onChange={onChange} swatches={swatches} />
        </div>
      </Popover>
    </div>
  )
}

const HINT_KEY = "paperlume:edit-hint"
const subscribeNoop = () => () => {}

/** A one-time nudge that the design itself is editable. Gone after the first selection. */
export function EditHint({ phone }: { phone: boolean }) {
  const seen = useSyncExternalStore(
    subscribeNoop,
    () => localStorage.getItem(HINT_KEY) === "1",
    () => true,
  )
  const selected = useEditor((s) => s.selected)
  const [gone, setGone] = useState(false)
  useEffect(() => {
    if (selected && !seen) localStorage.setItem(HINT_KEY, "1")
  }, [selected, seen])
  if (seen || gone || selected) return null
  return (
    <div className="rise pointer-events-none fixed inset-x-0 top-[70px] z-30 flex justify-center px-4 md:left-[378px] lg:left-[422px]">
      <button
        type="button"
        onClick={() => {
          localStorage.setItem(HINT_KEY, "1")
          setGone(true)
        }}
        className="press pointer-events-auto flex items-center gap-2 rounded-full bg-fg py-2 pl-3 pr-4 text-[12.5px] font-[650] text-bg shadow-pop"
      >
        <MousePointerClick size={15} className="text-volt" />
        {phone ? "Tap any text on the design to edit it" : "Click any text on the design to edit it and change its style"}
      </button>
    </div>
  )
}
