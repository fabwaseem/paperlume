import { uid, type Content, type Design, type ElementStyle } from "./design"
import type { CanvasElement } from "./elements"
import type { PageMotion } from "./motion"

/**
 * Multi-page designs. The page being edited lives in the design's own
 * fields (template, content, hidden sections, overrides, elements), so the
 * whole editor works on it unchanged. The other pages are parked in
 * `design.pages`; switching pages swaps the live fields with a parked page.
 * Style, size and the brand stay shared across every page.
 *
 * All the mutators here change the design they are given, so they belong
 * inside a store `update` recipe, which works on a copy.
 */

export type PageState = {
  id: string
  name: string
  templateId: string
  content: Content
  hidden: string[]
  overrides?: Record<string, ElementStyle>
  elements: CanvasElement[]
  /** The page's motion settings (Stage 7): enter, duration, transition. */
  motion?: PageMotion
}

export const MAX_PAGES = 30

/** How many pages the design has. A design without parked pages has one. */
export const pageCount = (d: Pick<Design, "pages">) => (d.pages && d.pages.length > 1 ? d.pages.length : 1)

/** Which page is being edited, 0-based. */
export const pageIndexOf = (d: Pick<Design, "pages" | "pageIndex">) =>
  d.pages && d.pages.length > 1 ? Math.min(Math.max(d.pageIndex ?? 0, 0), d.pages.length - 1) : 0

/** The live page, as a parked page. */
function live(d: Design, id: string, name: string): PageState {
  return {
    id,
    name,
    templateId: d.templateId,
    content: structuredClone(d.content),
    hidden: [...d.hidden],
    overrides: d.overrides ? structuredClone(d.overrides) : undefined,
    elements: structuredClone(d.elements),
    motion: d.motion ? structuredClone(d.motion) : undefined,
  }
}

/** Writes a parked page into the live fields. */
function load(d: Design, p: PageState) {
  d.templateId = p.templateId
  d.content = structuredClone(p.content)
  d.hidden = [...p.hidden]
  d.overrides = p.overrides ? structuredClone(p.overrides) : {}
  d.elements = structuredClone(p.elements)
  d.motion = p.motion ? structuredClone(p.motion) : undefined
}

const defaultName = (i: number) => `Page ${i + 1}`

/** Turns a single page into a one-entry page list, so more can be added. */
function ensurePages(d: Design) {
  if (d.pages && d.pages.length > 0) return
  d.pages = [live(d, uid(), defaultName(0))]
  d.pageIndex = 0
}

/** Parks the live page back into the list, keeping its id and name. */
function syncLive(d: Design) {
  if (!d.pages) return
  const i = pageIndexOf(d)
  d.pages[i] = live(d, d.pages[i].id, d.pages[i].name)
}

/** The live fields as the design's page list: every page, the current one up to date. */
export function allPages(d: Design): PageState[] {
  if (!d.pages || d.pages.length < 2) return [live(d, d.pages?.[0]?.id ?? "page-1", d.pages?.[0]?.name ?? defaultName(0))]
  const i = pageIndexOf(d)
  return d.pages.map((p, k) => (k === i ? live(d, p.id, p.name) : p))
}

/** One page as a design of its own: what the canvas, the thumbnails and the exports render. */
export function pageDesign(d: Design, i: number): Design {
  const pages = allPages(d)
  const p = pages[Math.min(Math.max(i, 0), pages.length - 1)]
  const out: Design = { ...d, templateId: p.templateId, content: p.content, hidden: p.hidden, overrides: p.overrides, elements: p.elements, motion: p.motion }
  delete out.pages
  delete out.pageIndex
  delete out.linked
  return out
}

/** Adds a page after the current one and opens it. A blank page keeps the words, so the design stays one story; a duplicate keeps everything. */
export function addPage(d: Design, mode: "blank" | "duplicate"): boolean {
  if (pageCount(d) >= MAX_PAGES) return false
  // Pages and linked sizes each keep their own copy of the elements; the two cannot be kept in step.
  delete d.linked
  ensurePages(d)
  syncLive(d)
  const i = pageIndexOf(d)
  const cur = d.pages![i]
  const next: PageState =
    mode === "duplicate"
      ? { ...structuredClone(cur), id: uid(), name: `${cur.name} copy` }
      : { id: uid(), name: "Page", templateId: "blank", content: structuredClone(cur.content), hidden: [], overrides: {}, elements: [] }
  d.pages!.splice(i + 1, 0, next)
  renumber(d)
  d.pageIndex = i + 1
  load(d, d.pages![i + 1])
  return true
}

/** Gives pages named "Page" or "Page N" their number again after an add, delete or move. */
function renumber(d: Design) {
  d.pages?.forEach((p, i) => {
    if (/^Page( \d+)?$/.test(p.name)) p.name = defaultName(i)
  })
}

/** Opens another page. */
export function goToPage(d: Design, to: number): boolean {
  if (pageCount(d) < 2 || !d.pages) return false
  const target = Math.min(Math.max(to, 0), d.pages.length - 1)
  if (target === pageIndexOf(d)) return false
  syncLive(d)
  d.pageIndex = target
  load(d, d.pages[target])
  return true
}

/** Removes a page. With one left the design is single-page again. */
export function deletePage(d: Design, at: number): boolean {
  if (pageCount(d) < 2 || !d.pages) return false
  syncLive(d)
  const cur = pageIndexOf(d)
  d.pages.splice(at, 1)
  renumber(d)
  const open = at < cur ? cur - 1 : Math.min(cur, d.pages.length - 1)
  if (d.pages.length === 1) {
    load(d, d.pages[0])
    delete d.pages
    delete d.pageIndex
    return true
  }
  d.pageIndex = open
  load(d, d.pages[open])
  return true
}

/** Moves a page one place earlier or later. The page being edited stays open. */
export function movePage(d: Design, at: number, dir: -1 | 1): boolean {
  if (pageCount(d) < 2 || !d.pages) return false
  const to = at + dir
  if (to < 0 || to >= d.pages.length) return false
  syncLive(d)
  const cur = pageIndexOf(d)
  const [p] = d.pages.splice(at, 1)
  d.pages.splice(to, 0, p)
  renumber(d)
  d.pageIndex = cur === at ? to : cur === to ? at : cur
  return true
}

export function renamePage(d: Design, at: number, name: string) {
  const clean = name.trim()
  if (!clean || !d.pages?.[at]) return
  d.pages[at].name = clean
}

/** One page's motion settings, open or parked. */
export function pageMotionOf(d: Design, at: number): PageMotion | undefined {
  if (!d.pages || d.pages.length < 2) return d.motion
  return at === pageIndexOf(d) ? d.motion : d.pages[at]?.motion
}

/**
 * Patches one page's motion settings, open or parked, inside a store
 * recipe. A patch field set to undefined clears it back to the default.
 */
export function setPageMotion(d: Design, at: number, patch: Partial<PageMotion>) {
  if (!d.pages || d.pages.length < 2 || at === pageIndexOf(d)) {
    d.motion = { ...d.motion, ...patch }
    return
  }
  const page = d.pages[at]
  if (page) page.motion = { ...page.motion, ...patch }
}

/** Turns the design into a front and a back, for double-sided print. */
export function makeDoubleSided(d: Design): boolean {
  if (pageCount(d) > 1) return false
  if (!addPage(d, "blank")) return false
  d.pages![0].name = "Front"
  d.pages![1].name = "Back"
  // Back to the front, which is where the work is.
  goToPage(d, 0)
  return true
}
