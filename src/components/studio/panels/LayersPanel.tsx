"use client"

import {
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Eye,
  EyeOff,
  Frame,
  Group,
  Image as ImageIcon,
  Lock,
  LockOpen,
  Minus,
  QrCode,
  Search,
  Smile,
  Square,
  Star,
  Sticker,
  Type,
} from "lucide-react"
import { useEffect, useMemo, useState, type ReactNode } from "react"
import { setElementStyle } from "@/lib/element-style"
import {
  elementName,
  isContainer,
  moveElement,
  updateElement,
  type CanvasElement,
  type ElementKind,
} from "@/lib/elements"
import { useEditor } from "@/lib/editor"
import { useTemplateLayers, type TemplateLayer } from "@/lib/layers"
import { useCurrent, useStudio } from "@/lib/store"
import { cx, Eyebrow, fieldCls, PanelHeader } from "../ui"

const KIND_ICON: Record<ElementKind, typeof Type> = {
  text: Type,
  image: ImageIcon,
  shape: Square,
  line: Minus,
  icon: Star,
  emoji: Smile,
  qr: QrCode,
  divider: Minus,
  group: Group,
  frame: Frame,
  video: Clapperboard,
  sticker: Sticker,
}

/** Keeps a branch when it or any descendant matches the query. */
function filterTree(list: CanvasElement[], q: string): CanvasElement[] {
  if (!q) return list
  const out: CanvasElement[] = []
  for (const el of list) {
    const children = el.children ? filterTree(el.children, q) : undefined
    if (elementName(el).toLowerCase().includes(q) || (children && children.length > 0)) {
      out.push(children ? { ...el, children } : el)
    }
  }
  return out
}

function IconBtn({
  label,
  onClick,
  disabled,
  pressed,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  pressed?: boolean
  children: ReactNode
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className="press grid size-7 flex-none place-items-center rounded-[10px] text-fg-2 transition-colors hover:bg-card hover:text-fg disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  )
}

/**
 * The Layers panel: everything on the page, topmost first. Free elements
 * come from the tree (renamed, reordered, hidden and locked here);
 * template slots join from measurement, since their boxes only exist in
 * the rendered page. Clicking a row selects it on the canvas.
 */
export function LayersPanel() {
  const design = useCurrent()
  const { selected } = useEditor()
  const slots = useTemplateLayers(design)
  const [query, setQuery] = useState("")
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState("")

  const q = query.trim().toLowerCase()
  const elements = useMemo(() => filterTree(design.elements, q), [design.elements, q])
  const filteredSlots = useMemo(
    () => slots.filter((s) => !q || s.label.toLowerCase().includes(q)),
    [slots, q],
  )

  // The selection can change from the canvas; keep its row in view.
  useEffect(() => {
    if (!selected) return
    document.querySelector(`[data-layer-row="${CSS.escape(selected)}"]`)?.scrollIntoView({ block: "nearest" })
  }, [selected])

  const updateTree = (recipe: (els: CanvasElement[]) => CanvasElement[], key: string) =>
    useStudio.getState().update((d) => {
      d.elements = recipe(d.elements)
    }, key)

  const setSlotHidden = (slot: TemplateLayer, hidden: boolean) => {
    if (slot.key === "photo") {
      useStudio.getState().update((d) => {
        if (hidden) {
          if (!d.hidden.includes("photo")) d.hidden.push("photo")
        } else {
          d.hidden = d.hidden.filter((h) => h !== "photo")
        }
      }, "slot-photo-hidden")
    } else {
      setElementStyle(slot.key, { hidden: hidden ? true : false }, `slot-hidden:${slot.key}`)
    }
  }

  const commitName = (id: string) => {
    const next = draft.trim()
    if (next) updateTree((els) => updateElement(els, id, (e) => ({ ...e, name: next })), `el-name:${id}`)
    setEditingId(null)
  }

  /** One free element and, when open, its children. The list shows topmost first, so siblings render reversed. */
  const renderList = (list: CanvasElement[]): ReactNode => (
    <ul className="grid gap-0.5">
      {[...list].reverse().map((el) => {
        const name = elementName(el)
        const key = `el:${el.id}`
        const isSelected = selected === key
        const i = list.findIndex((s) => s.id === el.id)
        const canUp = i < list.length - 1
        const canDown = i > 0
        const kids = el.children ?? []
        const isCollapsed = collapsed.has(el.id)
        const Icon = KIND_ICON[el.type]
        return (
          <li key={el.id}>
            <div
              data-layer-row={key}
              className={cx(
                "flex items-center gap-0.5 rounded-[14px] px-1.5 py-0.5",
                isSelected ? "bg-card-2 ring-1 ring-inset ring-hair" : "hover:bg-card-2/70",
              )}
            >
              {isContainer(el) && kids.length > 0 ? (
                <IconBtn
                  label={isCollapsed ? `Expand ${name}` : `Collapse ${name}`}
                  onClick={() => setCollapsed((prev) => {
                    const next = new Set(prev)
                    if (isCollapsed) next.delete(el.id)
                    else next.add(el.id)
                    return next
                  })}
                >
                  <ChevronDown size={14} className={cx("transition-transform duration-200", isCollapsed && "-rotate-90")} />
                </IconBtn>
              ) : (
                <span className="size-7 flex-none" aria-hidden />
              )}
              {editingId === el.id ? (
                <input
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={() => commitName(el.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitName(el.id)
                    if (e.key === "Escape") setEditingId(null)
                  }}
                  onFocus={(e) => e.target.select()}
                  aria-label="Layer name"
                  className="h-8 min-w-0 flex-1 rounded-[10px] bg-card px-2 text-[13.5px] font-[600] outline-none ring-1 ring-inset ring-fg/30"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => useEditor.getState().select(key, "element")}
                  onDoubleClick={() => {
                    setDraft(name)
                    setEditingId(el.id)
                  }}
                  aria-label={name}
                  aria-current={isSelected}
                  title={`${name} — double-click to rename`}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-[10px] px-1.5 py-1.5 text-left"
                >
                  <Icon size={15} className={cx("flex-none", el.hidden ? "text-fg-3" : "text-fg-2")} />
                  <span className={cx("truncate text-[13.5px] font-[600]", el.hidden && "text-fg-3")}>{name}</span>
                  {el.locked && <Lock size={12} className="flex-none text-fg-3" />}
                </button>
              )}
              <IconBtn
                label={el.hidden ? `Show ${name}` : `Hide ${name}`}
                pressed={!!el.hidden}
                onClick={() => updateTree((els) => updateElement(els, el.id, (e) => ({ ...e, hidden: !e.hidden })), `el-hidden:${el.id}`)}
              >
                {el.hidden ? <EyeOff size={15} /> : <Eye size={15} />}
              </IconBtn>
              <IconBtn
                label={el.locked ? `Unlock ${name}` : `Lock ${name}`}
                pressed={!!el.locked}
                onClick={() => updateTree((els) => updateElement(els, el.id, (e) => ({ ...e, locked: !e.locked })), `el-locked:${el.id}`)}
              >
                {el.locked ? <Lock size={15} /> : <LockOpen size={15} />}
              </IconBtn>
              <IconBtn label={`Move ${name} up`} disabled={!canUp} onClick={() => updateTree((els) => moveElement(els, el.id, "up"), `el-move:${el.id}`)}>
                <ChevronUp size={15} />
              </IconBtn>
              <IconBtn label={`Move ${name} down`} disabled={!canDown} onClick={() => updateTree((els) => moveElement(els, el.id, "down"), `el-move:${el.id}`)}>
                <ChevronDown size={15} />
              </IconBtn>
            </div>
            {kids.length > 0 && !isCollapsed && <div className="pl-6">{renderList(kids)}</div>}
          </li>
        )
      })}
    </ul>
  )

  return (
    <div>
      <PanelHeader title="Layers" sub="Everything on the page, topmost first. Double-click a name to rename it." />
      <div className="px-5 pb-4">
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search layers"
            aria-label="Search layers"
            className={cx(fieldCls, "h-10 pl-9")}
          />
        </div>
      </div>

      <div className="px-5 pb-2">
        <Eyebrow>Elements</Eyebrow>
      </div>
      <div className="px-3 pb-4">
        {elements.length === 0 ? (
          <p className="px-2 pb-2 text-[13px] leading-[1.5] text-fg-3">
            {design.elements.length === 0
              ? "Nothing on top of the template yet. The template below is the whole design."
              : `No elements match “${query}”.`}
          </p>
        ) : (
          renderList(elements)
        )}
      </div>

      <div className="px-5 pb-2">
        <Eyebrow>Template</Eyebrow>
      </div>
      <div className="px-3 pb-6">
        {filteredSlots.length === 0 ? (
          <p className="px-2 pb-2 text-[13px] leading-[1.5] text-fg-3">
            {slots.length === 0 ? "This template has no editable slots." : `No template slots match “${query}”.`}
          </p>
        ) : (
          <ul className="grid gap-0.5">
            {filteredSlots.map((slot) => {
              const Icon = slot.kind === "photo" ? ImageIcon : Type
              const isSelected = selected === slot.key
              return (
                <li key={slot.key}>
                  <div
                    data-layer-row={slot.key}
                    className={cx(
                      "flex items-center gap-0.5 rounded-[14px] px-1.5 py-0.5",
                      isSelected ? "bg-card-2 ring-1 ring-inset ring-hair" : "hover:bg-card-2/70",
                    )}
                  >
                    <span className="size-7 flex-none" aria-hidden />
                    <button
                      type="button"
                      onClick={() => useEditor.getState().select(slot.key, slot.kind)}
                      aria-label={slot.label}
                      aria-current={isSelected}
                      title={slot.label}
                      className="flex min-w-0 flex-1 items-center gap-2 rounded-[10px] px-1.5 py-1.5 text-left"
                    >
                      <Icon size={15} className={cx("flex-none", slot.hidden ? "text-fg-3" : "text-fg-2")} />
                      <span className={cx("truncate text-[13.5px] font-[600]", slot.hidden && "text-fg-3")}>{slot.label}</span>
                    </button>
                    <IconBtn
                      label={slot.hidden ? `Show ${slot.label}` : `Hide ${slot.label}`}
                      pressed={slot.hidden}
                      onClick={() => setSlotHidden(slot, !slot.hidden)}
                    >
                      {slot.hidden ? <EyeOff size={15} /> : <Eye size={15} />}
                    </IconBtn>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
