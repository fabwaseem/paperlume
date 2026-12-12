import type { ComponentType } from "react"
import type { Style } from "@/lib/design"
import type { FormatId } from "@/lib/formats"

/**
 * What a template is for. Each kind owns a set of output formats; a template
 * declares its kind and can be exported at any of that kind's sizes.
 */
export type Kind = "flyer" | "post" | "story"

export const KINDS: Record<Kind, { label: string; formats: FormatId[]; defaultFormat: FormatId }> = {
  flyer: { label: "Flyers", formats: ["flyer-4x5", "a4", "a5", "letter", "tabloid", "ig-post"], defaultFormat: "flyer-4x5" },
  post: { label: "Social posts", formats: ["ig-square", "ig-post", "linkedin"], defaultFormat: "ig-square" },
  story: { label: "Stories", formats: ["ig-story"], defaultFormat: "ig-story" },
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
}

/** Typed helper for template folders' index files. */
export const defineTemplate = (def: TemplateDef) => def
