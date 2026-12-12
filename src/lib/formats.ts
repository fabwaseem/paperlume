/**
 * Output sizes. Every design is laid out at BASE_WIDTH CSS pixels wide (the
 * height follows the format's aspect) and scaled on export, so one template
 * serves every size of its kind.
 */
export const BASE_WIDTH = 1200

export type FormatId =
  | "flyer-4x5"
  | "a4"
  | "a5"
  | "letter"
  | "tabloid"
  | "ig-post"
  | "ig-square"
  | "linkedin"
  | "ig-story"

export type Format = {
  id: FormatId
  label: string
  group: "Print" | "Social" | "Story"
  unit: "mm" | "in" | "px"
  w: number
  h: number
}

export const FORMATS: Format[] = [
  { id: "flyer-4x5", label: "Flyer 4:5", group: "Print", unit: "px", w: 1600, h: 2000 },
  { id: "a4", label: "A4", group: "Print", unit: "mm", w: 210, h: 297 },
  { id: "a5", label: "A5", group: "Print", unit: "mm", w: 148, h: 210 },
  { id: "letter", label: "US Letter", group: "Print", unit: "in", w: 8.5, h: 11 },
  { id: "tabloid", label: "Tabloid", group: "Print", unit: "in", w: 11, h: 17 },
  { id: "ig-post", label: "Instagram 4:5", group: "Social", unit: "px", w: 1080, h: 1350 },
  { id: "ig-square", label: "Square 1:1", group: "Social", unit: "px", w: 1080, h: 1080 },
  { id: "linkedin", label: "LinkedIn portrait", group: "Social", unit: "px", w: 1080, h: 1350 },
  { id: "ig-story", label: "Story 9:16", group: "Story", unit: "px", w: 1080, h: 1920 },
]

export const getFormat = (id: FormatId) => FORMATS.find((f) => f.id === id) ?? FORMATS[0]

export const formatHint = (f: Format) =>
  f.unit === "px" ? `${f.w} × ${f.h} px` : `${f.w} × ${f.h} ${f.unit}`

/** Layout height at BASE_WIDTH. */
export const baseHeight = (f: Format) => Math.round((BASE_WIDTH * f.h) / f.w)

/** Height over width: 1 is square, 1.78 a story. */
export const aspect = (f: Format) => f.h / f.w

const MM_PER_IN = 25.4

/** Physical size in millimetres, for PDF pages and print. Pixel sizes map 96 px to the inch. */
export function sizeMm(f: Format) {
  if (f.unit === "mm") return { w: f.w, h: f.h }
  if (f.unit === "in") return { w: f.w * MM_PER_IN, h: f.h * MM_PER_IN }
  return { w: (f.w / 96) * MM_PER_IN, h: (f.h / 96) * MM_PER_IN }
}

/** The format's natural pixel width: its own pixels, or its print width at a DPI. */
export function nativeWidth(f: Format, dpi = 300) {
  if (f.unit === "px") return f.w
  const inches = f.unit === "in" ? f.w : f.w / MM_PER_IN
  return Math.round(inches * dpi)
}
