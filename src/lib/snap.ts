/**
 * Snapping for the free-form layer: while an element moves or resizes,
 * its edges line up with the page and with other elements, and the
 * matching lines are drawn as smart guides. Everything here is pure and
 * in layout pixels, so the tests cover it directly; the drag code turns
 * screen pixels into layout pixels before calling in.
 */

export type Box = { x: number; y: number; w: number; h: number }

/** One smart guide: a vertical line at layout x, or a horizontal line at layout y. */
export type Guide = { axis: "x" | "y"; at: number }

/** The x positions an edge can snap to: the page edges and centre, and every other box's edges and centre. */
function candidatesX(others: Box[], pageW: number): number[] {
  const out = [0, pageW / 2, pageW]
  for (const o of others) out.push(o.x, o.x + o.w / 2, o.x + o.w)
  return out
}

function candidatesY(others: Box[], pageH: number): number[] {
  const out = [0, pageH / 2, pageH]
  for (const o of others) out.push(o.y, o.y + o.h / 2, o.y + o.h)
  return out
}

/** The nearest candidate within threshold of `value`, or null. */
function nearest(value: number, candidates: number[], threshold: number): number | null {
  let best: number | null = null
  let bestDelta = Infinity
  for (const c of candidates) {
    const d = Math.abs(c - value)
    if (d <= threshold && d < bestDelta) {
      best = c
      bestDelta = d
    }
  }
  return best
}

/**
 * Snaps a moved box. Each of the box's three vertical edges (left,
 * centre, right) is tried against the candidates, and the closest
 * alignment within threshold wins; same for the horizontal edges.
 * The guides say which lines the box actually landed on.
 */
export function snapMove(box: Box, others: Box[], pageW: number, pageH: number, threshold: number): { x: number; y: number; guides: Guide[] } {
  const cx = candidatesX(others, pageW)
  const cy = candidatesY(others, pageH)
  const guides: Guide[] = []
  let x = box.x
  let y = box.y

  const edgesX = [box.x, box.x + box.w / 2, box.x + box.w]
  let bestX: { delta: number; at: number } | null = null
  for (const at of edgesX) {
    const hit = nearest(at, cx, threshold)
    if (hit == null) continue
    const delta = hit - at
    if (bestX == null || Math.abs(delta) < Math.abs(bestX.delta)) bestX = { delta, at: hit }
  }
  if (bestX) {
    x = box.x + bestX.delta
    guides.push({ axis: "x", at: bestX.at })
  }

  const edgesY = [box.y, box.y + box.h / 2, box.y + box.h]
  let bestY: { delta: number; at: number } | null = null
  for (const at of edgesY) {
    const hit = nearest(at, cy, threshold)
    if (hit == null) continue
    const delta = hit - at
    if (bestY == null || Math.abs(delta) < Math.abs(bestY.delta)) bestY = { delta, at: hit }
  }
  if (bestY) {
    y = box.y + bestY.delta
    guides.push({ axis: "y", at: bestY.at })
  }

  return { x, y, guides }
}

/**
 * Snaps one edge of a resized box: the edge's new position, or its
 * position unchanged when nothing is close. Returns the guide too, so
 * the drag can draw the line the edge landed on.
 */
export function snapEdge(value: number, axis: "x" | "y", others: Box[], pageW: number, pageH: number, threshold: number): { value: number; guide: Guide | null } {
  const hit = nearest(value, axis === "x" ? candidatesX(others, pageW) : candidatesY(others, pageH), threshold)
  return hit == null ? { value, guide: null } : { value: hit, guide: { axis, at: hit } }
}

/**
 * Snaps a rotation. Near a right angle it lands exactly on it; holding
 * Shift rounds to the nearest 15 degrees. Degrees, clockwise.
 */
export function snapAngle(deg: number, shift: boolean): number {
  const norm = ((deg % 360) + 360) % 360
  if (shift) return Math.round(norm / 15) * 15
  for (const t of [0, 90, 180, 270]) {
    const d = Math.min(Math.abs(norm - t), 360 - Math.abs(norm - t))
    if (d <= 4) return t
  }
  return norm
}
