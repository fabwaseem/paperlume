import type { Design } from "./design"
import { applyPageResize } from "./elements"
import { pageSizeOf } from "./formats"
import { designAtSize, linkedSizeRefs } from "./linked-sizes"
import { getTemplate } from "@/templates/registry"
import { templateFormats } from "@/templates/types"

/**
 * Batch export (Stage 6): every chosen design, at every chosen size,
 * in every chosen format, named by a pattern. This module is the pure
 * half: which files a batch holds and what they are called. Rendering
 * stays in the exporter.
 */

export type BatchFormat = "png" | "jpg" | "webp" | "svg" | "pdf"

export const BATCH_FORMATS: { id: BatchFormat; label: string }[] = [
  { id: "png", label: "PNG" },
  { id: "jpg", label: "JPG" },
  { id: "webp", label: "WebP" },
  { id: "svg", label: "SVG" },
  { id: "pdf", label: "PDF" },
]

export type BatchSizes = "current" | "template" | "linked"

/** A name made safe for a file: lowercase words joined by hyphens. */
export const slug = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "design"

/**
 * Fills a naming pattern: {design}, {size}, {format} and {n} (the
 * file's number in the batch, from 1). Unknown tokens stay as written
 * so a typo is visible in the example name. The extension is added
 * when the pattern does not already end with it.
 */
export function expandPattern(pattern: string, values: { design: string; size: string; format: BatchFormat; n: number }): string {
  const filled = pattern
    .replaceAll("{design}", slug(values.design))
    .replaceAll("{size}", slug(values.size))
    .replaceAll("{format}", values.format)
    .replaceAll("{n}", String(values.n))
    .replace(/[/\\:*?"<>|]/g, "-")
    .trim()
  const name = filled || `${slug(values.design)}-${values.n}`
  return name.toLowerCase().endsWith(`.${values.format}`) ? name : `${name}.${values.format}`
}

/** The sizes one design contributes to a batch, as format ids. */
export function batchSizesFor(design: Design, mode: BatchSizes): string[] {
  if (mode === "template") return [...new Set(templateFormats(getTemplate(design.templateId)))]
  if (mode === "linked") {
    const refs = linkedSizeRefs(design).map((r) => r.format)
    return refs.length > 0 ? [...new Set(refs)] : [design.format]
  }
  return [design.format]
}

export type BatchFile = { design: Design; size: string; format: BatchFormat; filename: string }

/**
 * Every file in the batch, in order, with names from the pattern.
 * Two files that would share a name get -2, -3… so nothing in the
 * ZIP overwrites another.
 */
export function batchPlan(designs: Design[], mode: BatchSizes, formats: BatchFormat[], pattern: string): BatchFile[] {
  const files: BatchFile[] = []
  const used = new Map<string, number>()
  for (const design of designs) {
    for (const size of batchSizesFor(design, mode)) {
      for (const format of formats) {
        let filename = expandPattern(pattern, { design: design.name, size, format, n: files.length + 1 })
        const seen = used.get(filename) ?? 0
        used.set(filename, seen + 1)
        if (seen > 0) filename = filename.replace(/(\.[^.]+)$/, `-${seen + 1}$1`)
        files.push({ design, size, format, filename })
      }
    }
  }
  return files
}

/**
 * The design as it looks at a batch size: a linked size realised with
 * its own overrides, any other size reached by resizing the elements
 * under their constraints, exactly as changing the page size does.
 */
export function designForBatchSize(design: Design, format: string): Design {
  if (design.format === format && !design.custom) return design
  if (design.linked && linkedSizeRefs(design).some((r) => r.format === format)) {
    return designAtSize(design, { format })
  }
  const clone = structuredClone(design)
  const oldPage = pageSizeOf(clone)
  clone.format = format
  clone.custom = null
  delete clone.linked
  const newPage = pageSizeOf(clone)
  clone.elements = applyPageResize(clone.elements, oldPage.w, oldPage.h, newPage.w, newPage.h)
  return clone
}
