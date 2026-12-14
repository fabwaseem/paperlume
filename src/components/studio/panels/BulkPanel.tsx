"use client"

import { Columns2, Download, FileSpreadsheet, Images, Layers, Link2, Loader2, Upload, X } from "lucide-react"
import { useEffect, useMemo, useRef, useState, type DragEvent } from "react"
import {
  applyRow,
  autoMap,
  BULK_TARGETS,
  designHasQr,
  fetchGoogleSheet,
  imageColumns,
  parseCsv,
  parseXlsx,
  prepareSheetImages,
  sampleSheetCsv,
  type BulkMapping,
  type ImageProblem,
  type SheetData,
} from "@/lib/bulk"
import { PALETTES, type Design } from "@/lib/design"
import { BATCH_FORMATS, batchPlan, designForBatchSize, type BatchFormat, type BatchSizes } from "@/lib/batch"
import { download, fileNameFor, renderBlob, renderDesignFile, renderDesignsPdf, zip } from "@/lib/exporter"
import { formatOf, nativeWidth } from "@/lib/formats"
import { imageToDataUrl } from "@/lib/images"
import { readLibrary, useLibrary, writeLibrary } from "@/lib/library"
import { makeVariant, variantDiffers, type Palette } from "@/lib/variants"
import { BUILT_IN_VARIABLES, designVariables, rowValues, squashKey } from "@/lib/variables"
import { useCurrent, useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import { getTemplate } from "@/templates/registry"
import { withOffscreen } from "../offscreen"
import { Thumb } from "../Thumb"
import { Button, cx, fieldCls, Label, NumberField, Section, Segmented, Select, PanelHeader, Toggle } from "../ui"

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
  const [fitText, setFitText] = useState(true)
  /** Columns whose empty cell hides what they fill. */
  const [hideWhenEmpty, setHideWhenEmpty] = useState<number[]>([])
  /** Image files added for file-name cells, by lowercase name. */
  const [imageFiles, setImageFiles] = useState<Map<string, string>>(new Map())
  /** The sheet with image cells resolved to data URLs, kept with the inputs it was made from. */
  const [prepared, setPrepared] = useState<{
    from: { sheet: SheetData; mapping: BulkMapping; files: Map<string, string> }
    sheet: SheetData
    problems: ImageProblem[]
  } | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const imageInput = useRef<HTMLInputElement>(null)

  // Batch export: chosen designs × sizes × formats, named by a pattern.
  const library = useLibrary()
  const [batchCurrent, setBatchCurrent] = useState(true)
  const [batchSaved, setBatchSaved] = useState<string[]>([])
  const [batchSizes, setBatchSizes] = useState<BatchSizes>("current")
  const [batchFormats, setBatchFormats] = useState<BatchFormat[]>(["png"])
  const [batchPattern, setBatchPattern] = useState("{design}-{size}")
  const [batchBusy, setBatchBusy] = useState<{ done: number; total: number } | null>(null)
  useEffect(() => {
    void useLibrary.getState().load()
  }, [])
  const savedDesigns = library.designs.filter((d) => d.id !== design.id)
  const batchDesigns = [...(batchCurrent ? [design] : []), ...savedDesigns.filter((d) => batchSaved.includes(d.id))]
  const batchFiles = batchPlan(batchDesigns, batchSizes, batchFormats, batchPattern)

  const exportBatch = async () => {
    if (batchFiles.length === 0 || batchBusy) return
    setBatchBusy({ done: 0, total: batchFiles.length })
    try {
      const files: Record<string, Blob> = {}
      for (const [i, file] of batchFiles.entries()) {
        files[file.filename] = await renderDesignFile(designForBatchSize(file.design, file.size), file.format, width)
        setBatchBusy({ done: i + 1, total: batchFiles.length })
      }
      download(await zip(files), "paperlume-batch.zip")
      toast(`Batch exported: ${batchFiles.length} ${batchFiles.length === 1 ? "file" : "files"} in one ZIP.`, { tone: "success" })
    } catch (e) {
      toast(e instanceof Error ? e.message : "The batch could not be exported.", { tone: "error", duration: 8000 })
    } finally {
      setBatchBusy(null)
    }
  }

  // A/B variants: B is this design with a different headline, palette
  // or photo, compared side by side before either is used.
  const [variantLead, setVariantLead] = useState<string | null>(null)
  const [variantAccent, setVariantAccent] = useState<string | null>(null)
  const [variantPalette, setVariantPalette] = useState<Palette | null>(null)
  const [variantPhoto, setVariantPhoto] = useState<string | null>(null)
  const [variantBusy, setVariantBusy] = useState(false)
  const variantPhotoInput = useRef<HTMLInputElement>(null)
  const variantChanges = {
    headlineLead: variantLead ?? undefined,
    headlineAccent: variantAccent ?? undefined,
    palette: variantPalette ?? undefined,
    photoSrc: variantPhoto ?? undefined,
  }
  const variantB = useMemo(
    () =>
      makeVariant(design, {
        headlineLead: variantLead ?? undefined,
        headlineAccent: variantAccent ?? undefined,
        palette: variantPalette ?? undefined,
        photoSrc: variantPhoto ?? undefined,
      }),
    [design, variantLead, variantAccent, variantPalette, variantPhoto],
  )
  const variantChanged = variantDiffers(design, variantChanges)

  const useVariantB = () => {
    useStudio.getState().update((d) => {
      d.content.headline = structuredClone(variantB.content.headline)
      d.content.photo = structuredClone(variantB.content.photo)
      d.style = structuredClone(variantB.style)
    })
    toast("Variant B is now the design. Undo brings A back.", { tone: "success" })
  }

  const saveVariantB = async () => {
    const lib = await readLibrary().catch(() => null)
    if (!lib) return toast("Couldn't read your saved designs.", { tone: "error" })
    const saved = { ...variantB, name: `${design.name} (B)` }
    await writeLibrary({ designs: [saved, ...lib.designs], currentId: lib.currentId })
    await useLibrary.getState().load()
    toast(`Saved “${saved.name}” to your designs.`, { tone: "success" })
  }

  const exportBoth = async () => {
    if (variantBusy) return
    setVariantBusy(true)
    try {
      const files: Record<string, Blob> = {
        [`${fileNameFor(design.name)}-a.png`]: await renderDesignFile(design, "png", width),
        [`${fileNameFor(design.name)}-b.png`]: await renderDesignFile(variantB, "png", width),
      }
      download(await zip(files), `${fileNameFor(design.name)}-ab.zip`)
      toast("Both variants exported in one ZIP.", { tone: "success" })
    } catch (e) {
      toast(e instanceof Error ? e.message : "The variants could not be exported.", { tone: "error", duration: 8000 })
    } finally {
      setVariantBusy(false)
    }
  }

  const needsImages = imageColumns(mapping).length > 0
  const qrMapped = Object.values(mapping).includes("qr.url")

  // Image cells resolve whenever the sheet, the mapping or the added
  // files change: URLs fetched once, file names matched, failures
  // reported per row instead of failing the run.
  useEffect(() => {
    if (!sheet || !needsImages) return
    let live = true
    const from = { sheet, mapping, files: imageFiles }
    prepareSheetImages(sheet, mapping, imageFiles)
      .then((out) => {
        if (live) setPrepared({ from, ...out })
      })
      .catch(() => {
        if (live) setPrepared({ from, sheet, problems: [] })
      })
    return () => {
      live = false
    }
  }, [sheet, mapping, imageFiles, needsImages])

  const preparedCurrent =
    prepared && sheet && prepared.from.sheet === sheet && prepared.from.mapping === mapping && prepared.from.files === imageFiles
      ? prepared
      : null
  const preparing = !!sheet && needsImages && !preparedCurrent
  const effectiveSheet = preparedCurrent?.sheet ?? sheet
  const designs = useMemo(
    () =>
      effectiveSheet && sheet
        ? effectiveSheet.rows.map((row, i) =>
            applyRow(design, row, mapping, { fitText, hideWhenEmpty, variables: rowValues(sheet.headers, row, i) }),
          )
        : [],
    [design, effectiveSheet, sheet, mapping, fitText, hideWhenEmpty],
  )
  const mappedCount = Object.keys(mapping).length
  /** The {variables} this design's words use, and the column each one reads. */
  const variables = useMemo(() => designVariables(design), [design])

  const take = (data: SheetData) => {
    setSheet(data)
    // A bulk template's own columns map first, by their exact labels;
    // everything else falls to the usual header spellings.
    const start = autoMap(data.headers)
    const fields = getTemplate(design.templateId).bulk?.fields
    if (fields) {
      data.headers.forEach((header, i) => {
        const field = fields.find((f) => squashKey(f.label) === squashKey(header))
        if (field) start[i] = field.path
      })
    }
    setMapping(start)
    setHideWhenEmpty([])
    toast(`${data.rows.length} ${data.rows.length === 1 ? "row" : "rows"} from ${data.source}. Columns mapped where the headers gave them away.`, { tone: "success" })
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

  const takeImages = async (files: FileList) => {
    const next = new Map(imageFiles)
    for (const file of files) {
      try {
        next.set(file.name.toLowerCase(), await imageToDataUrl(file))
      } catch {
        toast(`“${file.name}” could not be read as an image.`, { tone: "error" })
      }
    }
    setImageFiles(next)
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
                {sheet.rows.length} {sheet.rows.length === 1 ? "row" : "rows"} · {sheet.headers.length} columns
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
                {getTemplate(design.templateId).bulk && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const template = getTemplate(design.templateId)
                      download(
                        new Blob([sampleSheetCsv(template.bulk!.fields)], { type: "text/csv" }),
                        `${template.id}-sample-sheet.csv`,
                      )
                    }}
                  >
                    <Download className="size-3.5" aria-hidden /> Sample sheet for this template
                  </Button>
                )}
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
          <Toggle
            label="Fit long text automatically"
            hint="A long name or title shrinks to its box instead of spilling"
            checked={fitText}
            onChange={setFitText}
          />
          {variables.length > 0 && (
            <div className="grid gap-1.5 rounded-[18px] bg-card-2/60 p-3.5">
              <p className="text-[13px] font-[750]">Variables in this design</p>
              {variables.map((name) => {
                const key = squashKey(name)
                const column = sheet.headers.find((h) => squashKey(h) === key)
                return (
                  <p key={name} className="flex items-baseline justify-between gap-2 text-[12.5px]">
                    <code className="rounded-[7px] bg-card px-1.5 py-0.5 font-mono text-[11.5px]">{`{${name}}`}</code>
                    <span className={column || BUILT_IN_VARIABLES.has(key) ? "text-fg-3" : "font-[650] text-amber-600 dark:text-amber-400"}>
                      {column ? `from the ${column} column` : BUILT_IN_VARIABLES.has(key) ? "built in" : "not in your sheet"}
                    </span>
                  </p>
                )
              })}
              <p className="text-[11.5px] leading-[1.45] text-fg-3">
                Variables fill from the column of the same name, mapped or not. {"{#if vip}…{#else}…{/if}"} shows the part a row earns.
              </p>
            </div>
          )}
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
              {mapping[i] && (
                <label className="mt-1 flex cursor-pointer items-center gap-2 px-1 text-[12px] text-fg-2">
                  <input
                    type="checkbox"
                    checked={hideWhenEmpty.includes(i)}
                    onChange={(e) => setHideWhenEmpty((h) => (e.target.checked ? [...h, i] : h.filter((c) => c !== i)))}
                    className="size-3.5 accent-current"
                  />
                  Hide when the cell is empty
                </label>
              )}
            </div>
          ))}

          {needsImages && (
            <div className="grid gap-2 rounded-[18px] bg-card-2/60 p-3.5">
              <p className="flex items-center gap-2 text-[13px] font-[750]">
                <Images size={15} /> Images in the sheet
              </p>
              <p className="text-[12px] leading-[1.5] text-fg-2">
                A cell can hold an image link, fetched as it is, or a file name. Add the files here and each row picks its own by name.
              </p>
              <div>
                <Button variant="soft" size="sm" onClick={() => imageInput.current?.click()}>
                  Add image files
                </Button>
                <input
                  ref={imageInput}
                  type="file"
                  accept="image/*"
                  multiple
                  aria-label="Image files"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.length) void takeImages(e.target.files)
                    e.target.value = ""
                  }}
                />
              </div>
              {imageFiles.size > 0 && (
                <p className="text-[12px] text-fg-3">
                  {imageFiles.size} {imageFiles.size === 1 ? "file" : "files"} added: {[...imageFiles.keys()].join(", ")}
                </p>
              )}
              {preparing && (
                <p className="flex items-center gap-2 text-[12px] text-fg-2">
                  <Loader2 size={13} className="animate-spin" /> Fetching row images…
                </p>
              )}
            </div>
          )}

          {qrMapped && !designHasQr(design) && (
            <p className="rounded-[18px] bg-amber-500/10 p-3.5 text-[12.5px] leading-[1.5] text-amber-700 dark:text-amber-300">
              A QR link is mapped, but this design has no QR code to put it in. Add one from the Add panel, and every row gets its own code.
            </p>
          )}
        </Section>
      )}

      {sheet && (
        <Section title="Preview" count={designs.length}>
          {preparedCurrent && preparedCurrent.problems.length > 0 && (
            <div className="grid gap-1 rounded-[18px] bg-amber-500/10 p-3.5 text-[12.5px] leading-[1.5] text-amber-700 dark:text-amber-300">
              {preparedCurrent.problems.slice(0, 4).map((p, i) => (
                <p key={i}>
                  Row {p.row}: {p.header} “{p.value}” {p.reason}.
                </p>
              ))}
              {preparedCurrent.problems.length > 4 && <p>…and {preparedCurrent.problems.length - 4} more like these.</p>}
            </div>
          )}
          {mappedCount === 0 && variables.length === 0 ? (
            <p className="rounded-[18px] bg-card-2/60 p-3.5 text-[12.5px] leading-[1.5] text-fg-2">
              No column is mapped yet, so every row would look the same. Map at least one column above, or write {"{name}"} in the design’s words.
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
          <Button variant="volt" size="lg" className="w-full" onClick={() => void exportAll()} disabled={!!busy || preparing || (mappedCount === 0 && variables.length === 0)}>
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

      <Section title="Batch export" icon={<Layers size={15} />} count={batchFiles.length}>
        <p className="text-[12.5px] leading-[1.5] text-fg-2">
          Every chosen design, at every chosen size, in every chosen format, in one ZIP.
        </p>
        <div className="grid gap-1.5">
          <Label>Designs</Label>
          <label className="flex cursor-pointer items-center gap-2 text-[13px]">
            <input type="checkbox" checked={batchCurrent} onChange={(e) => setBatchCurrent(e.target.checked)} className="size-4 accent-current" />
            This design ({design.name})
          </label>
          {savedDesigns.map((d) => (
            <label key={d.id} className="flex cursor-pointer items-center gap-2 text-[13px]">
              <input
                type="checkbox"
                checked={batchSaved.includes(d.id)}
                onChange={(e) => setBatchSaved((s) => (e.target.checked ? [...s, d.id] : s.filter((id) => id !== d.id)))}
                className="size-4 accent-current"
              />
              {d.name}
            </label>
          ))}
          {savedDesigns.length === 0 && <p className="text-[11.5px] text-fg-3">Saved designs appear here once you save some.</p>}
        </div>
        <Segmented<BatchSizes>
          label="Sizes"
          value={batchSizes}
          onChange={setBatchSizes}
          options={[
            { value: "current", label: "Current size" },
            { value: "template", label: "Template sizes" },
            { value: "linked", label: "Linked sizes" },
          ]}
        />
        <div className="grid gap-1.5">
          <Label>Formats</Label>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {BATCH_FORMATS.map((f) => (
              <label key={f.id} className="flex cursor-pointer items-center gap-2 text-[13px]">
                <input
                  type="checkbox"
                  checked={batchFormats.includes(f.id)}
                  onChange={(e) =>
                    setBatchFormats((s) => (e.target.checked ? [...s, f.id] : s.filter((id) => id !== f.id)))
                  }
                  className="size-4 accent-current"
                />
                {f.label}
              </label>
            ))}
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="batch-pattern">File naming pattern</Label>
          <input
            id="batch-pattern"
            value={batchPattern}
            onChange={(e) => setBatchPattern(e.target.value)}
            className={fieldCls}
            aria-label="File naming pattern"
          />
          <p className="text-[11.5px] leading-[1.45] text-fg-3">
            {"{design}"} {"{size}"} {"{format}"} {"{n}"} fill in per file.
            {batchFiles[0] ? (
              <>
                {" "}
                First file: <code className="font-mono text-[11px]">{batchFiles[0].filename}</code>
              </>
            ) : null}
          </p>
        </div>
        <Button variant="volt" size="lg" className="w-full" onClick={() => void exportBatch()} disabled={!!batchBusy || batchFiles.length === 0}>
          {batchBusy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
          {batchBusy
            ? `Rendering ${batchBusy.done} of ${batchBusy.total}…`
            : `Export batch (${batchFiles.length} ${batchFiles.length === 1 ? "file" : "files"})`}
        </Button>
      </Section>

      <Section title="A/B variants" icon={<Columns2 size={15} />}>
        <p className="text-[12.5px] leading-[1.5] text-fg-2">
          Try a different headline, palette or photo as variant B, compare it with A, then use it, save it, or export both.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <figure className="min-w-0">
            <div className="overflow-hidden rounded-[14px] ring-1 ring-hair">
              <Thumb design={design} width={132} />
            </div>
            <figcaption className="mt-1.5 text-[11.5px] font-[700] text-fg-2">A · current</figcaption>
          </figure>
          <figure className="min-w-0">
            <div className="overflow-hidden rounded-[14px] ring-1 ring-hair">
              <Thumb design={variantB} width={132} />
            </div>
            <figcaption className="mt-1.5 text-[11.5px] font-[700] text-fg-2">B · variant</figcaption>
          </figure>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="variant-lead">B headline</Label>
          <input
            id="variant-lead"
            value={variantLead ?? design.content.headline.lead}
            onChange={(e) => setVariantLead(e.target.value)}
            className={fieldCls}
            aria-label="Variant B headline"
          />
          <input
            value={variantAccent ?? design.content.headline.accent}
            onChange={(e) => setVariantAccent(e.target.value)}
            className={fieldCls}
            aria-label="Variant B headline accent"
            placeholder="Accent line"
          />
        </div>
        <div className="grid gap-1.5">
          <Label>B palette</Label>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setVariantPalette(null)}
              aria-pressed={variantPalette === null}
              className={cx(
                "rounded-full px-2.5 py-1 text-[11.5px] font-[650] ring-1 ring-hair",
                variantPalette === null ? "bg-card-2 text-fg" : "text-fg-3",
              )}
            >
              Keep colours
            </button>
            {PALETTES.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setVariantPalette(p)}
                aria-pressed={variantPalette?.name === p.name}
                aria-label={`Variant B palette ${p.name}`}
                title={p.name}
                className={cx(
                  "flex overflow-hidden rounded-full ring-1",
                  variantPalette?.name === p.name ? "ring-2 ring-fg" : "ring-hair",
                )}
              >
                <span className="size-5" style={{ background: p.accent }} />
                <span className="size-5" style={{ background: p.paper }} />
                <span className="size-5" style={{ background: p.ink }} />
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => variantPhotoInput.current?.click()}>
            <Images className="size-3.5" aria-hidden /> {variantPhoto ? "Change B photo" : "B photo"}
          </Button>
          {variantPhoto && (
            <Button variant="ghost" size="sm" onClick={() => setVariantPhoto(null)}>
              Keep A photo
            </Button>
          )}
          <input
            ref={variantPhotoInput}
            type="file"
            accept="image/*"
            className="hidden"
            aria-label="Variant B photo file"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ""
              if (!file) return
              void imageToDataUrl(file)
                .then(setVariantPhoto)
                .catch(() => toast("That image could not be read.", { tone: "error" }))
            }}
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Button variant="volt" size="sm" onClick={useVariantB} disabled={!variantChanged}>
            Use B
          </Button>
          <Button variant="ghost" size="sm" onClick={() => void saveVariantB()} disabled={!variantChanged}>
            Save B
          </Button>
          <Button variant="ghost" size="sm" onClick={() => void exportBoth()} disabled={variantBusy}>
            {variantBusy ? <Loader2 size={14} className="animate-spin" /> : null} Export both
          </Button>
        </div>
      </Section>
    </div>
  )
}
