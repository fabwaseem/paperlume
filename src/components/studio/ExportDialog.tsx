"use client"

import { AlertTriangle, Check, Clipboard, Download, Layers, Loader2, Share2, X } from "lucide-react"
import { useEffect, useId, useMemo, useState, type RefObject } from "react"
import { buildAltText } from "@/lib/alttext"
import type { Design } from "@/lib/design"
import { canShareFiles, copyImage, download, EXPORT_TYPES, exportDesign, fileNameFor, renderBlob, renderPages, shareImage, sliceImage, zip, type ExportType } from "@/lib/exporter"
import { FORMATS, formatHint, formatOf, nativeWidth, panoramaSlides, sizeMm } from "@/lib/formats"
import { designAtSize, linkedSizeRefs, sizeKey } from "@/lib/linked-sizes"
import { pageCount } from "@/lib/pages"
import { reviewModel } from "@/lib/design-review"
import { runPreflight, type PreflightIssue } from "@/lib/preflight"
import { impose, SHEET_PAPERS, type SheetPaper } from "@/lib/sheets"
import { useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import { emitWebhook } from "@/lib/webhooks"
import { trackUsage } from "@/lib/analytics"
import { getTemplate } from "@/templates/registry"
import { KINDS, templateFormats } from "@/templates/types"
import { withOffscreen } from "./offscreen"
import { Button, cx, fieldCls, Label, Modal, NumberField, Segmented, Slider, Toggle } from "./ui"

const kb = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`)

type Props = { design: Design; canvas: RefObject<HTMLDivElement | null>; onClose: () => void }

export function ExportDialog({ open, ...props }: Props & { open: boolean }) {
  return (
    <Modal
      open={open}
      onClose={props.onClose}
      label="Export"
      className="max-h-[min(860px,calc(100dvh-32px))] w-[min(580px,calc(100vw-32px))] rounded-[30px] max-sm:max-h-[92dvh]"
    >
      <ExportBody {...props} />
    </Modal>
  )
}

function ExportBody({ design, canvas, onClose }: Props) {
  const format = formatOf(design)
  const isPrint = format.unit !== "px"
  const [type, setType] = useState<ExportType>(isPrint ? "pdf" : "png")
  const presets = useMemo(() => {
    if (isPrint)
      return [
        { label: "Screen", sub: "96 DPI", width: nativeWidth(format, 96) },
        { label: "Draft", sub: "150 DPI", width: nativeWidth(format, 150) },
        { label: "Print", sub: "300 DPI", width: nativeWidth(format, 300) },
      ]
    const w = format.w
    return [
      { label: "1×", sub: "Native", width: w },
      { label: "2×", sub: "Retina", width: w * 2 },
      { label: "3×", sub: "Extra sharp", width: w * 3 },
    ]
  }, [format, isPrint])
  const [width, setWidth] = useState(presets[isPrint ? 2 : 1].width)
  const [quality, setQuality] = useState(0.92)
  const [bleed, setBleed] = useState(false)
  const [marks, setMarks] = useState(false)
  const [paper, setPaper] = useState<SheetPaper>("a4")
  const [sheetGap, setSheetGap] = useState(4)
  const [sheetMargin, setSheetMargin] = useState(8)
  const [filename, setFilename] = useState(fileNameFor(design.name))
  const fileId = useId()
  const [state, setState] = useState<{ busy: boolean; progress: number; label?: string; done?: string; error?: string }>({ busy: false, progress: 0 })
  const [share] = useState(canShareFiles)
  const [preflight, setPreflight] = useState<PreflightIssue[] | null>(null)
  // The description that travels with the file: the design's own override,
  // or one generated from its text when the dialog opens.
  const [alt, setAlt] = useState(() => design.altText ?? (canvas.current ? buildAltText(design, canvas.current) : design.name))

  // Kept with the design when it is the person's own words; a cleared field
  // falls back to the generated text.
  const commitAlt = () => {
    const trimmed = alt.trim()
    const generated = canvas.current ? buildAltText(design, canvas.current) : ""
    if (!trimmed) {
      setAlt(generated)
      if (design.altText) useStudio.getState().update((d) => { delete d.altText })
      return
    }
    if (trimmed === design.altText) return
    useStudio.getState().update((d) => {
      if (trimmed === generated) delete d.altText
      else d.altText = trimmed
    })
  }

  // Checked live against the canvas, so only what is actually on the page
  // can be flagged. Debounced: the width field changes on every keystroke.
  useEffect(() => {
    if (!canvas.current) return
    let cancelled = false
    const t = setTimeout(() => {
      void runPreflight(design, canvas.current!, { type, width, bleed }).then((issues) => {
        if (!cancelled) setPreflight(issues)
      })
    }, 300)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [design, canvas, type, width, bleed])

  const height = Math.round((width * format.h) / format.w)
  const review = reviewModel(design)
  const raster = type !== "print" && type !== "svg"
  const tooBig = width * height > 120_000_000
  const kind = getTemplate(design.templateId).kind
  const pages = pageCount(design)
  const slides = panoramaSlides(format)
  // A linked design exports the sizes it is linked to, each with its own overrides; any other design exports its kind's sizes.
  const linkedRefs = linkedSizeRefs(design)
  const allSizes = (linkedRefs.length > 1
    ? linkedRefs.map((ref) => ({ ...(FORMATS.find((f) => f.id === ref.format) ?? { id: "custom", label: "Custom size", group: "Custom" as const, unit: ref.custom?.unit ?? "px", w: ref.custom?.w ?? 1200, h: ref.custom?.h ?? 800 }), ref }))
    : templateFormats(getTemplate(design.templateId)).map((id) => FORMATS.find((f) => f.id === id)!).filter(Boolean).map((f) => ({ ...f, ref: { format: f.id, custom: null } }))
  )
  const typeLabel = EXPORT_TYPES.find((t) => t.id === type)?.label
  const imposition = useMemo(() => impose(paper, sizeMm(format), sheetMargin, marks ? Math.max(sheetGap, 3) : sheetGap), [paper, format, sheetMargin, sheetGap, marks])

  const guard = async (label: string, fn: () => Promise<string | void>) => {
    if (!canvas.current) return
    // A download saves the design too: the file going out is the work as
    // it stands, so the library holds the same version.
    await useStudio.getState().save()
    setState({ busy: true, progress: 0, label })
    try {
      const done = await fn()
      setState({ busy: false, progress: 1, done: done || undefined })
      if (done) toast(done, { tone: "success" })
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return setState({ busy: false, progress: 0 })
      setState({ busy: false, progress: 0, error: e instanceof Error ? e.message : "Export failed" })
    }
  }

  const run = () =>
    guard("Rendering", async () => {
      const size = await exportDesign(
        canvas.current!,
        design,
        { type, width, quality, filename: filename || "design", background: design.style.paper, bleed, marks, altText: alt, sheet: { paper, gap: sheetGap, margin: sheetMargin } },
        (p) => setState((s) => ({ ...s, progress: p })),
      )
      trackUsage("design.exported", type)
      emitWebhook("design.exported", {
        designId: design.id,
        designName: design.name,
        templateId: design.templateId,
        type,
        width,
      })
      return size ? `Saved ${typeLabel} · ${kb(size)}` : "Print dialog opened: choose “Save as PDF”"
    })

  const copy = () =>
    guard("Copying", async () => {
      await copyImage(canvas.current!, design, Math.min(width, 2400), alt).catch(() => {
        throw new Error("Your browser blocked clipboard access")
      })
      return "Copied to clipboard as PNG"
    })

  const doShare = () => guard("Preparing", () => shareImage(canvas.current!, design, Math.min(width, 3000), alt))

  const imgType = type === "jpg" || type === "webp" ? type : "png"

  const exportAll = () =>
    guard("Rendering sizes", async () => {
      const files: Record<string, Blob> = {}
      for (const [i, f] of allSizes.entries()) {
        setState((s) => ({ ...s, progress: i / allSizes.length, label: `Rendering ${f.label}` }))
        const w = f.unit === "px" ? f.w : nativeWidth(f, 300)
        // A linked design shows each size with that size's own overrides.
        const sized = linkedRefs.length > 1 ? designAtSize(design, f.ref) : { ...design, format: f.id, custom: null }
        files[`${fileNameFor(design.name)}-${fileNameFor(sizeKey(f.ref))}.${imgType}`] = await withOffscreen(sized, (node) => renderBlob(node, sized, imgType, w, quality, alt))
      }
      const out = await zip(files)
      download(out, `${filename || "design"}-all-sizes.zip`)
      return `Saved ${allSizes.length} sizes · ${kb(out.size)}`
    })

  const exportPages = () =>
    guard("Rendering pages", async () => {
      const blobs = await renderPages(design, imgType, Math.min(width, 3000), quality, alt, (p) => setState((s) => ({ ...s, progress: p })))
      const files: Record<string, Blob> = {}
      blobs.forEach((b, i) => (files[`${fileNameFor(design.name)}-page-${i + 1}.${imgType}`] = b))
      const out = await zip(files)
      download(out, `${filename || "design"}-pages.zip`)
      return `Saved ${blobs.length} pages · ${kb(out.size)}`
    })

  const exportSlides = () =>
    guard("Cutting slides", async () => {
      // The whole panorama is drawn once, then cut, so objects that cross a slide edge line up.
      const whole = await renderBlob(canvas.current!, design, "png", format.w, 1, alt)
      const parts = await sliceImage(whole, slides)
      const files: Record<string, Blob> = {}
      parts.forEach((b, i) => (files[`${fileNameFor(design.name)}-slide-${i + 1}.png`] = b))
      const out = await zip(files)
      download(out, `${filename || "design"}-slides.zip`)
      return `Saved ${slides} slides · ${kb(out.size)}`
    })

  return (
    <>
      <div className="flex flex-none items-start justify-between px-6 pt-6 max-sm:px-5 max-sm:pt-3">
        <div className="min-w-0">
          <span className="mx-auto mb-3 block h-1.5 w-11 rounded-full bg-hair-2 sm:hidden" aria-hidden />
          <h2 className="text-[22px] font-[750] tracking-[-0.025em]">Export</h2>
          <p className="mt-0.5 text-[13px] text-fg-3">
            {format.label} · {formatHint(format)}
          </p>
        </div>
        <Button size="icon" variant="ghost" onClick={onClose} aria-label="Close">
          <X size={18} />
        </Button>
      </div>

      <div className="scroll-thin grid min-h-0 flex-1 gap-5 overflow-y-auto px-6 py-5 max-sm:px-5">
        <div>
          <Label>File type</Label>
          <div className="grid grid-cols-3 gap-2">
            {EXPORT_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id)}
                className={cx(
                  "press rounded-[18px] p-3 text-left transition-[background,box-shadow,color] duration-200",
                  type === t.id ? "bg-fg text-bg" : "bg-card-2 hover:shadow-[inset_0_0_0_1px_var(--hair-2)]",
                )}
              >
                <span className="flex items-center justify-between gap-1 text-[14px] font-[750]">
                  <span className="truncate">{t.label}</span>
                  {type === t.id && <Check size={14} className="rise flex-none text-volt" strokeWidth={3} />}
                </span>
                <span className={cx("mt-1 line-clamp-2 block text-[11.5px] leading-[1.35] max-sm:hidden", type === t.id ? "text-bg/65" : "text-fg-3")}>{t.hint}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[12px] text-fg-3 sm:hidden">{EXPORT_TYPES.find((t) => t.id === type)?.hint}</p>
        </div>

        {raster && (
          <div>
            <Label hint={`${width} × ${height} px`}>Size</Label>
            <div className="grid grid-cols-3 gap-2">
              {presets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setWidth(p.width)}
                  className={cx("press rounded-[16px] px-3 py-2 text-left transition-colors", width === p.width ? "bg-volt text-ink" : "bg-card-2 hover:text-fg")}
                >
                  <span className="block text-[13.5px] font-[750]">{p.label}</span>
                  <span className="block font-mono text-[10.5px] opacity-70">{p.sub}</span>
                </button>
              ))}
            </div>
            <div className="mt-2">
              <NumberField ariaLabel="Export width in pixels" value={width} min={200} max={12000} step={10} suffix="px wide" onChange={setWidth} />
            </div>
            {tooBig && <p className="mt-2 text-[12px] text-amber-600">That’s very large; some browsers can’t draw images this big.</p>}
          </div>
        )}

        {(type === "jpg" || type === "webp" || type === "pdf" || type === "sheet") && (
          <Slider label="Quality" min={0.5} max={1} step={0.01} defaultValue={0.92} value={quality} format={(v) => `${Math.round(v * 100)}%`} onChange={setQuality} />
        )}

        {type === "pdf" && (
          <div className="grid gap-1 rounded-[18px] bg-card-2/60 px-3.5 py-2.5">
            <Toggle label="3 mm bleed" hint="Extends the edges past the trim, as print shops ask for" checked={bleed} onChange={setBleed} />
            <Toggle label="Crop marks" hint="Shows the printer where to cut" checked={marks} onChange={setMarks} />
          </div>
        )}

        {type === "pdf" && pages > 1 && (
          <p className="rounded-[18px] bg-card-2/60 px-3.5 py-2.5 text-[12.5px] leading-[1.5] text-fg-2">
            All {pages} pages go into one PDF, in order.
          </p>
        )}

        {type === "sheet" && (
          <div className="grid gap-3 rounded-[18px] bg-card-2/60 px-3.5 py-3">
            <Segmented<SheetPaper>
              label="Paper"
              value={paper}
              onChange={setPaper}
              options={(Object.keys(SHEET_PAPERS) as SheetPaper[]).map((p) => ({ value: p, label: SHEET_PAPERS[p].label }))}
            />
            <div className="grid grid-cols-2 gap-2">
              <NumberField label="Gap" value={sheetGap} min={0} max={20} step={0.5} suffix="mm" onChange={setSheetGap} />
              <NumberField label="Margin" value={sheetMargin} min={0} max={30} step={0.5} suffix="mm" onChange={setSheetMargin} />
            </div>
            <Toggle label="Cut marks" hint="Small ticks in the gaps, lined up with each trim" checked={marks} onChange={setMarks} />
            <p data-testid="sheet-count" className="text-[12.5px] leading-[1.5] text-fg-2">
              {imposition.count > 0
                ? `${imposition.count} per sheet · ${imposition.cols} × ${imposition.rows}${imposition.landscape ? ", paper turned on its side" : ""}`
                : "This design is bigger than the sheet. Pick a smaller size or larger paper."}
            </p>
          </div>
        )}

        {type === "print" && (
          <p className="rounded-[18px] bg-card-2 p-3.5 text-[12.5px] leading-[1.5] text-fg-2">
            Opens your browser’s print dialog at exactly {formatHint(format)}. Choose <b>Save as PDF</b> and turn on <b>Background graphics</b>. Text stays selectable and sharp at any zoom.
          </p>
        )}

        <div>
          <Label>Design score</Label>
          <p className="flex items-center gap-2 rounded-[18px] bg-card-2/60 p-3.5 text-[12.5px] text-fg-2">
            <span className="text-[16px] font-[800] text-fg">{review.score}</span>
            <span>
              {review.score >= 90
                ? "Ready to share."
                : review.score >= 70
                  ? "A couple of things to fix — see the full review in the Smart help panel."
                  : "Worth a look in the Smart help panel before exporting."}
            </span>
          </p>
        </div>

        <div>
          <Label>Preflight</Label>
          {preflight === null ? (
            <p className="flex items-center gap-2 rounded-[18px] bg-card-2/60 p-3.5 text-[12.5px] text-fg-2">
              <Loader2 size={14} className="animate-spin" /> Checking the design…
            </p>
          ) : preflight.length === 0 ? (
            <p className="flex items-center gap-2 rounded-[18px] bg-card-2/60 p-3.5 text-[12.5px] text-fg-2">
              <Check size={15} className="flex-none text-[#22c55e]" /> All clear. Nothing in this design will trip up the export.
            </p>
          ) : (
            <div className="grid gap-1.5">
              <ul className="grid gap-1.5">
                {preflight.map((issue, i) => (
                  <li key={i} className="flex gap-2.5 rounded-[18px] bg-card-2/60 p-3.5">
                    <AlertTriangle size={15} className={cx("mt-0.5 flex-none", issue.level === "warn" ? "text-amber-500" : "text-fg-3")} />
                    <span className="min-w-0">
                      <span className="block text-[13px] font-[700]">{issue.title}</span>
                      <span className="block text-[12px] leading-[1.45] text-fg-2">{issue.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="px-1 text-[11.5px] text-fg-3">Warnings only. You can still export.</p>
            </div>
          )}
        </div>

        <div>
          <Label hint="Embedded in the exported file">Alt text</Label>
          <textarea
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            onBlur={commitAlt}
            rows={2}
            aria-label="Alt text"
            className={cx(fieldCls, "min-h-11 resize-y px-3 py-2.5 text-[13.5px] leading-[1.5]")}
          />
          <p className="mt-1.5 text-[11.5px] leading-[1.45] text-fg-3">
            Read aloud by screen readers, and saved with the file. Leave the generated text, or write your own.
          </p>
        </div>

        <div>
          <Label htmlFor={fileId}>File name</Label>
          <div className={cx(fieldCls, "flex h-11 items-center pr-3 focus-within:border-fg/35 focus-within:bg-card")}>
            <input id={fileId} value={filename} onChange={(e) => setFilename(fileNameFor(e.target.value) || e.target.value)} className="min-w-0 flex-1 bg-transparent text-[14px] outline-none" />
            <span className="font-mono text-[12px] text-fg-3">.{type === "print" || type === "sheet" ? "pdf" : type}</span>
          </div>
        </div>

        {pages > 1 && (
          <button
            type="button"
            onClick={exportPages}
            disabled={state.busy}
            className="press flex items-center gap-3 rounded-[20px] bg-card-2/60 p-3.5 text-left shadow-[inset_0_0_0_1px_var(--hair)] transition-colors hover:bg-card-2 disabled:opacity-50"
          >
            <span className="grid size-10 flex-none place-items-center rounded-[14px] bg-fg text-volt">
              <Layers size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-[750]">Every page as a ZIP</span>
              <span className="block text-[12px] leading-[1.35] text-fg-3">
                {pages} pages as {imgType === "png" ? "PNG" : typeLabel}, one file each
              </span>
            </span>
            <Download size={16} className="text-fg-3" />
          </button>
        )}

        {slides > 1 && (
          <button
            type="button"
            onClick={exportSlides}
            disabled={state.busy}
            className="press flex items-center gap-3 rounded-[20px] bg-card-2/60 p-3.5 text-left shadow-[inset_0_0_0_1px_var(--hair)] transition-colors hover:bg-card-2 disabled:opacity-50"
          >
            <span className="grid size-10 flex-none place-items-center rounded-[14px] bg-fg text-volt">
              <Layers size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-[750]">Cut into {slides} slides</span>
              <span className="block text-[12px] leading-[1.35] text-fg-3">One seamless panorama, as {slides} PNGs in a ZIP, ready to post as a carousel</span>
            </span>
            <Download size={16} className="text-fg-3" />
          </button>
        )}

        {allSizes.length > 1 && (
          <button
            type="button"
            onClick={exportAll}
            disabled={state.busy}
            className="press flex items-center gap-3 rounded-[20px] bg-card-2/60 p-3.5 text-left shadow-[inset_0_0_0_1px_var(--hair)] transition-colors hover:bg-card-2 disabled:opacity-50"
          >
            <span className="grid size-10 flex-none place-items-center rounded-[14px] bg-fg text-volt">
              <Layers size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-[750]">Every size as a ZIP</span>
              <span className="block text-[12px] leading-[1.35] text-fg-3">
                {linkedRefs.length > 1
                  ? `${allSizes.length} linked sizes, each with its own changes, as `
                  : `${allSizes.length} ${KINDS[kind].label.toLowerCase()} sizes as `}
                {type === "jpg" || type === "webp" ? typeLabel : "PNG"}, print sizes at 300 DPI
              </span>
            </span>
            <Download size={16} className="text-fg-3" />
          </button>
        )}
      </div>

      <div className="safe-b flex-none border-t border-hair">
        <div className="relative h-0.5 overflow-hidden">
          <span
            className={cx("absolute inset-y-0 left-0 bg-volt transition-[width,opacity] duration-300", state.busy ? "opacity-100" : "opacity-0")}
            style={{ width: `${Math.max(4, state.progress * 100)}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 px-6 py-4 max-sm:px-5">
          <div className="min-w-0 flex-1 basis-full text-[12.5px] sm:basis-auto">
            {state.busy && (
              <span className="flex items-center gap-2 text-fg-2">
                <Loader2 size={14} className="animate-spin" /> {state.label} {state.progress > 0 && `${Math.round(state.progress * 100)}%`}
              </span>
            )}
            {!state.busy && state.done && <span className="rise block text-fg-2">{state.done}</span>}
            {!state.busy && state.error && <span className="rise block text-red-500">{state.error}</span>}
          </div>
          <Button onClick={copy} disabled={state.busy} title="Copy as PNG" className="max-sm:flex-1">
            <Clipboard size={15} /> Copy
          </Button>
          {share && (
            <Button onClick={doShare} disabled={state.busy} className="max-sm:flex-1">
              <Share2 size={15} /> Share
            </Button>
          )}
          <Button variant="volt" onClick={run} disabled={state.busy} className="max-sm:basis-full">
            <Download size={15} /> Export {typeLabel}
          </Button>
        </div>
      </div>
    </>
  )
}
