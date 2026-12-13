import type { Design } from "./design"
import { applyPageResize, type CanvasElement } from "./elements"
import { pageSizeOf, type CustomSize } from "./formats"

/**
 * Magic resize v2: one design, many sizes, linked.
 *
 * A linked design has a master size. Every other linked size is the master's
 * elements resized under their constraints, plus that size's own overrides:
 * whatever the person moved, restyled, added or removed while editing that
 * size. Overrides are kept as the difference from what the master would give,
 * so an edit to the master flows into every size, except for the exact
 * properties a size has taken over for itself.
 *
 * Words, style and the template's own layout are shared by every size
 * already, so only the free elements need this.
 *
 * Mutators change the design they are given: use them inside a store
 * `update` recipe, which works on a copy.
 */

export type SizeRef = { format: string; custom?: CustomSize | null }

/** A property a size has taken over. null means the size removed it. */
type Override = Record<string, unknown>

export type VariantRecord = {
  overrides: Record<string, Override>
  /** Master elements this size deleted. */
  removed: string[]
  /** Elements added in this size only. */
  extras: CanvasElement[]
  /** The stacking order, when this size changed it. */
  order?: string[]
}

export type LinkedSizes = {
  master: string
  sizes: Record<string, SizeRef>
  /** The master's elements as of the last time the master was left. While the master is open, the design's own elements are the master's. */
  masterElements: CanvasElement[]
  variants: Record<string, VariantRecord>
}

const empty = (): VariantRecord => ({ overrides: {}, removed: [], extras: [] })

/** A stable key for a size: its preset id, or its custom dimensions. */
export function sizeKey(ref: SizeRef): string {
  if (ref.format === "custom" && ref.custom) return `custom:${ref.custom.w}x${ref.custom.h}${ref.custom.unit}`
  return ref.format
}

const refOf = (d: Pick<Design, "format" | "custom">): SizeRef => ({ format: d.format, custom: d.format === "custom" ? d.custom : null })

export const isLinked = (d: Pick<Design, "linked">) => !!d.linked

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** What the master gives at another size, before any overrides. */
function auto(master: CanvasElement[], from: SizeRef, to: SizeRef): CanvasElement[] {
  const f = pageSizeOf(from)
  const t = pageSizeOf(to)
  return applyPageResize(master, f.w, f.h, t.w, t.h)
}

/** The difference between the elements shown at a size and what the master would give. */
export function diffVariant(current: CanvasElement[], base: CanvasElement[]): VariantRecord {
  const baseById = new Map(base.map((el) => [el.id, el]))
  const rec = empty()
  const seen = new Set<string>()
  for (const el of current) {
    seen.add(el.id)
    const a = baseById.get(el.id)
    if (!a) {
      rec.extras.push(el)
      continue
    }
    if (a === el) continue
    const diff: Override = {}
    const e = el as unknown as Record<string, unknown>
    const b = a as unknown as Record<string, unknown>
    for (const k of new Set([...Object.keys(e), ...Object.keys(b)])) {
      if (k === "id") continue
      if (!same(e[k], b[k])) diff[k] = k in e && e[k] !== undefined ? e[k] : null
    }
    if (Object.keys(diff).length) rec.overrides[el.id] = diff
  }
  rec.removed = base.filter((el) => !seen.has(el.id)).map((el) => el.id)
  const natural = [...base.filter((el) => seen.has(el.id)), ...rec.extras].map((el) => el.id)
  const actual = current.map((el) => el.id)
  if (!same(natural, actual)) rec.order = actual
  return rec
}

/** The elements shown at a size: the master's, resized, with the size's own overrides on top. */
export function realize(master: CanvasElement[], rec: VariantRecord, from: SizeRef, to: SizeRef): CanvasElement[] {
  const removed = new Set(rec.removed)
  const out = auto(master, from, to)
    .filter((el) => !removed.has(el.id))
    .map((el) => {
      const o = rec.overrides[el.id]
      if (!o) return el
      const next = { ...el } as unknown as Record<string, unknown>
      for (const [k, v] of Object.entries(o)) {
        if (v === null) delete next[k]
        else next[k] = structuredClone(v)
      }
      return next as unknown as CanvasElement
    })
  out.push(...rec.extras.map((el) => structuredClone(el)))
  if (!rec.order) return out
  const pos = new Map(rec.order.map((id, i) => [id, i]))
  return [...out].sort((a, b) => (pos.get(a.id) ?? 1e9) - (pos.get(b.id) ?? 1e9))
}

/** Pulls what is on screen back into the link: the master's elements, or this size's overrides. */
export function syncLinked(d: Design) {
  const l = d.linked
  if (!l) return
  const cur = sizeKey(refOf(d))
  if (cur === l.master) {
    l.masterElements = structuredClone(d.elements)
    return
  }
  l.variants[cur] = diffVariant(d.elements, auto(l.masterElements, l.sizes[l.master], refOf(d)))
}

/** Links the current size with others: from now on, edits at the master reach all of them. A multi-page design cannot be linked. */
export function linkSizes(d: Design, targets: SizeRef[]): boolean {
  if (d.pages && d.pages.length > 1) return false
  if (!d.linked) {
    const here = refOf(d)
    d.linked = { master: sizeKey(here), sizes: { [sizeKey(here)]: here }, masterElements: structuredClone(d.elements), variants: {} }
  } else {
    syncLinked(d)
  }
  for (const t of targets) {
    const k = sizeKey(t)
    if (d.linked.sizes[k]) continue
    d.linked.sizes[k] = { format: t.format, custom: t.custom ?? null }
    d.linked.variants[k] = empty()
  }
  return true
}

/** Opens another linked size. A size not linked yet joins the link. */
export function switchSize(d: Design, to: SizeRef) {
  const l = d.linked
  if (!l) return
  const key = sizeKey(to)
  if (key === sizeKey(refOf(d))) return
  syncLinked(d)
  if (!l.sizes[key]) {
    l.sizes[key] = { format: to.format, custom: to.custom ?? null }
    l.variants[key] = empty()
  }
  d.format = to.format
  d.custom = to.custom ?? null
  d.elements = key === l.master ? structuredClone(l.masterElements) : realize(l.masterElements, l.variants[key] ?? empty(), l.sizes[l.master], to)
}

/** Ends the link. Every size keeps being what it is now: the open one stays as it is, the others are gone. */
export function unlinkSizes(d: Design) {
  delete d.linked
}

/** The design as it looks at a linked size, without opening it. Used by exports. */
export function designAtSize(d: Design, to: SizeRef): Design {
  const l = d.linked
  const key = sizeKey(to)
  if (!l || key === sizeKey(refOf(d))) return { ...d, format: to.format, custom: to.custom ?? null, linked: undefined }
  const cur = sizeKey(refOf(d))
  const masterNow = cur === l.master ? d.elements : l.masterElements
  const masterRef = l.sizes[l.master]
  const rec = key === l.master ? null : cur === key ? null : (l.variants[key] ?? empty())
  const elements = key === l.master ? masterNow : realize(masterNow, rec ?? empty(), masterRef, to)
  return { ...d, format: to.format, custom: to.custom ?? null, elements, linked: undefined }
}

/** The linked sizes in the order they were linked. */
export const linkedSizeRefs = (d: Pick<Design, "linked">): SizeRef[] => (d.linked ? Object.values(d.linked.sizes) : [])
