"use client"

import { Download, FileSpreadsheet, Link2, Loader2, Upload, X } from "lucide-react"
import { useMemo, useRef, useState, type DragEvent } from "react"
import {
  applyRow,
  autoMap,
  BULK_TARGETS,
  fetchGoogleSheet,
  parseCsv,
  parseXlsx,
  type BulkMapping,
  type SheetData,
} from "@/lib/bulk"
import type { Design } from "@/lib/design"
import { download, fileNameFor, renderBlob, renderDesignsPdf, zip } from "@/lib/exporter"
import { formatOf, nativeWidth } from "@/lib/formats"
import { useCurrent, useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import { withOffscreen } from "../offscreen"
import { Thumb } from "../Thumb"
import { Button, cx, fieldCls, Label, NumberField, Section, Segmented, Select, PanelHeader } from "../ui"

/**
 * Bulk create (Stage 6): one design becomes many, one per spreadsheet
 * row. Bring a CSV or Excel file, paste rows, or paste a Google Sheets
 * link; map each column to a field of the design; preview every row;
 * export a ZIP of images or one PDF. Everything is read and rendered
 * in this browser. The panel loads on demand, like Smart help, so its
 * weight stays out of the first load.
 */

const SAMPLE_CSV = `Name,Course,Date,QR link
Ayesha Khan,Design Foundations,13 December 2026,https://northline.academy/verify/ayesha
Bilal Ahmed,Design Foundations,13 December 2026,https://northline.academy/verify/bilal
Fatima Noor,Brand Systems,13 December 2026,https://northline.academy/verify/fatima
Omar Sheikh,Brand Systems,13 December 2026,https://northline.academy/verify/omar`

type ExportKind = "png" | "jpg" | "webp" | "pdf"

export function BulkPanel() {
  const design = useCurrent()
  const [sheet, setSheet] = useState<SheetData | null>(null)
  const [mapping, setMapping] = useState<BulkMapping>({})
  const [link, setLink] = useState("")
  const [paste, setPaste] = useState("")
  const [showPaste, setShowPaste] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [kind, setKind] = useState<ExportKind>("pdf")
  const format = formatOf(design)
  const [width, setWidth] = useState(() => (format.unit === "px" ? Math.min(format.w * 2, 4000) : nativeWidth(format, 300)))
  const [busy, setBusy] = useState<{ label: string; progress: number } | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const designs = useMemo(
    () => (sheet ? sheet.rows.map((row) => applyRow(design, row, mapping)) : []),
    [design, sheet, mapping],
  )
  const mappedCount = Object.keys(mapping).length

  const take = (data: SheetData) => {
    setSheet(data)
    setMapping(autoMap(data.headers))
    toast(`${data.rows.length} rows from ${data.source}. Columns mapped where the headers gave them away.`, { tone: "success" })
  }

  const fail = (e: unknown) => toast(e instanceof Error ? e.message : "That sheet could not be read.", { tone: "error", duration: 8000 })

  const takeFile = async (file: File) => {
    try {
      if (/\.xlsx$/i.test(file.name)) take(await parseXlsx(new Uint8Array(await file.arrayBuffer()), file.name))
      else take(parseCsv(await file.text(), file.name))
    } catch (e) {
      fail(e)
    }
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) void takeFile(file)
  }

  const takeLink = async () => {
    setBusy({ label: "Fetching the sheet", progress: 0 })
    try {
      take(await fetchGoogleSheet(link))
    } catch (e) {
      fail(e)
    } finally {
      setBusy(null)
    }
  }

  const clear = () => {
    setSheet(null)
    setMapping({})
  }

  /** The file name for a row: the mapped name column when there is one, else the design and its number. */
  const rowName = (d: Design, i: number) => {
    const named = Object.values(mapping).includes("__name") && d.name !== design.name
    return named ? fileNameFor(d.name) : `${fileNameFor(design.name)}-${i + 1}`
  }

  const exportAll = async () => {
    if (!sheet || designs.length === 0) return
    // A download saves the design too, as in the export dialog: the file
    // going out is the work as it stands.
    await useStudio.getState().save()
    setBusy({ label: kind === "pdf" ? "Rendering the PDF" : "Rendering rows", progress: 0 })
    try {
      if (kind === "pdf") {
        const out = await renderDesignsPdf(designs, width, 0.92, (p) => setBusy({ label: "Rendering the PDF", progress: p }))
        download(out, `${fileNameFor(design.name)}-bulk.pdf`)
        toast(`Saved one PDF with ${designs.length} ${designs.length === 1 ? "design" : "designs"}.`, { tone: "success" })
      } else {
        const files: Record<string, Blob> = {}
        const used = new Map<string, number>()
        for (const [i, d] of designs.entries()) {
          setBusy({ label: `Rendering row ${i + 1} of ${designs.length}`, progress: i / designs.length })
          let name = rowName(d, i)
          const seen = (used.get(name) ?? 0) + 1
          used.set(name, seen)
          if (seen > 1) name = `${name}-${seen}`
          files[`${name}.${kind}`] = await withOffscreen(d, (node) => renderBlob(node, d, kind, width))
        }
        const out = await zip(files)
        download(out, `${fileNameFor(design.name)}-bulk.zip`)
        toast(`Saved ${designs.length} ${kind.toUpperCase()} files in a ZIP.`, { tone: "success" })
      }
    } catch (e) {
      fail(e)
    } finally {
      setBusy(null)
    }
  }

  const targetOptions = [
    { value: "", label: "Ignore this column" },
    ...BULK_TARGETS.map((t) => ({ value: t.id, label: t.label, group: t.group })),
  ]

  return (
    <div className="px-5 pb-6">
      <PanelHeader
        title="Bulk create"
        sub="One design, many rows. Bring a spreadsheet, map the columns to this design's fields, and export them all."
      />

      <Section title="Your sheet" icon={<FileSpreadsheet size={15} />}>
        {sheet ? (
          <div className="flex items-center gap-3 rounded-[18px] bg-card-2/60 p-3.5">
            <span className="grid size-10 flex-none place-items-center rounded-[14px] bg-fg text-volt">
              <FileSpreadsheet size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-[750]">{sheet.source}</span>
              <span className="block text-[12px] text-fg-3">
                {sheet.rows.length} rows · {sheet.headers.length} columns
              </span>
            </span>
            <Button size="icon-sm" variant="ghost" onClick={clear} aria-label="Remove sheet" title="Remove sheet">
              <X size={15} />
            </Button>
          </div>
        ) : (
          <>
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={cx(
                "grid place-items-center gap-2 rounded-[20px] border border-dashed px-4 py-6 text-center transition-colors",
                dragging ? "border-fg/50 bg-card-2" : "border-hair-2 bg-card-2/40",
              )}
            >
              <Upload size={20} className="text-fg-3" />
              <p className="text-[13px] leading-[1.45] text-fg-2">
                Drop a <b>CSV</b> or <b>Excel</b> file here, or
              </p>
              <Button variant="soft" size="sm" onClick={() => fileInput.current?.click()}>
                Choose a file
              </Button>
              <input
                ref={fileInput}
                type="file"
                accept=".csv,.tsv,.txt,.xlsx"
                aria-label="Spreadsheet file"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) void takeFile(file)
                  e.target.value = ""
                }}
              />
              <p className="text-[11.5px] text-fg-3">The first row is the header. The file never leaves this browser.</p>
            </div>

            <div>
              <Label>Google Sheets link</Label>
              <div className="flex gap-2">
                <div className={cx(fieldCls, "flex h-11 min-w-0 flex-1 items-center gap-2 focus-within:border-fg/35 focus-within:bg-card")}>
                  <Link2 size={15} className="flex-none text-fg-3" />
                  <input
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/…"
                    aria-label="Google Sheets link"
                    className="min-w-0 flex-1 bg-transparent text-[13.5px] outline-none"
                  />
                </div>
                <Button variant="soft" onClick={() => void takeLink()} disabled={!link.trim() || !!busy}>
                  Fetch
                </Button>
              </div>
              <p className="mt-1.5 text-[11.5px] leading-[1.45] text-fg-3">
                The sheet needs sharing set to “Anyone with the link”. Only the rows are read, here in the browser.
              </p>
            </div>

            {showPaste ? (
              <div>
                <Label>Paste rows</Label>
                <textarea
                  value={paste}
                  onChange={(e) => setPaste(e.target.value)}
                  rows={5}
                  aria-label="Pasted rows"
                  placeholder={"Name,Course\nAyesha Khan,Design Foundations"}
                  className={cx(fieldCls, "min-h-11 resize-y px-3 py-2.5 font-mono text-[12.5px] leading-[1.5]")}
                />
                <div className="mt-2 flex gap-2">
                  <Button
                    variant="soft"
                    size="sm"
                    disabled={!paste.trim()}
                    onClick={() => {
                      try {
                        take(parseCsv(paste, "Pasted rows"))
                      } catch (e) {
                        fail(e)
                      }
                    }}
                  >
                    Use pasted rows
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setShowPaste(false)}>
                    Hide
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Button variant="ghost" size="sm" onClick={() => setShowPaste(true)}>
                  Paste rows instead
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    try {
                      take(parseCsv(SAMPLE_CSV, "Sample data"))
                    } catch (e) {
                      fail(e)
                    }
                  }}
                >
                  Try sample data
                </Button>
              </div>
            )}
          </>
        )}
      </Section>

      {sheet && (
        <Section title="Map columns" count={mappedCount}>
          <p className="-mt-1 text-[12.5px] leading-[1.5] text-fg-3">
            Each column lands on a field of this design. Columns left ignored stay out of every row.
          </p>
          {sheet.headers.map((header, i) => (
            <div key={`${header}-${i}`}>
              <Select
                label={header}
                value={mapping[i] ?? ""}
                options={targetOptions}
                onChange={(v) =>
                  setMapping((m) => {
                    const next = { ...m }
                    if (v) next[i] = v
                    else delete next[i]
                    return next
                  })
                }
              />
              <p className="mt-1 truncate px-1 text-[11.5px] text-fg-3">
                First row: {sheet.rows[0][i] || <span className="italic">empty</span>}
              </p>
            </div>
          ))}
        </Section>
      )}

      {sheet && (
        <Section title="Preview" count={designs.length}>
          {mappedCount === 0 ? (
            <p className="rounded-[18px] bg-card-2/60 p-3.5 text-[12.5px] leading-[1.5] text-fg-2">
              No column is mapped yet, so every row would look the same. Map at least one column above.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {designs.map((d, i) => (
                <figure key={i} className="min-w-0">
                  <div className="overflow-hidden rounded-[14px] ring-1 ring-hair">
                    <Thumb design={d} width={132} />
                  </div>
                  <figcaption className="mt-1.5 truncate text-[11.5px] text-fg-3">
                    {i + 1}. {rowName(d, i)}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </Section>
      )}

      {sheet && (
        <Section title="Export">
          <Segmented<ExportKind>
            label="File type"
            value={kind}
            onChange={setKind}
            options={[
              { value: "pdf", label: "One PDF" },
              { value: "png", label: "PNG ZIP" },
              { value: "jpg", label: "JPG ZIP" },
              { value: "webp", label: "WebP ZIP" },
            ]}
          />
          <NumberField label="Width" value={width} min={200} max={12000} step={10} suffix="px wide" onChange={setWidth} />
          <Button variant="volt" size="lg" className="w-full" onClick={() => void exportAll()} disabled={!!busy || mappedCount === 0}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {busy ? `${busy.label} ${busy.progress > 0 ? `${Math.round(busy.progress * 100)}%` : ""}` : `Export ${designs.length} ${designs.length === 1 ? "design" : "designs"}`}
          </Button>
          <p className="text-[11.5px] leading-[1.45] text-fg-3">
            {kind === "pdf"
              ? "One PDF, a page per row, at the design's exact print size."
              : "A ZIP with one image per row, named from the sheet."}
          </p>
        </Section>
      )}
    </div>
  )
}
