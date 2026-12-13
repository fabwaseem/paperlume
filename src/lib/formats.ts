/**
 * Output sizes. Every design is laid out at BASE_WIDTH CSS pixels wide (the
 * height follows the format's aspect) and scaled on export, so one template
 * serves every size of its kind.
 */
export const BASE_WIDTH = 1200

export type Unit = "px" | "mm" | "in"

export type Format = {
  id: string
  label: string
  group: "Print" | "Social" | "Story" | "Wide" | "Custom"
  unit: Unit
  w: number
  h: number
}

export const FORMATS: Format[] = [
  // Print
  { id: "flyer-4x5", label: "Digital flyer 4:5", group: "Print", unit: "px", w: 1600, h: 2000 },
  { id: "a2", label: "A2 poster", group: "Print", unit: "mm", w: 420, h: 594 },
  { id: "a3", label: "A3 poster", group: "Print", unit: "mm", w: 297, h: 420 },
  { id: "a4", label: "A4", group: "Print", unit: "mm", w: 210, h: 297 },
  { id: "a5", label: "A5", group: "Print", unit: "mm", w: 148, h: 210 },
  { id: "a6", label: "A6 postcard", group: "Print", unit: "mm", w: 105, h: 148 },
  { id: "dl", label: "DL rack card", group: "Print", unit: "mm", w: 99, h: 210 },
  { id: "menu", label: "Menu 5 × 11", group: "Print", unit: "in", w: 5, h: 11 },
  { id: "business-card", label: "Business card", group: "Print", unit: "mm", w: 90, h: 55 },
  { id: "business-card-portrait", label: "Business card (portrait)", group: "Print", unit: "mm", w: 55, h: 90 },
  { id: "invitation-5x7", label: "Invitation 5 × 7", group: "Print", unit: "in", w: 5, h: 7 },
  { id: "label-address", label: "Address label", group: "Print", unit: "mm", w: 63.5, h: 38.1 },
  { id: "label-round", label: "Round label 50 mm", group: "Print", unit: "mm", w: 50, h: 50 },
  { id: "certificate", label: "Certificate (A4 landscape)", group: "Print", unit: "mm", w: 297, h: 210 },
  { id: "sticker-sheet", label: "Sticker sheet A4", group: "Print", unit: "mm", w: 210, h: 297 },
  { id: "name-badge", label: "Name badge", group: "Print", unit: "mm", w: 90, h: 60 },
  { id: "price-tag", label: "Price tag", group: "Print", unit: "mm", w: 70, h: 100 },
  { id: "event-ticket", label: "Event ticket", group: "Print", unit: "mm", w: 210, h: 90 },
  { id: "letter", label: "US Letter", group: "Print", unit: "in", w: 8.5, h: 11 },
  { id: "half-letter", label: "Half Letter", group: "Print", unit: "in", w: 5.5, h: 8.5 },
  { id: "legal", label: "US Legal", group: "Print", unit: "in", w: 8.5, h: 14 },
  { id: "tabloid", label: "Tabloid poster", group: "Print", unit: "in", w: 11, h: 17 },
  // Social feed
  { id: "ig-square", label: "Square post", group: "Social", unit: "px", w: 1080, h: 1080 },
  { id: "ig-post", label: "Portrait post 4:5", group: "Social", unit: "px", w: 1080, h: 1350 },
  { id: "ig-34", label: "Portrait post 3:4", group: "Social", unit: "px", w: 1080, h: 1440 },
  { id: "pinterest", label: "Pinterest pin 2:3", group: "Social", unit: "px", w: 1000, h: 1500 },
  { id: "logo", label: "Logo mark", group: "Social", unit: "px", w: 1000, h: 1000 },
  { id: "panorama-2", label: "Carousel panorama, 2 slides", group: "Social", unit: "px", w: 2160, h: 1350 },
  { id: "panorama-3", label: "Carousel panorama, 3 slides", group: "Social", unit: "px", w: 3240, h: 1350 },
  // Stories
  { id: "ig-story", label: "Instagram story", group: "Story", unit: "px", w: 1080, h: 1920 },
  { id: "tiktok", label: "TikTok / Reels cover", group: "Story", unit: "px", w: 1080, h: 1920 },
  { id: "phone", label: "Phone wallpaper", group: "Story", unit: "px", w: 1170, h: 2532 },
  // Wide
  { id: "slide", label: "Slide 16:9", group: "Wide", unit: "px", w: 1920, h: 1080 },
  { id: "slide-4x3", label: "Presentation 4:3", group: "Wide", unit: "px", w: 1600, h: 1200 },
  { id: "email-header", label: "Email header", group: "Wide", unit: "px", w: 1200, h: 400 },
  { id: "youtube", label: "YouTube thumbnail", group: "Wide", unit: "px", w: 1280, h: 720 },
  { id: "og", label: "Link preview (OG)", group: "Wide", unit: "px", w: 1200, h: 630 },
  { id: "x-post", label: "X / LinkedIn post", group: "Wide", unit: "px", w: 1600, h: 900 },
  { id: "x-header", label: "X header", group: "Wide", unit: "px", w: 1500, h: 500 },
  { id: "linkedin-banner", label: "LinkedIn banner", group: "Wide", unit: "px", w: 1584, h: 396 },
]

export type CustomSize = { w: number; h: number; unit: Unit }

/** The format a design renders at: a preset, or its own custom size. */
export function formatOf(d: { format: string; custom?: CustomSize | null }): Format {
  if (d.format === "custom" && d.custom) return { id: "custom", label: "Custom size", group: "Custom", ...d.custom }
  return FORMATS.find((f) => f.id === d.format) ?? FORMATS[0]
}

export const getFormat = (id: string) => FORMATS.find((f) => f.id === id) ?? FORMATS[0]

const trim = (n: number) => String(Math.round(n * 100) / 100)

export const formatHint = (f: Format) => `${trim(f.w)} × ${trim(f.h)} ${f.unit}`

/** Layout height at BASE_WIDTH. */
export const baseHeight = (f: Format) => Math.round((BASE_WIDTH * f.h) / f.w)

/** The page in layout px: always BASE_WIDTH wide, height from the format. */
export const pageSizeOf = (d: { format: string; custom?: CustomSize | null }) => ({ w: BASE_WIDTH, h: baseHeight(formatOf(d)) })

/** Height over width: 1 is square, 1.78 a story, 0.25 a LinkedIn banner. */
export const aspect = (f: Format) => f.h / f.w

/** How many slides a panorama format is cut into, or 0 for any other format. */
export function panoramaSlides(f: Pick<Format, "id">): number {
  const m = /^panorama-(\d+)$/.exec(f.id)
  return m ? Number(m[1]) : 0
}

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
