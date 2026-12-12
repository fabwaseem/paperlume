"use client"

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ClipboardPaste,
  Copy,
  EyeOff,
  ImagePlus,
  Italic,
  Minus,
  MoreHorizontal,
  PanelLeft,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Strikethrough,
  Type,
  Underline,
  X,
} from "lucide-react"
import { MousePointerClick } from "lucide-react"
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import type { ElementStyle } from "@/lib/design"
import { elementName, findElement, updateElement } from "@/lib/elements"
import { getPath, pathLabel, setPath, useEditor } from "@/lib/editor"
import { ensureFont, getFont } from "@/lib/fonts"
import { useCurrent, useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import type { EditHooks } from "@/templates/kit"
import { FontSelect } from "./panels/StylePanel"
import { Button, ColorPicker, cx, justClosed, Label, Popover, Segmented, Slider } from "./ui"

/** Neutral values: setting one of these removes the property instead. */
const NEUTRAL: Partial<Record<keyof ElementStyle, unknown>> = { size: 1, opacity: 1, rotate: 0, tracking: 0 }

/** Writes part of an element's style; empty and neutral values are removed. */
export function setElementStyle(k: string, patch: Partial<ElementStyle> | null, coalesce?: string) {
  useStudio.getState().update((d) => {
    d.overrides ??= {}
    if (!patch) {
      delete d.overrides[k]
      return
    }
    const next: Record<string, unknown> = { ...d.overrides[k], ...patch }
    for (const [key, v] of Object.entries(next)) {
      if (v === undefined || v === "" || v === false || NEUTRAL[key as keyof ElementStyle] === v) delete next[key]
    }
    if (Object.keys(next).length) d.overrides[k] = next as ElementStyle
    else delete d.overrides[k]
  }, coalesce ?? `el:${k}:${Object.keys(patch ?? {}).join()}`)
}

/** The hooks a design canvas needs to be edited in place. Stable across renders. */
export function useEditHooks(): EditHooks {
  return useMemo(
    () => ({
      onText: (k, v) => useStudio.getState().update((d) => setPath(d.content, k, v), `text:${k}`),
      onSelect: (k, kind) => useEditor.getState().select(k, kind),
      onElementText: (id, v) =>
        useStudio.getState().update((d) => {
          d.elements = updateElement(d.elements, id, (el) => ({ ...el, text: v }))
        }, `el-text:${id}`),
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

/** Marks the selected element on the canvas, and keeps it marked as the design re-renders. */
function useSelectionMark(selected: string | null) {
  const design = useCurrent()
  useEffect(() => {
    document.querySelectorAll(".desk [data-sel]").forEach((el) => el.removeAttribute("data-sel"))
    if (selected) find(selected)?.setAttribute("data-sel", "")
  }, [selected, design])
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
}: {
  on?: boolean
  onClick: () => void
  label: string
  children: ReactNode
  ref?: React.Ref<HTMLButtonElement>
}) {
  return (
    <button
      ref={ref}
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={on}
      // Keep the caret in the text while using the toolbar.
      onPointerDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cx(
        "press grid size-9 flex-none place-items-center rounded-[12px] transition-colors duration-150",
        on ? "bg-fg text-bg" : "text-fg-2 hover:bg-card-2 hover:text-fg",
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
  const { selected, kind, select, clipboard, setClipboard } = useEditor()
  const design = useCurrent()
  const rect = useAnchorRect(selected)
  const bar = useRef<HTMLDivElement>(null)
  const styleBtn = useRef<HTMLButtonElement>(null)
  const colorBtn = useRef<HTMLButtonElement>(null)
  const moreBtn = useRef<HTMLButtonElement>(null)
  const [pop, setPop] = useState<null | "style" | "color" | "more">(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useSelectionMark(selected)

  const o: ElementStyle = (selected && design.overrides?.[selected]) || {}
  const set = (patch: Partial<ElementStyle>) => selected && setElementStyle(selected, patch)

  // Load a font as soon as an element uses it.
  useEffect(() => {
    if (o.font) void ensureFont(o.font)
  }, [o.font])

  // Deselect when the element goes away (hidden, template switched).
  const missing = selected && rect === null
  useEffect(() => {
    if (!missing) return
    const t = setTimeout(() => !find(selected) && select(null), 400)
    return () => clearTimeout(t)
  }, [missing, selected, select])

  useEffect(() => {
    const el = bar.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [selected])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && useEditor.getState().selected && !document.querySelector(":popover-open")) {
        ;(document.activeElement as HTMLElement | null)?.blur?.()
        select(null)
      }
    }
    // Capture phase: runs before Escape closes an open popover, so one press closes one thing.
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [select])

  if (!selected) return null

  // Above the element when there is room, otherwise below it; docked on phones.
  const desk = document.querySelector(".desk")?.getBoundingClientRect()
  let style: React.CSSProperties
  if (phone || !rect || !desk) {
    style = { left: 8, right: 8, bottom: desk ? window.innerHeight - desk.bottom + 10 : 90 }
  } else {
    const above = rect.top - size.h - 12
    const top = above > desk.top + 8 ? above : Math.min(rect.bottom + 12, desk.bottom - size.h - 8)
    const left = Math.min(Math.max(desk.left + 8, rect.left + rect.width / 2 - size.w / 2), desk.right - size.w - 8)
    style = { top, left }
  }

  // Free elements get a geometry toolbar: position, size and rotation
  // by number, which is also the keyboard path for moving them.
  if (kind === "element") {
    const id = selected.slice(3)
    const el = findElement(design.elements, id)
    if (!el) return null
    const setGeo = (patch: Partial<{ x: number; y: number; w: number; h: number; rotation: number }>) =>
      useStudio.getState().update((d) => {
        d.elements = updateElement(d.elements, id, (e) => ({ ...e, ...patch, rotation: patch.rotation ?? e.rotation }))
      }, `el-geo:${id}`)
    return (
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
    )
  }

  const text = kind === "text"
  const align = o.align ?? "left"
  const weight = o.weight ?? 0
  const label = pathLabel(selected)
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

      <Popover open={pop === "color"} onClose={() => setPop(null)} anchor={colorBtn} width={268} title="Text colour">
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

      <Popover open={pop === "style"} onClose={() => setPop(null)} anchor={styleBtn} width={316} title={`${label} style`}>
        <ElementStylePanel k={selected} text={text} />
      </Popover>

      <Popover open={pop === "more"} onClose={() => setPop(null)} anchor={moreBtn} width={240} title="More">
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
          <FontSelect label="Font" value={o.font ?? ""} onChange={(font) => set({ font })} extra={[{ value: "", label: "Design font" }]} />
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
