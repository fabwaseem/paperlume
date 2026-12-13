import type { ComponentType } from "react"
import type { Content, Style } from "@/lib/design"
import type { CanvasElement } from "@/lib/elements"

/**
 * What a template is for. Each kind owns a set of output formats; a template
 * declares its kind and can be exported at any of that kind's sizes.
 */
export type Kind = "flyer" | "post" | "story" | "wide" | "card"

export const KINDS: Record<Kind, { label: string; short: string; blurb: string; formats: string[]; defaultFormat: string }> = {
  flyer: {
    label: "Flyers & posters",
    short: "Flyers",
    blurb: "Print and digital, portrait",
    formats: ["flyer-4x5", "a4", "a3", "a2", "letter", "a5", "a6", "dl", "menu", "half-letter", "legal", "tabloid", "ig-34", "pinterest"],
    defaultFormat: "flyer-4x5",
  },
  post: { label: "Social posts", short: "Posts", blurb: "Feed posts for any network", formats: ["ig-square", "ig-post", "ig-34", "logo"], defaultFormat: "ig-square" },
  story: { label: "Stories", short: "Stories", blurb: "Full-screen vertical", formats: ["ig-story", "tiktok", "phone"], defaultFormat: "ig-story" },
  wide: {
    label: "Banners & covers",
    short: "Banners",
    blurb: "Thumbnails, headers, slides",
    formats: ["youtube", "slide", "slide-4x3", "email-header", "og", "x-post", "x-header", "linkedin-banner"],
    defaultFormat: "youtube",
  },
  card: {
    label: "Cards & invites",
    short: "Cards",
    blurb: "Business cards, invites, certificates, sheets",
    formats: ["business-card", "business-card-portrait", "invitation-5x7", "a6", "label-address", "label-round", "certificate", "sticker-sheet", "name-badge", "price-tag", "event-ticket"],
    defaultFormat: "business-card",
  },
}

/** Content blocks a person can switch on and off. Templates list the ones they render. */
export const SECTION_LABELS = {
  badge: "Status badge",
  greeting: "Greeting bubble",
  photo: "Photo",
  stats: "Numbers",
  areas: "Services",
  statement: "Statement",
  steps: "How I work",
  cta: "Call to action",
  stack: "Tech stack",
  contact: "Contact details",
  socials: "Social handles",
  qr: "QR code",
  event: "Event details",
} as const

export type SectionKey = keyof typeof SECTION_LABELS

export type TemplateDef = {
  /** Unique and stable: saved designs refer to it. */
  id: string
  name: string
  kind: Kind
  description: string
  /** The template's own look; the person can change any of it. */
  style: Partial<Style>
  /** The format a fresh design starts at. Defaults to the kind's own. */
  format?: string
  /**
   * The sizes this layout is built for, when that is fewer than its kind's.
   * The Size panel lists these first; every other size stays available
   * under "Other sizes".
   */
  formats?: string[]
  sections: SectionKey[]
  /**
   * The template's layout as a React component. Optional since v2: a
   * template may instead be written as an element tree (see `tree`),
   * which the editor materialises into the design on creation and
   * template switches, so every part of it is movable and editable.
   */
  Component?: ComponentType
  /**
   * The template written as an element tree, in layout px at BASE_WIDTH
   * and the kind's default format. Elements may bind to content paths
   * (e.g. "headline.lead") so the template shows the person's own words.
   * Exactly one of Component and tree is set.
   */
  tree?: CanvasElement[]
  /** Industry pack the template belongs to, for the picker's categories. */
  category: string
  /** Words the picker's search matches, beyond the name and description. */
  tags: string[]
  /** ISO date the template was added; shown with a "new" badge for 30 days. */
  addedAt?: string
  /**
   * Months (1–12) this seasonal template belongs to, for the picker's
   * "This month" shelf. Empty or absent means it is not seasonal.
   */
  months?: number[]
  /**
   * The words a fresh design from this template starts with, over the
   * shared sample copy. Patch sub-objects wholesale: a patched field
   * replaces the whole sub-object. Switching templates never applies
   * this — the person's own words stay put.
   */
  sampleContent?: Partial<Content>
  /** Height ÷ width range the layout is built for. Defaults to its kind's. */
  aspect?: [number, number]
  /**
   * First-class bulk template (Stage 6): the sheet columns one row
   * fills, in order. The Bulk panel offers a sample sheet with these
   * headers and maps them straight to their fields.
   */
  bulk?: { fields: { path: string; label: string; sample: string }[] }
}

/** Industry packs and shelves in the picker, in the order they show. */
export const TEMPLATE_CATEGORIES: { id: string; label: string; blurb: string }[] = [
  { id: "my", label: "My templates", blurb: "Designs you saved as templates" },
  { id: "general", label: "General", blurb: "Everyday layouts" },
  { id: "bulk", label: "Bulk & print", blurb: "Certificates, badges, tags, tickets: one design, hundreds of rows" },
  { id: "restaurant", label: "Restaurant", blurb: "Menus, specials, cafés" },
  { id: "real-estate", label: "Real estate", blurb: "Listings and open houses" },
  { id: "fitness", label: "Fitness", blurb: "Gyms, classes, trainers" },
  { id: "events", label: "Events", blurb: "Parties, gigs, launches" },
  { id: "education", label: "Education", blurb: "Courses, schools, tutoring" },
  { id: "retail", label: "Retail", blurb: "Shops, sales, products" },
  { id: "saas", label: "SaaS", blurb: "Product launches and features" },
  { id: "creator", label: "Creator", blurb: "Channels, podcasts, streams" },
  { id: "wedding", label: "Wedding", blurb: "Invites and celebrations" },
  { id: "nonprofit", label: "Nonprofit", blurb: "Causes, drives, volunteers" },
  { id: "seasonal", label: "Seasonal", blurb: "Holidays and sales" },
]

/** The 30-day window a template counts as new. */
export const NEW_TEMPLATE_DAYS = 30

/** True while a template is within its new window. */
export const isNewTemplate = (t: TemplateDef, now = Date.now()) => {
  if (!t.addedAt) return false
  const age = now - Date.parse(t.addedAt)
  return age >= 0 && age < NEW_TEMPLATE_DAYS * 24 * 60 * 60 * 1000
}

/**
 * The shapes each kind of layout works in (height ÷ width). On a page outside
 * the range the layout keeps its closest good shape, centred on the page.
 */
export const KIND_ASPECT: Record<Kind, [number, number]> = {
  flyer: [0.55, 2.6],
  post: [0.7, 1.8],
  story: [0.95, 2.3],
  wide: [0.25, 0.8],
  card: [0.45, 1.8],
}

/** The sizes a template is built for: its own list, or its kind's. */
export const templateFormats = (t: Pick<TemplateDef, "kind" | "formats">) => t.formats ?? KINDS[t.kind].formats

/** Typed helper for template folders' index files. */
export const defineTemplate = (def: TemplateDef) => def
