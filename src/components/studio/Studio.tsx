"use client"

import { FolderOpen, Image as ImageIcon, LayoutTemplate, Maximize, Minus, Moon, Palette, Plus, Redo2, Ruler, Sun, Type, Undo2, Upload } from "lucide-react"
import { useTheme } from "next-themes"
import { useCallback, useEffect, useRef, useState } from "react"
import { useCurrent, useStudio } from "@/lib/store"
import { Wordmark } from "./Brand"
import { ExportDialog } from "./ExportDialog"
import { DesignsPanel } from "./panels/DesignsPanel"
import { PhotoPanel } from "./panels/PhotoPanel"
import { SizePanel } from "./panels/SizePanel"
import { StylePanel } from "./panels/StylePanel"
import { TemplatesPanel } from "./panels/TemplatesPanel"
import { TextPanel } from "./panels/TextPanel"
import { Stage } from "./Stage"
import { Button, cx } from "./ui"

const TABS = [
  { id: "templates", label: "Templates", icon: LayoutTemplate, Panel: TemplatesPanel },
  { id: "text", label: "Content", icon: Type, Panel: TextPanel },
  { id: "photo", label: "Photo", icon: ImageIcon, Panel: PhotoPanel },
  { id: "style", label: "Style", icon: Palette, Panel: StylePanel },
  { id: "size", label: "Size", icon: Ruler, Panel: SizePanel },
  { id: "designs", label: "Designs", icon: FolderOpen, Panel: DesignsPanel },
] as const

type TabId = (typeof TABS)[number]["id"]

function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme === "dark"
  return (
    <Button size="icon" variant="ghost" onClick={() => setTheme(dark ? "light" : "dark")} aria-label={dark ? "Light mode" : "Dark mode"} title="Theme">
      {dark ? <Sun size={17} /> : <Moon size={17} />}
    </Button>
  )
}

export function Studio() {
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => {
    // Saved designs load after mount, so the server and first client render match.
    void Promise.resolve(useStudio.persist.rehydrate()).then(() => setHydrated(true))
  }, [])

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

function Workspace() {
  const design = useCurrent()
  const { update, undo, redo } = useStudio.getState()
  const canUndo = useStudio((s) => s.history.past.length > 0)
  const canRedo = useStudio((s) => s.history.future.length > 0)
  const saveError = useStudio((s) => s.saveError)
  const [tab, setTab] = useState<TabId>("templates")
  const [zoom, setZoom] = useState<number | "fit">("fit")
  const [fit, setFit] = useState(0.4)
  const [exporting, setExporting] = useState(false)
  const canvas = useRef<HTMLDivElement>(null)
  const scale = zoom === "fit" ? fit : zoom

  const onFit = useCallback((f: number) => setFit(f), [])
  const zoomTo = useCallback((z: number) => setZoom(Math.round(Math.min(3, Math.max(0.1, z)) * 100) / 100), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      if (!mod) return
      const k = e.key.toLowerCase()
      const actions: Record<string, () => void> = {
        z: e.shiftKey ? redo : undo,
        y: redo,
        e: () => setExporting(true),
        "0": () => setZoom("fit"),
        "=": () => zoomTo(scale * 1.2),
        "+": () => zoomTo(scale * 1.2),
        "-": () => zoomTo(scale / 1.2),
      }
      const run = actions[k]
      if (!run) return
      e.preventDefault()
      run()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [undo, redo, scale, zoomTo])

  const Panel = TABS.find((t) => t.id === tab)!.Panel

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-14 flex-none items-center gap-3 border-b border-hair bg-bg px-4">
        <Wordmark />
        <span className="mx-1 h-5 w-px bg-hair-2" />
        <input
          value={design.name}
          onChange={(e) => update((d) => void (d.name = e.target.value), "name")}
          aria-label="Design name"
          className="sq h-9 w-56 rounded-[10px] bg-transparent px-2.5 text-[14px] font-[650] outline-none transition-colors hover:bg-card-2 focus:bg-card-2"
        />
        <div className="ml-1 flex items-center">
          <Button size="icon" variant="ghost" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)" aria-label="Undo">
            <Undo2 size={17} />
          </Button>
          <Button size="icon" variant="ghost" onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)" aria-label="Redo">
            <Redo2 size={17} />
          </Button>
        </div>

        <div className="flex-1" />

        {saveError && <span className="max-w-xs truncate text-[12px] text-red-500">{saveError}</span>}

        <div className="sq flex items-center rounded-[12px] bg-card-2 p-0.5">
          <Button size="icon" variant="ghost" className="size-8" onClick={() => zoomTo(scale / 1.2)} aria-label="Zoom out" title="Zoom out (Ctrl −)">
            <Minus size={15} />
          </Button>
          <button type="button" onClick={() => setZoom("fit")} title="Fit (Ctrl 0)" className="w-14 font-mono text-[12px] text-fg-2 hover:text-fg">
            {Math.round(scale * 100)}%
          </button>
          <Button size="icon" variant="ghost" className="size-8" onClick={() => zoomTo(scale * 1.2)} aria-label="Zoom in" title="Zoom in (Ctrl +)">
            <Plus size={15} />
          </Button>
          <Button size="icon" variant="ghost" className={cx("size-8", zoom === "fit" && "text-fg")} onClick={() => setZoom("fit")} aria-label="Fit to screen" title="Fit">
            <Maximize size={14} />
          </Button>
        </div>
        <ThemeSwitch />
        <Button variant="volt" onClick={() => setExporting(true)} title="Export (Ctrl+E)">
          <Upload size={15} /> Export
        </Button>
      </header>

      <div className="flex min-h-0 flex-1">
        <nav className="flex w-[76px] flex-none flex-col items-center gap-1 border-r border-hair bg-bg py-3" aria-label="Panels">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id}
              className={cx(
                "sq group flex w-[62px] flex-col items-center gap-1 rounded-[14px] py-2.5 text-[11px] font-[650] transition-colors duration-200",
                tab === t.id ? "bg-fg text-bg" : "text-fg-2 hover:bg-card-2 hover:text-fg",
              )}
            >
              <t.icon size={19} strokeWidth={1.9} className={cx(tab === t.id && "text-volt")} />
              {t.label}
            </button>
          ))}
        </nav>

        <aside className="scroll-thin w-[340px] flex-none overflow-y-auto border-r border-hair bg-card">
          <Panel />
        </aside>

        <Stage design={design} zoom={zoom} onFit={onFit} onZoom={zoomTo} canvasRef={canvas} />
      </div>

      {exporting && <ExportDialog design={design} canvas={canvas} onClose={() => setExporting(false)} />}
    </div>
  )
}
