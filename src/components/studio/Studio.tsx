"use client"

import {
  Download,
  Ellipsis,
  FolderOpen,
  Image as ImageIcon,
  Keyboard,
  LayoutTemplate,
  Maximize,
  Minus,
  Monitor,
  Moon,
  Palette,
  Plus,
  Redo2,
  Ruler,
  Sun,
  Type,
  Undo2,
  Upload,
  WifiOff,
} from "lucide-react"
import { useTheme } from "next-themes"
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"
import { useInstall, useOnline, useServiceWorker } from "@/lib/pwa"
import { useCurrent, useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import { Mark, Wordmark } from "./Brand"
import { ExportDialog } from "./ExportDialog"
import { DesignsPanel } from "./panels/DesignsPanel"
import { PhotoPanel } from "./panels/PhotoPanel"
import { SizePanel } from "./panels/SizePanel"
import { StylePanel } from "./panels/StylePanel"
import { TemplatesPanel } from "./panels/TemplatesPanel"
import { TextPanel } from "./panels/TextPanel"
import { Stage } from "./Stage"
import { Toaster } from "./Toaster"
import { Button, cx, justClosed, Popover, Segmented } from "./ui"

const TABS = [
  { id: "templates", label: "Templates", short: "Layouts", icon: LayoutTemplate, Panel: TemplatesPanel },
  { id: "text", label: "Content", short: "Text", icon: Type, Panel: TextPanel },
  { id: "photo", label: "Photo", short: "Photo", icon: ImageIcon, Panel: PhotoPanel },
  { id: "style", label: "Style", short: "Style", icon: Palette, Panel: StylePanel },
  { id: "size", label: "Size", short: "Size", icon: Ruler, Panel: SizePanel },
  { id: "designs", label: "Designs", short: "Files", icon: FolderOpen, Panel: DesignsPanel },
] as const

type TabId = (typeof TABS)[number]["id"]

function useIsPhone() {
  const [phone, setPhone] = useState(false)
  useEffect(() => {
    const mq = matchMedia("(max-width: 767px)")
    const on = () => setPhone(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return phone
}

export function Studio() {
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => {
    // Saved designs load after mount, so the server and first client render match.
    void Promise.resolve(useStudio.persist.rehydrate()).then(() => setHydrated(true))
  }, [])
  useServiceWorker()

  if (!hydrated) {
    return (
      <div className="grid h-dvh place-items-center">
        <div className="flex animate-pulse items-center gap-3 opacity-80">
          <Wordmark />
        </div>
      </div>
    )
  }
  return <Workspace />
}

function MoreMenu({ onShortcuts }: { onShortcuts: () => void }) {
  const btn = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const { theme, setTheme } = useTheme()
  const { canInstall, install } = useInstall()
  return (
    <>
      <Button ref={btn} size="icon" variant="ghost" aria-label="More" title="More" onClick={() => !justClosed(btn.current) && setOpen(!open)}>
        <Ellipsis size={18} />
      </Button>
      <Popover open={open} onClose={() => setOpen(false)} anchor={btn} width={260} title="Settings">
        <div className="grid gap-3 p-3">
          <Segmented
            label="Appearance"
            value={theme ?? "system"}
            onChange={setTheme}
            options={[
              { value: "light", label: <Sun size={15} />, title: "Light" },
              { value: "dark", label: <Moon size={15} />, title: "Dark" },
              { value: "system", label: <Monitor size={15} />, title: "System" },
            ]}
          />
          {canInstall && (
            <Button
              variant="volt"
              onClick={() => {
                setOpen(false)
                void install()
              }}
            >
              <Download size={15} /> Install app
            </Button>
          )}
          <Button
            variant="soft"
            className="max-md:hidden"
            onClick={() => {
              setOpen(false)
              onShortcuts()
            }}
          >
            <Keyboard size={15} /> Keyboard shortcuts
          </Button>
          <p className="text-[11.5px] leading-[1.45] text-fg-3">Works offline. Your designs stay in this browser.</p>
        </div>
      </Popover>
    </>
  )
}

const SHORTCUTS = [
  ["Ctrl Z", "Undo"],
  ["Ctrl Shift Z", "Redo"],
  ["Ctrl E", "Export"],
  ["Ctrl 0", "Fit to screen"],
  ["Ctrl + / −", "Zoom"],
  ["1 – 6", "Switch panel"],
  ["Ctrl V", "Paste a photo (Photo panel)"],
]

function Workspace() {
  const design = useCurrent()
  const { update, undo, redo } = useStudio.getState()
  const canUndo = useStudio((s) => s.history.past.length > 0)
  const canRedo = useStudio((s) => s.history.future.length > 0)
  const saveError = useStudio((s) => s.saveError)
  const phone = useIsPhone()
  const online = useOnline()
  const [tab, setTab] = useState<TabId>("templates")
  const [sheet, setSheet] = useState<"closed" | "half" | "full">("closed")
  const [drag, setDrag] = useState<number | null>(null)
  const [zoom, setZoom] = useState<number | "fit">("fit")
  const [fit, setFit] = useState(0.4)
  const [exporting, setExporting] = useState(false)
  const [shortcuts, setShortcuts] = useState(false)
  const canvas = useRef<HTMLDivElement>(null)
  const kbdAnchor = useRef<HTMLDivElement>(null)
  const scale = zoom === "fit" ? fit : zoom

  const onFit = useCallback((f: number) => setFit(f), [])
  const zoomTo = useCallback((z: number) => setZoom(Math.round(Math.min(4, Math.max(0.05, z)) * 1000) / 1000), [])
  const fitNow = useCallback(() => setZoom("fit"), [])

  useEffect(() => {
    if (saveError) toast(saveError, { tone: "error", duration: 8000 })
  }, [saveError])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.("input, textarea, [contenteditable]")
      if (!e.metaKey && !e.ctrlKey && !e.altKey && !typing && /^[1-6]$/.test(e.key)) {
        setTab(TABS[Number(e.key) - 1].id)
        return
      }
      const mod = e.metaKey || e.ctrlKey
      if (!mod) return
      const k = e.key.toLowerCase()
      const actions: Record<string, () => void> = {
        z: e.shiftKey ? redo : undo,
        y: redo,
        e: () => setExporting(true),
        "0": fitNow,
        "=": () => zoomTo(scale * 1.2),
        "+": () => zoomTo(scale * 1.2),
        "-": () => zoomTo(scale / 1.2),
      }
      const run = actions[k]
      if (!run || (typing && (k === "z" || k === "y"))) return
      e.preventDefault()
      run()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [undo, redo, scale, zoomTo, fitNow])

  const Panel = TABS.find((t) => t.id === tab)!.Panel

  const pickTab = (id: TabId) => {
    if (!phone) return setTab(id)
    if (id === tab && sheet !== "closed") return setSheet("closed")
    setTab(id)
    if (sheet === "closed") setSheet("half")
  }

  // Drag the sheet's handle: up to expand, down to shrink or close.
  const dragStart = useRef(0)
  const onHandleDown = (e: ReactPointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStart.current = e.clientY
    setDrag(0)
  }
  const onHandleMove = (e: ReactPointerEvent) => drag != null && setDrag(e.clientY - dragStart.current)
  const onHandleUp = () => {
    if (drag == null) return
    if (Math.abs(drag) < 6) setSheet(sheet === "full" ? "half" : "full")
    else if (drag < -50) setSheet("full")
    else if (drag > 50) setSheet(sheet === "full" ? "half" : "closed")
    setDrag(null)
  }
  const sheetH = sheet === "full" ? 86 : sheet === "half" ? 50 : 0

  const header = (
    <header className="safe-t z-20 flex flex-none items-center gap-1.5 border-b border-hair bg-bg/85 px-2.5 backdrop-blur-xl md:gap-3 md:px-4">
      <div className="flex h-14 min-w-0 flex-1 items-center gap-1.5 md:gap-3">
        <span className="hidden md:block">
          <Wordmark />
        </span>
        <span className="md:hidden">
          <Mark size={30} />
        </span>
        <span className="mx-1 hidden h-5 w-px bg-hair-2 md:block" />
        <input
          value={design.name}
          onChange={(e) => update((d) => void (d.name = e.target.value), "name")}
          aria-label="Design name"
          className="h-9 min-w-0 flex-1 truncate rounded-[12px] bg-transparent px-2.5 text-[14px] font-[650] outline-none transition-colors hover:bg-card-2 focus:bg-card-2 md:w-56 md:flex-none"
        />
        <div className="flex flex-none items-center">
          <Button size="icon" variant="ghost" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)" aria-label="Undo">
            <Undo2 size={17} />
          </Button>
          <Button size="icon" variant="ghost" onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)" aria-label="Redo">
            <Redo2 size={17} />
          </Button>
        </div>
        <div className="hidden flex-1 md:block" />
        {!online && (
          <span className="hidden items-center gap-1.5 rounded-full bg-card-2 px-2.5 py-1 text-[12px] font-[650] text-fg-2 lg:flex" title="Everything still works offline">
            <WifiOff size={13} /> Offline
          </span>
        )}
        <div ref={kbdAnchor} className="hidden items-center rounded-[15px] bg-card-2 p-0.5 md:flex">
          <Button size="icon-sm" variant="ghost" onClick={() => zoomTo(scale / 1.2)} aria-label="Zoom out" title="Zoom out (Ctrl −)">
            <Minus size={15} />
          </Button>
          <button type="button" onClick={fitNow} title="Fit (Ctrl 0)" className="w-14 font-mono text-[12px] tabular-nums text-fg-2 hover:text-fg">
            {Math.round(scale * 100)}%
          </button>
          <Button size="icon-sm" variant="ghost" onClick={() => zoomTo(scale * 1.2)} aria-label="Zoom in" title="Zoom in (Ctrl +)">
            <Plus size={15} />
          </Button>
          <Button size="icon-sm" variant="ghost" className={cx(zoom === "fit" && "text-fg")} onClick={fitNow} aria-label="Fit to screen" title="Fit">
            <Maximize size={14} />
          </Button>
        </div>
        <MoreMenu onShortcuts={() => setShortcuts(true)} />
        <Button variant="volt" onClick={() => setExporting(true)} title="Export (Ctrl+E)" className="max-md:size-10 max-md:px-0">
          <Upload size={15} /> <span className="max-md:hidden">Export</span>
        </Button>
      </div>
    </header>
  )

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-bg">
      {header}

      <div className="flex min-h-0 flex-1 max-md:flex-col">
        {/* Rail: side on tablet and desktop. */}
        <nav className="hidden w-[78px] flex-none flex-col items-center gap-1 border-r border-hair bg-bg py-3 md:flex" aria-label="Panels">
          {TABS.map((t, i) => {
            const on = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => pickTab(t.id)}
                aria-current={on}
                title={`${t.label} (${i + 1})`}
                className={cx(
                  "press group relative flex w-[64px] flex-col items-center gap-1 rounded-[18px] py-2.5 text-[11px] font-[650] transition-colors duration-200",
                  on ? "bg-fg text-bg" : "text-fg-2 hover:bg-card-2 hover:text-fg",
                )}
              >
                <t.icon size={19} strokeWidth={1.9} className={cx("transition-transform duration-300 ease-spring", on ? "scale-110 text-volt" : "group-hover:scale-110")} />
                {t.label}
              </button>
            )
          })}
        </nav>

        <aside className="scroll-thin hidden w-[300px] flex-none overflow-y-auto overscroll-contain border-r border-hair bg-card md:block lg:w-[344px]">
          <div key={tab} className="panel-in">
            <Panel />
          </div>
        </aside>

        <Stage design={design} zoom={zoom} onFit={onFit} onZoom={zoomTo} onFitRequest={fitNow} canvasRef={canvas} padding={phone ? 20 : 48} />

        {/* Phone: a sheet that slides up from the tab bar. */}
        {phone && (
          <section
            aria-label={TABS.find((t) => t.id === tab)!.label}
            className={cx(
              "relative z-10 flex flex-none flex-col overflow-hidden rounded-t-[28px] bg-card shadow-[0_-12px_40px_-18px_rgb(0_0_0/0.35)]",
              drag == null && "transition-[height] duration-[420ms] ease-out-soft",
            )}
            style={{ height: drag != null ? `calc(${sheetH}dvh - ${drag}px)` : `${sheetH}dvh` }}
            inert={sheet === "closed"}
          >
            <div
              onPointerDown={onHandleDown}
              onPointerMove={onHandleMove}
              onPointerUp={onHandleUp}
              onPointerCancel={onHandleUp}
              className="flex h-6 flex-none cursor-grab touch-none items-center justify-center active:cursor-grabbing"
              role="button"
              aria-label={sheet === "full" ? "Shrink panel" : "Expand panel"}
            >
              <span className="h-1.5 w-11 rounded-full bg-hair-2" />
            </div>
            <div className="scroll-thin min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <div key={tab} className="panel-in">
                <Panel />
              </div>
            </div>
          </section>
        )}

        {/* Phone: bottom tab bar. */}
        <nav className="safe-b relative z-20 flex flex-none border-t border-hair bg-bg/90 px-1.5 backdrop-blur-xl md:hidden" aria-label="Panels">
          {TABS.map((t) => {
            const on = tab === t.id && sheet !== "closed"
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => pickTab(t.id)}
                aria-current={on}
                className="press flex h-[62px] flex-1 flex-col items-center justify-center gap-1 text-[10.5px] font-[650]"
              >
                <span
                  className={cx(
                    "grid h-8 w-12 place-items-center rounded-full transition-[background,color] duration-300 ease-out-soft",
                    on ? "bg-fg text-volt" : "text-fg-2",
                  )}
                >
                  <t.icon size={19} strokeWidth={1.9} />
                </span>
                <span className={on ? "text-fg" : "text-fg-3"}>{t.short}</span>
              </button>
            )
          })}
        </nav>
      </div>

      <Popover open={shortcuts} onClose={() => setShortcuts(false)} anchor={kbdAnchor} width={300} title="Shortcuts">
        <div className="grid gap-1 p-3">
          {SHORTCUTS.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-3 rounded-[11px] px-2 py-1.5 text-[13px]">
              <span className="text-fg-2">{v}</span>
              <kbd className="rounded-[8px] bg-card-2 px-2 py-0.5 font-mono text-[11.5px] text-fg">{k}</kbd>
            </div>
          ))}
        </div>
      </Popover>

      {exporting && <ExportDialog design={design} canvas={canvas} onClose={() => setExporting(false)} />}
      <Toaster />
    </div>
  )
}
