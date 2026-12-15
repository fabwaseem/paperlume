"use client"

import {
  BadgeCheck,
  Blocks,
  Clapperboard,
  Download,
  Ellipsis,
  FolderOpen,
  Image as ImageIcon,
  Images,
  Keyboard,
  Layers,
  LayoutTemplate,
  Maximize,
  Minus,
  Monitor,
  Moon,
  Palette,
  Plus,
  Redo2,
  Ruler,
  Save,
  Shapes,
  Share2,
  Megaphone,
  Sparkles,
  Sun,
  Table2,
  Type,
  Undo2,
  Upload,
  WifiOff,
  X,
} from "lucide-react"
import { useTheme } from "next-themes"
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"
import { useEditor } from "@/lib/editor"
import { warmFonts } from "@/lib/fonts"
import { useFontLibrary } from "@/lib/font-library"
import { useAssets } from "@/lib/assets"
import { useBrands } from "@/lib/brands"
import { useMyTemplates } from "@/lib/my-templates"
import { onIdle } from "@/lib/idle"
import { useInstall, useOnline, useServiceWorker } from "@/lib/pwa"
import { LANGUAGES, useLang, useT, type LangId, type StringKey } from "@/lib/i18n"
import { useCurrent, useSaveState, useStudio } from "@/lib/store"
import { useTabs } from "@/lib/tabs"
import { toast } from "@/lib/toast"
import { TEMPLATES } from "@/templates/registry"
import { Mark, Wordmark } from "./Brand"
import { EditHint, SelectionToolbar } from "./CanvasEditor"
import { ElementHandles } from "./ElementHandles"
import { CrashLog } from "./CrashLog"
import { DocTitle } from "./DocTitle"
import { ExportDialog } from "./ExportDialog"
import dynamic from "next/dynamic"
import { AddPanel } from "./panels/AddPanel"
/** Smart help loads on demand: its dictionary and AI libraries are the biggest chunk in the studio, and the tab is rarely the first thing opened. */
const AiPanel = dynamic(() => import("./panels/AiPanel").then((m) => m.AiPanel), {
  ssr: false,
  loading: () => <p className="p-4 text-[13px] text-fg-2">Loading Smart help…</p>,
})
/** Bulk create loads on demand too: the sheet readers and exporters are only needed when the tab opens. */
const BulkPanel = dynamic(() => import("./panels/BulkPanel").then((m) => m.BulkPanel), {
  ssr: false,
  loading: () => <p className="p-4 text-[13px] text-fg-2">Loading Bulk create…</p>,
})
/** Motion loads on demand too: the scene renderer and exporters are only needed when the tab opens. */
const MotionPanel = dynamic(() => import("./panels/MotionPanel").then((m) => m.MotionPanel), {
  ssr: false,
  loading: () => <p className="p-4 text-[13px] text-fg-2">Loading Motion…</p>,
})
/** Share loads on demand too: accounts and sync are optional, and local-only stays the default. */
const SharePanel = dynamic(() => import("./panels/SharePanel").then((m) => m.SharePanel), {
  ssr: false,
  loading: () => <p className="p-4 text-[13px] text-fg-2">Loading Share…</p>,
})
/** Publish loads on demand too: scheduling, previews, print and plans are only needed when the tab opens. */
const PublishPanel = dynamic(() => import("./panels/PublishPanel").then((m) => m.PublishPanel), {
  ssr: false,
  loading: () => <p className="p-4 text-[13px] text-fg-2">Loading Publish…</p>,
})
/** Platform loads on demand too: plugins, APIs and admin controls are only needed when the tab opens. */
const PlatformPanel = dynamic(() => import("./panels/PlatformPanel").then((m) => m.PlatformPanel), {
  ssr: false,
  loading: () => <p className="p-4 text-[13px] text-fg-2">Loading Platform…</p>,
})
/** A share link renders the shared design instead of the editor; it loads only when the address carries one. */
const SharedView = dynamic(() => import("./SharedView").then((m) => m.SharedView), { ssr: false })
/** Comment pins load with the Share tab; they are chrome, never part of the design. */
const CommentPins = dynamic(() => import("./CommentPins").then((m) => m.CommentPins), { ssr: false })
/** Collaborator cursors load with the Share tab too. */
const PresenceCursors = dynamic(() => import("./PresenceCursors").then((m) => m.PresenceCursors), { ssr: false })
import { AssetsPanel } from "./panels/AssetsPanel"
import { BrandPanel } from "./panels/BrandPanel"
import { DesignsPanel } from "./panels/DesignsPanel"
import { LayersPanel } from "./panels/LayersPanel"
import { PhotoPanel } from "./panels/PhotoPanel"
import { SizePanel } from "./panels/SizePanel"
import { StylePanel } from "./panels/StylePanel"
import { TemplatesPanel } from "./panels/TemplatesPanel"
import { TextPanel } from "./panels/TextPanel"
import { PagesBar } from "./pages-ui"
import { Stage } from "./Stage"
import { Toaster } from "./Toaster"
import { Button, cx, justClosed, Modal, Popover, Segmented } from "./ui"

const TABS = [
  { id: "templates", label: "Templates", short: "Layouts", icon: LayoutTemplate, Panel: TemplatesPanel },
  { id: "text", label: "Content", short: "Text", icon: Type, Panel: TextPanel },
  { id: "photo", label: "Photo", short: "Photo", icon: ImageIcon, Panel: PhotoPanel },
  { id: "assets", label: "Assets", short: "Assets", icon: Images, Panel: AssetsPanel },
  { id: "style", label: "Style", short: "Style", icon: Palette, Panel: StylePanel },
  { id: "size", label: "Size", short: "Size", icon: Ruler, Panel: SizePanel },
  { id: "designs", label: "Designs", short: "Files", icon: FolderOpen, Panel: DesignsPanel },
  { id: "layers", label: "Layers", short: "Layers", icon: Layers, Panel: LayersPanel },
  { id: "add", label: "Add", short: "Add", icon: Shapes, Panel: AddPanel },
  { id: "brand", label: "Brand", short: "Brand", icon: BadgeCheck, Panel: BrandPanel },
  { id: "ai", label: "Smart help", short: "AI", icon: Sparkles, Panel: AiPanel },
  { id: "bulk", label: "Bulk", short: "Bulk", icon: Table2, Panel: BulkPanel },
  { id: "motion", label: "Motion", short: "Motion", icon: Clapperboard, Panel: MotionPanel },
  { id: "share", label: "Share", short: "Share", icon: Share2, Panel: SharePanel },
  { id: "publish", label: "Publish", short: "Publish", icon: Megaphone, Panel: PublishPanel },
  { id: "platform", label: "Platform", short: "Platform", icon: Blocks, Panel: PlatformPanel },
] as const

type TabId = (typeof TABS)[number]["id"]

const TAB_KEYS: Record<TabId, StringKey> = {
  templates: "tab.templates", text: "tab.content", photo: "tab.photo", assets: "tab.assets",
  style: "tab.style", size: "tab.size", designs: "tab.designs", layers: "tab.layers",
  add: "tab.add", brand: "tab.brand", ai: "tab.ai", bulk: "tab.bulk",
  motion: "tab.motion", share: "tab.share", publish: "tab.publish", platform: "tab.platform",
}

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

const SHARE_HASH = /^#\/(view|copy|embed|template|page|bio|print)\/[A-Za-z0-9_-]+$/

export function Studio() {
  const [hydrated, setHydrated] = useState(false)
  const [shared, setShared] = useState(
    () => typeof location !== "undefined" && SHARE_HASH.test(location.hash),
  )
  useEffect(() => {
    const onHash = () => setShared(SHARE_HASH.test(location.hash))
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])
  useEffect(() => {
    // The editor starts with a fresh default design and reads nothing on
    // load, but the first client render still has to wait for mount: the
    // default design's id and timestamp differ from the server's.
    queueMicrotask(() => setHydrated(true))
    // The chosen language, applied to the page itself (direction too).
    useLang.getState().setLang(useLang.getState().lang)
    // The fonts the templates need, loaded on idle so the first visit
    // leaves them in the service worker cache for offline use.
    onIdle(() => warmFonts(TEMPLATES.flatMap((t) => [t.style.headingFont, t.style.bodyFont])))
    // Uploads and Google fonts the user picked before, so designs using them render right away.
    void useFontLibrary.getState().load()
    // The asset library, so its images are there when the panel opens.
    void useAssets.getState().load()
    // The brand kits, so the active one is there when the panel opens.
    void useBrands.getState().load()
    // The templates the person saved, so they are in the catalogue before any design needs them.
    void useMyTemplates.getState().load()
    // Arriving from the public gallery: open the template they picked.
    const wanted = new URLSearchParams(location.search).get("template")
    if (wanted && TEMPLATES.some((t) => t.id === wanted)) useStudio.getState().newDesign(wanted)
    // Embedded in another app: start the host bridge. The check is
    // inline so a normal visit does not even fetch the bridge code.
    const embedded =
      new URLSearchParams(location.search).get("embed") === "1" ||
      location.pathname.replace(/\/$/, "").endsWith("/embed")
    if (embedded) void import("@/lib/embed").then(({ startEmbedBridge }) => void startEmbedBridge())
    // Arriving through someone's referral link: welcome credits, once.
    void import("@/lib/referral").then(({ claimReferral }) => {
      const granted = claimReferral(new URLSearchParams(location.search).get("ref"))
      if (granted > 0) toast(`Welcome to Paperlume: ${granted} hosted AI credits are yours.`, { tone: "success" })
    })
  }, [])
  useServiceWorker()
  useEffect(() => {
    // Lets the browser console drive the studio during development.
    if (process.env.NODE_ENV !== "production") {
      Object.assign(window, { __studio: useStudio })
      void Promise.all([import("./offscreen"), import("@/lib/exporter")]).then(([o, e]) =>
        Object.assign(window, { __export: { withOffscreen: o.withOffscreen, renderBlob: e.renderBlob } }),
      )
    }
  }, [])

  if (hydrated && shared) return <SharedView onDone={() => setShared(false)} />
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
  const [crashes, setCrashes] = useState(false)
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
          <Button
            variant="soft"
            onClick={() => {
              setOpen(false)
              setCrashes(true)
            }}
          >
            Recent crashes
          </Button>
          <p className="text-[11.5px] leading-[1.45] text-fg-3">Works offline. Your designs stay in this browser.</p>
        </div>
      </Popover>
      <Modal open={crashes} onClose={() => setCrashes(false)} label="Recent crashes" className="w-[min(480px,calc(100vw-32px))] rounded-[28px]">
        <div className="px-6 pb-6 pt-5">
          <h2 className="text-[19px] font-[750] tracking-[-0.02em]">Recent crashes</h2>
          <p className="mt-1 text-[12.5px] leading-[1.5] text-fg-3">
            Crashes are only kept here when the log is on, and only on this device. Nothing is sent anywhere.
          </p>
          <div className="mt-4">
            <CrashLog />
          </div>
        </div>
      </Modal>
    </>
  )
}

const SHORTCUTS = [
  ["Ctrl S", "Save"],
  ["Ctrl Z", "Undo"],
  ["Ctrl Shift Z", "Redo"],
  ["Ctrl E", "Export"],
  ["Ctrl 0", "Fit to screen"],
  ["Ctrl + / −", "Zoom"],
  ["1 – 8", "Switch panel"],
  ["Ctrl V", "Paste a photo (Photo panel)"],
  ["Arrow keys", "Nudge selection (Shift = 10 px)"],
  ["Ctrl D", "Duplicate selection"],
  ["Shift H / Shift V", "Flip horizontal / vertical"],
  ["Ctrl ] / Ctrl [", "Bring forward / Send backward"],
  ["Ctrl Shift ] / Ctrl Shift [", "Bring to front / Send to back"],
  ["Delete", "Delete selection"],
  ["?", "Show this list"],
]

/** The header's save control: the state, and the button that saves. Nothing saves on its own. */
function SaveControl() {
  const t = useT()
  const state = useSaveState()
  const saveError = useStudio((s) => s.saveError)
  const save = () => {
    void useStudio.getState().save()
  }
  if (saveError) {
    return (
      <span className="hidden items-center gap-1.5 text-[12px] font-[600] text-red-500 lg:flex" title="The last save failed">
        <i className="round size-1.5 rounded-full bg-red-500" /> Couldn’t save
      </span>
    )
  }
  return (
    <span className="flex items-center gap-2">
      <span
        className={cx(
          "hidden items-center gap-1.5 text-[12px] font-[600] lg:flex",
          state === "saved" ? "save-pulse text-fg-3" : state === "dirty" ? "text-amber-600 dark:text-amber-400" : "text-fg-3",
        )}
        title={state === "saved" ? "Saved in this browser" : state === "dirty" ? "Changed since the last save" : "Never saved in this browser"}
      >
        <i
          className={cx(
            "round size-1.5 rounded-full",
            state === "saved" ? "bg-[#22c55e]" : state === "dirty" ? "animate-pulse bg-amber-500" : "bg-fg-3",
          )}
        />
        {state === "saved" ? "Saved" : state === "dirty" ? "Unsaved changes" : "Not saved yet"}
      </span>
      <Button variant="soft" onClick={save} disabled={state === "saved"} title="Save (Ctrl+S)" className="max-md:size-10 max-md:px-0">
        <Save size={15} /> <span className="max-md:hidden">{t("save")}</span>
      </Button>
    </span>
  )
}

function Workspace() {
  const tr = useT()
  const lang = useLang((s) => s.lang)
  const setLang = useLang((s) => s.setLang)
  const design = useCurrent()
  const { undo, redo } = useStudio.getState()
  const canUndo = useStudio((s) => s.history.past.length > 0)
  const canRedo = useStudio((s) => s.history.future.length > 0)
  const saveError = useStudio((s) => s.saveError)
  const phone = useIsPhone()
  const online = useOnline()
  const [tab, setTab] = useState<TabId>(() =>
    typeof location !== "undefined" && location.hash.startsWith("#/auth/") ? "share" : "templates",
  )
  const [sheet, setSheet] = useState<"closed" | "half" | "full">("closed")
  const [drag, setDrag] = useState<number | null>(null)
  const [zoom, setZoom] = useState<number | "fit">("fit")
  const [fit, setFit] = useState(0.4)
  const [exporting, setExporting] = useState(false)
  const [shortcuts, setShortcuts] = useState(false)
  const canvas = useRef<HTMLDivElement>(null)
  const scale = zoom === "fit" ? fit : zoom
  const openExport = useCallback(() => {
    // Exports read the stage's canvas, so it should carry no editing marks.
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    useEditor.getState().select(null)
    setExporting(true)
  }, [])

  const onFit = useCallback((f: number) => setFit(f), [])
  const zoomTo = useCallback((z: number) => setZoom(Math.round(Math.min(4, Math.max(0.05, z)) * 1000) / 1000), [])
  const fitNow = useCallback(() => setZoom("fit"), [])

  useEffect(() => {
    if (saveError) toast(saveError, { tone: "error", duration: 8000 })
  }, [saveError])

  // Another tab with the same library open: say so before edits collide.
  const others = useTabs((s) => s.others)
  const [initialDesignId] = useState(() => design.id)
  useEffect(() => {
    useTabs.getState().start(initialDesignId)
    return () => useTabs.getState().stop()
  }, [initialDesignId])
  useEffect(() => {
    useTabs.getState().setDesign(design.id)
  }, [design.id])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.("input, textarea, [contenteditable]")
      if (!e.metaKey && !e.ctrlKey && !e.altKey && !typing && /^[1-8]$/.test(e.key)) {
        setTab(TABS[Number(e.key) - 1].id)
        return
      }
      if (!e.metaKey && !e.ctrlKey && !e.altKey && !typing && e.key === "?") {
        setShortcuts(true)
        return
      }
      const mod = e.metaKey || e.ctrlKey
      if (!mod) return
      const k = e.key.toLowerCase()
      const actions: Record<string, () => void> = {
        s: () => void useStudio.getState().save(),
        z: e.shiftKey ? redo : undo,
        y: redo,
        e: openExport,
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
  }, [undo, redo, scale, zoomTo, fitNow, openExport])

  // On phones the canvas needs the room while editing on it.
  useEffect(() => {
    if (!phone) return
    return useEditor.subscribe((s, prev) => {
      if (s.selected && s.selected !== prev.selected) setSheet("closed")
    })
  }, [phone])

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
    <header className="safe-t z-20 flex-none border-b border-hair bg-bg/80 backdrop-blur-xl">
      <div className="flex h-[60px] items-center gap-1.5 px-2.5 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4 md:px-4">
        {/* Left: brand and document. */}
        <div className="flex min-w-0 flex-1 items-center gap-1.5 md:gap-2">
          <span className="hidden flex-none md:block">
            <Wordmark />
          </span>
          <span className="flex-none md:hidden">
            <Mark size={30} />
          </span>
          <span className="mx-1.5 hidden h-6 w-px flex-none bg-hair-2 md:block" />
          <DocTitle compact={phone} />
        </div>

        {/* Centre: history and view. */}
        <div className="flex flex-none items-center gap-0.5 rounded-[16px] bg-card-2/80 p-1 ring-1 ring-inset ring-hair">
          <Button size="icon-sm" variant="ghost" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)" aria-label="Undo">
            <Undo2 size={16} />
          </Button>
          <Button size="icon-sm" variant="ghost" onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)" aria-label="Redo">
            <Redo2 size={16} />
          </Button>
          <span className="mx-1 hidden h-5 w-px bg-hair-2 md:block" />
          <div className="hidden items-center md:flex">
            <Button size="icon-sm" variant="ghost" onClick={() => zoomTo(scale / 1.2)} aria-label="Zoom out" title="Zoom out (Ctrl −)">
              <Minus size={15} />
            </Button>
            <button type="button" onClick={fitNow} title="Fit (Ctrl 0)" className="h-8 w-[52px] rounded-[10px] font-mono text-[12px] tabular-nums text-fg-2 transition-colors hover:bg-card hover:text-fg">
              {Math.round(scale * 100)}%
            </button>
            <Button size="icon-sm" variant="ghost" onClick={() => zoomTo(scale * 1.2)} aria-label="Zoom in" title="Zoom in (Ctrl +)">
              <Plus size={15} />
            </Button>
            <Button size="icon-sm" variant="ghost" className={cx(zoom === "fit" && "text-fg")} onClick={fitNow} aria-label="Fit to screen" title="Fit">
              <Maximize size={14} />
            </Button>
          </div>
        </div>

        {/* Right: save state and actions. */}
        <div className="flex flex-none items-center justify-end gap-1.5 md:gap-2">
          {!online && (
            <span className="hidden items-center gap-1.5 rounded-full bg-card-2 px-2.5 py-1 text-[12px] font-[650] text-fg-2 lg:flex" title="Everything still works offline">
              <WifiOff size={13} /> {tr("offline")}
            </span>
          )}
          <select
            aria-label={tr("language")}
            value={lang}
            onChange={(e) => setLang(e.target.value as LangId)}
            className="h-9 max-w-[104px] rounded-[12px] border border-hair bg-card px-2 text-[12.5px] font-[650] text-fg-2 outline-none max-md:hidden"
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
          <SaveControl />
          <MoreMenu onShortcuts={() => setShortcuts(true)} />
          <Button variant="volt" onClick={openExport} title="Export (Ctrl+E)" className="max-md:size-10 max-md:px-0">
            <Upload size={15} /> <span className="max-md:hidden">{tr("export")}</span>
          </Button>
        </div>
      </div>
    </header>
  )

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-bg">
      <a
        href="#design-canvas"
        className="sr-only z-[70] rounded-[12px] bg-fg px-4 py-2.5 text-[13px] font-[700] text-bg focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to design canvas
      </a>
      {header}

      {others.length > 0 && (
        <div
          role="status"
          className="flex-none border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-[12.5px] font-[600] text-amber-700 dark:text-amber-300"
        >
          {others.some((o) => o.designId === design.id)
            ? "This design is also open in another tab. The last save wins, so keep your edits in one tab."
            : "Paperlume is also open in another tab. Edits in both tabs can overwrite each other."}
        </div>
      )}

      <main className="flex min-h-0 flex-1 max-md:flex-col">
        {/* Rail: side on tablet and desktop. Fourteen tabs outgrow a short
            window, so the rail scrolls instead of pushing the canvas. */}
        <nav className="scroll-thin hidden w-[78px] flex-none flex-col items-center gap-1 overflow-y-auto border-r border-hair bg-bg py-3 md:flex" aria-label="Panels">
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
                {tr(TAB_KEYS[t.id])}
              </button>
            )
          })}
        </nav>

        <aside className="scroll-thin hidden w-[300px] flex-none overflow-y-auto overflow-x-hidden overscroll-contain border-r border-hair bg-card md:block lg:w-[344px]">
          <div key={tab} className="panel-in">
            <Panel />
          </div>
        </aside>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <Stage design={design} zoom={zoom} onFit={onFit} onZoom={zoomTo} onFitRequest={fitNow} canvasRef={canvas} padding={phone ? 20 : 48} />
          <PagesBar />
        </div>

        <EditHint phone={phone} />
        <SelectionToolbar
          phone={phone}
          onOpenPanel={(id) => {
            setTab(id)
            if (phone) setSheet("half")
          }}
        />
        <ElementHandles />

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
            <div className="scroll-thin min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
              <div key={tab} className="panel-in">
                <Panel />
              </div>
            </div>
          </section>
        )}

        {/* Phone: bottom tab bar. Fourteen tabs do not fit a phone's width,
            so the bar scrolls sideways with full-size targets. */}
        <nav className="safe-b scroll-thin relative z-20 flex flex-none overflow-x-auto border-t border-hair bg-bg/90 px-1.5 backdrop-blur-xl md:hidden" aria-label="Panels">
          {TABS.map((t) => {
            const on = tab === t.id && sheet !== "closed"
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => pickTab(t.id)}
                aria-current={on}
                className="press flex h-[62px] w-[60px] flex-none flex-col items-center justify-center gap-1 text-[10.5px] font-[650]"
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
      </main>

      <Modal open={shortcuts} onClose={() => setShortcuts(false)} label="Keyboard shortcuts" className="w-[min(400px,calc(100vw-32px))] rounded-[28px]">
        <div className="flex items-center justify-between px-6 pt-5">
          <h2 className="text-[19px] font-[750] tracking-[-0.02em]">Keyboard shortcuts</h2>
          <Button size="icon" variant="ghost" onClick={() => setShortcuts(false)} aria-label="Close">
            <X size={18} />
          </Button>
        </div>
        <div className="grid gap-0.5 px-4 pb-5 pt-2">
          {SHORTCUTS.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-3 rounded-[11px] px-2 py-2 text-[13.5px]">
              <span className="text-fg-2">{v}</span>
              <kbd className="rounded-[8px] bg-card-2 px-2 py-0.5 font-mono text-[11.5px] text-fg ring-1 ring-inset ring-hair">{k}</kbd>
            </div>
          ))}
        </div>
      </Modal>

      {tab === "share" && <CommentPins onPick={() => setTab("share")} />}
      {tab === "share" && <PresenceCursors />}
      <ExportDialog open={exporting} design={design} canvas={canvas} onClose={() => setExporting(false)} />
      <Toaster />
    </div>
  )
}
