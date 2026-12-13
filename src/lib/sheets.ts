/**
 * N-up sheets: many copies of one design on an A4 or Letter page, with cut
 * marks. All sizes are in millimetres. The page is tried upright and on its
 * side, and the layout that fits more copies wins.
 */

export type SheetPaper = "a4" | "letter"

export const SHEET_PAPERS: Record<SheetPaper, { label: string; w: number; h: number }> = {
  a4: { label: "A4", w: 210, h: 297 },
  letter: { label: "US Letter", w: 215.9, h: 279.4 },
}

export type Imposition = {
  /** True when the page is turned on its side. */
  landscape: boolean
  pageW: number
  pageH: number
  cols: number
  rows: number
  count: number
  /** Where the first copy's top-left corner sits, so the grid is centred. */
  x0: number
  y0: number
  gap: number
}

const fit = (avail: number, item: number, gap: number) => (avail < item ? 0 : Math.floor((avail + gap) / (item + gap)))

/** Lays out as many copies of an item as fit on the paper, centred, with a gap between them. */
export function impose(paper: SheetPaper, item: { w: number; h: number }, margin: number, gap: number): Imposition {
  const base = SHEET_PAPERS[paper]
  const options = [false, true].map((landscape) => {
    const pageW = landscape ? base.h : base.w
    const pageH = landscape ? base.w : base.h
    const cols = fit(pageW - margin * 2, item.w, gap)
    const rows = fit(pageH - margin * 2, item.h, gap)
    const usedW = cols * item.w + Math.max(0, cols - 1) * gap
    const usedH = rows * item.h + Math.max(0, rows - 1) * gap
    return { landscape, pageW, pageH, cols, rows, count: cols * rows, x0: (pageW - usedW) / 2, y0: (pageH - usedH) / 2, gap }
  })
  // Upright wins a tie: it is what a printer expects.
  return options[1].count > options[0].count ? options[1] : options[0]
}

/** The top-left corner of each copy, row by row. */
export function cells(imp: Imposition, item: { w: number; h: number }): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = []
  for (let r = 0; r < imp.rows; r++) {
    for (let c = 0; c < imp.cols; c++) out.push({ x: imp.x0 + c * (item.w + imp.gap), y: imp.y0 + r * (item.h + imp.gap) })
  }
  return out
}

/** Cut marks at the four corners of a copy: short ticks that stay outside the trim, inside the gap. */
export function cutMarks(cell: { x: number; y: number }, item: { w: number; h: number }, gap: number): [number, number, number, number][] {
  const len = Math.max(0.5, Math.min(3, gap / 2 - 0.3))
  const off = 0.4
  const xs = [cell.x, cell.x + item.w]
  const ys = [cell.y, cell.y + item.h]
  const marks: [number, number, number, number][] = []
  for (const [xi, x] of xs.entries()) {
    for (const [yi, y] of ys.entries()) {
      const dx = xi === 0 ? -1 : 1
      const dy = yi === 0 ? -1 : 1
      marks.push([x, y + dy * off, x, y + dy * (off + len)])
      marks.push([x + dx * off, y, x + dx * (off + len), y])
    }
  }
  return marks
}
