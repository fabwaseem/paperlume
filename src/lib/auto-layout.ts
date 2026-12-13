/**
 * Auto-layout suggestions (Stage 5, browser-free): a fresh pair of eyes
 * on the free-form layer. Nothing here calls a server and nothing costs
 * anything. Each suggestion names the problem in plain words and moves
 * the elements itself when applied, through the studio store, so every
 * fix is one undo step.
 *
 * Only top-level, visible, unlocked elements are considered: template
 * slots are flow-laid-out, children sit inside their parent, and a
 * locked element is not to be moved.
 */

import { alignElements, distributeElements, rotatedBounds, type CanvasElement } from "./elements"
import type { Design } from "./design"

export type LayoutSuggestion = {
  id: string
  kind: "align" | "gaps" | "overlap" | "off-page" | "balance"
  title: string
  detail: string
  /** The elements the fix moves. */
  elementIds: string[]
  /** The fix, as a new element tree. Null when it no longer applies. */
  apply: (elements: CanvasElement[]) => CanvasElement[] | null
}

/** Edges within this far count as "meant to line up". */
const ALIGN_TOLERANCE = 6
/** Gaps further apart than this count as uneven. */
const GAP_TOLERANCE = 8
/** Margins further apart than this count as lopsided. */
const BALANCE_TOLERANCE = 100
/** The gap a fix leaves between elements it separates. */
const SEPARATION = 16

type Box = { x: number; y: number; w: number; h: number }

/** The movable elements: top level, visible, unlocked. */
function movable(elements: CanvasElement[]): CanvasElement[] {
  return elements.filter((el) => !el.hidden && !el.locked)
}

function boxesOf(elements: CanvasElement[]): Map<string, Box> {
  return new Map(elements.map((el) => [el.id, rotatedBounds(el)]))
}

function alignSuggestions(elements: CanvasElement[], boxes: Map<string, Box>): LayoutSuggestion[] {
  const out: LayoutSuggestion[] = []
  const edges = [
    { edge: "left" as const, value: (b: Box) => b.x, label: "left edges" },
    { edge: "centerX" as const, value: (b: Box) => b.x + b.w / 2, label: "centres" },
    { edge: "right" as const, value: (b: Box) => b.x + b.w, label: "right edges" },
    { edge: "top" as const, value: (b: Box) => b.y, label: "top edges" },
    { edge: "middleY" as const, value: (b: Box) => b.y + b.h / 2, label: "middle lines" },
    { edge: "bottom" as const, value: (b: Box) => b.y + b.h, label: "bottom edges" },
  ]
  for (const { edge, value, label } of edges) {
    const sorted = [...elements].sort((a, b) => value(boxes.get(a.id)!) - value(boxes.get(b.id)!))
    for (let i = 0; i < sorted.length; i++) {
      const group = [sorted[i]]
      for (let j = i + 1; j < sorted.length; j++) {
        if (Math.abs(value(boxes.get(sorted[j].id)!) - value(boxes.get(sorted[i].id)!)) <= ALIGN_TOLERANCE) group.push(sorted[j])
        else break
      }
      if (group.length < 2) continue
      const values = group.map((el) => value(boxes.get(el.id)!))
      if (Math.max(...values) - Math.min(...values) < 1) continue
      const ids = group.map((el) => el.id)
      const names = group.map((el) => el.name).join(", ")
      out.push({
        id: `align-${edge}-${ids.join("-")}`,
        kind: "align",
        title: `Line up the ${label} of ${names}`,
        detail: `They sit within ${ALIGN_TOLERANCE}px of each other but not on the same line.`,
        elementIds: ids,
        apply: (els) => alignElements(els, ids, edge),
      })
      i += group.length - 1
    }
  }
  return out
}

function gapSuggestions(elements: CanvasElement[], boxes: Map<string, Box>): LayoutSuggestion[] {
  const out: LayoutSuggestion[] = []
  const rows = (axis: "x" | "y", cross: (b: Box) => number, along: (b: Box) => number, size: (b: Box) => number) => {
    const sorted = [...elements].sort((a, b) => along(boxes.get(a.id)!) - along(boxes.get(b.id)!))
    let run = [sorted[0]]
    const flush = () => {
      if (run.length >= 3) {
        const gaps: number[] = []
        for (let i = 1; i < run.length; i++) {
          const prev = boxes.get(run[i - 1].id)!
          const cur = boxes.get(run[i].id)!
          gaps.push(along(cur) - (along(prev) + size(prev)))
        }
        if (Math.max(...gaps) - Math.min(...gaps) > GAP_TOLERANCE) {
          const ids = run.map((el) => el.id)
          out.push({
            id: `gaps-${axis}-${ids.join("-")}`,
            kind: "gaps",
            title: `Space ${run.map((el) => el.name).join(", ")} evenly`,
            detail: `The gaps between them run from ${Math.round(Math.min(...gaps))}px to ${Math.round(Math.max(...gaps))}px.`,
            elementIds: ids,
            apply: (els) => distributeElements(els, ids, axis),
          })
        }
      }
      run = []
    }
    for (let i = 1; i < sorted.length; i++) {
      const prev = boxes.get(sorted[i - 1].id)!
      const cur = boxes.get(sorted[i].id)!
      const sameLine = Math.abs(cross(cur) + size(cur) / 2 - (cross(prev) + size(prev) / 2)) <= 24
      const after = along(cur) >= along(prev) + size(prev) - 1
      if (sameLine && after) run.push(sorted[i])
      else {
        flush()
        run = [sorted[i]]
      }
    }
    flush()
  }
  rows("x", (b) => b.y, (b) => b.x, (b) => b.w)
  rows("y", (b) => b.x, (b) => b.y, (b) => b.h)
  return out
}

function overlapSuggestions(elements: CanvasElement[], boxes: Map<string, Box>): LayoutSuggestion[] {
  const out: LayoutSuggestion[] = []
  for (let i = 0; i < elements.length; i++) {
    for (let j = i + 1; j < elements.length; j++) {
      const a = boxes.get(elements[i].id)!
      const b = boxes.get(elements[j].id)!
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
      if (ox <= 0 || oy <= 0) continue
      const smaller = Math.min(a.w * a.h, b.w * b.h)
      // One inside the other is a frame or a deliberate layer, not a clash.
      const contains =
        (a.x <= b.x && a.y <= b.y && a.x + a.w >= b.x + b.w && a.y + a.h >= b.y + b.h) ||
        (b.x <= a.x && b.y <= a.y && b.x + b.w >= a.x + a.w && b.y + b.h >= a.y + a.h)
      if (contains || (ox * oy) / smaller < 0.25) continue
      const top = elements[j]
      out.push({
        id: `overlap-${elements[i].id}-${top.id}`,
        kind: "overlap",
        title: `${top.name} covers ${elements[i].name}`,
        detail: "They overlap by more than a quarter of the smaller one. The fix moves it below.",
        elementIds: [top.id],
        apply: (els) =>
          els.map((el) =>
            el.id === top.id
              ? { ...el, y: Math.round(a.y + a.h + SEPARATION + (el.y - rotatedBounds(el).y)) }
              : el,
          ),
      })
    }
  }
  return out
}

function offPageSuggestions(elements: CanvasElement[], boxes: Map<string, Box>, page: { w: number; h: number }): LayoutSuggestion[] {
  const out: LayoutSuggestion[] = []
  for (const el of elements) {
    const b = boxes.get(el.id)!
    const offLeft = Math.max(0, -b.x)
    const offRight = Math.max(0, b.x + b.w - page.w)
    const offTop = Math.max(0, -b.y)
    const offBottom = Math.max(0, b.y + b.h - page.h)
    if (offLeft === 0 && offRight === 0 && offTop === 0 && offBottom === 0) continue
    out.push({
      id: `off-page-${el.id}`,
      kind: "off-page",
      title: `Bring ${el.name} fully onto the page`,
      detail: "Part of it hangs past the edge, where it would be cut off.",
      elementIds: [el.id],
      apply: (els) =>
        els.map((e) => {
          if (e.id !== el.id) return e
          const box = rotatedBounds(e)
          return {
            ...e,
            x: Math.round(e.x + Math.max(0, -box.x) - Math.max(0, box.x + box.w - page.w)),
            y: Math.round(e.y + Math.max(0, -box.y) - Math.max(0, box.y + box.h - page.h)),
          }
        }),
    })
  }
  return out
}

function balanceSuggestion(elements: CanvasElement[], boxes: Map<string, Box>, page: { w: number; h: number }): LayoutSuggestion | null {
  if (elements.length < 2) return null
  const xs = elements.map((el) => boxes.get(el.id)!.x)
  const xe = elements.map((el) => boxes.get(el.id)!.x + boxes.get(el.id)!.w)
  const ys = elements.map((el) => boxes.get(el.id)!.y)
  const ye = elements.map((el) => boxes.get(el.id)!.y + boxes.get(el.id)!.h)
  const left = Math.min(...xs)
  const right = Math.max(...xe)
  const top = Math.min(...ys)
  const bottom = Math.max(...ye)
  const dx = Math.round(((page.w - right) - left) / 2)
  const dy = Math.round(((page.h - bottom) - top) / 2)
  if (Math.abs(dx) <= BALANCE_TOLERANCE && Math.abs(dy) <= BALANCE_TOLERANCE) return null
  const ids = elements.map((el) => el.id)
  const parts: string[] = []
  if (Math.abs(dx) > BALANCE_TOLERANCE) parts.push(dx > 0 ? "right" : "left")
  if (Math.abs(dy) > BALANCE_TOLERANCE) parts.push(dy > 0 ? "down" : "up")
  return {
    id: "balance",
    kind: "balance",
    title: "Centre the whole layout on the page",
    detail: `It sits ${parts.join(" and ")} of centre by more than ${BALANCE_TOLERANCE}px.`,
    elementIds: ids,
    apply: (els) =>
      els.map((el) => {
        if (!ids.includes(el.id)) return el
        return { ...el, x: el.x + (Math.abs(dx) > BALANCE_TOLERANCE ? dx : 0), y: el.y + (Math.abs(dy) > BALANCE_TOLERANCE ? dy : 0) }
      }),
  }
}

/**
 * The layout issues in a design, worst first: off the page, overlapping,
 * unaligned, unevenly spaced, lopsided. At most six, so the list stays
 * something a person will actually read.
 */
export function findLayoutSuggestions(design: Design, page: { w: number; h: number }): LayoutSuggestion[] {
  const elements = movable(design.elements)
  if (elements.length < 2) return []
  const boxes = boxesOf(elements)
  const found = [
    ...offPageSuggestions(elements, boxes, page),
    ...overlapSuggestions(elements, boxes),
    ...alignSuggestions(elements, boxes),
    ...gapSuggestions(elements, boxes),
  ]
  const balance = balanceSuggestion(elements, boxes, page)
  if (balance) found.push(balance)
  const seen = new Set<string>()
  return found.filter((s) => (seen.has(s.id) ? false : (seen.add(s.id), true))).slice(0, 6)
}
