import type { ComponentType } from "react"
import type { Style } from "@/lib/design"

/**
 * What a template is for. Each kind owns a set of output formats; a template
 * declares its kind and can be exported at any of that kind's sizes.
 */
export type Kind = "flyer" | "post" | "story" | "wide"

export const KINDS: Record<Kind, { label: string; short: string; blurb: string; formats: string[]; defaultFormat: string }> = {
  flyer: {
    label: "Flyers & posters",
    short: "Flyers",
    blurb: "Print and digital, portrait",
    formats: ["flyer-4x5", "a4", "letter", "a5", "a3", "a6", "dl", "half-letter", "legal", "tabloid", "ig-34", "pinterest"],
    defaultFormat: "flyer-4x5",
  },
  post: { label: "Social posts", short: "Posts", blurb: "Feed posts for any network", formats: ["ig-square", "ig-post", "ig-34"], defaultFormat: "ig-square" },
  story: { label: "Stories", short: "Stories", blurb: "Full-screen vertical", formats: ["ig-story", "tiktok", "phone"], defaultFormat: "ig-story" },
  wide: {
    label: "Banners & covers",
    short: "Banners",
    blurb: "Thumbnails, headers, slides",
    formats: ["youtube", "slide", "og", "x-post", "x-header", "linkedin-banner"],
    defaultFormat: "youtube",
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
  sections: SectionKey[]
  Component: ComponentType
  /** Height ÷ width range the layout is built for. Defaults to its kind's. */
  aspect?: [number, number]
}

/**
 * The shapes each kind of layout works in (height ÷ width). On a page outside
 * the range the layout keeps its closest good shape, centred on the page.
 */
export const KIND_ASPECT: Record<Kind, [number, number]> = {
  flyer: [0.55, 2.2],
  post: [0.7, 1.8],
  story: [0.95, 2.3],
  wide: [0.25, 0.8],
}

/** Typed helper for template folders' index files. */
export const defineTemplate = (def: TemplateDef) => def
