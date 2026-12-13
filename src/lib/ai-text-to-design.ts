/**
 * Text to design (Stage 5): describe a flyer and get a filled template
 * with content, palette and fonts. The provider only writes the brief;
 * the template is picked here, from the words in the description, and
 * the palette and fonts are checked before they touch the design, so
 * a strange answer can never break the page.
 */

import type { AIProvider, TextToDesignResult } from "./ai"
import type { Design } from "./design"
import { FONTS, getDynamicFonts } from "./fonts"
import { parseColor } from "./preflight"
import { TEMPLATES, templatesOf } from "@/templates/registry"
import { KINDS, TEMPLATE_CATEGORIES, type Kind, type TemplateDef } from "@/templates/types"

const VALID_KINDS = Object.keys(KINDS) as Kind[]

function validKind(kind: string): Kind {
  return (VALID_KINDS as string[]).includes(kind) ? (kind as Kind) : "flyer"
}

function validHex(color: string | undefined, fallback: string): string {
  if (!color) return fallback
  const parsed = parseColor(color)
  return parsed ? color.toLowerCase() : fallback
}

function validFont(id: string | undefined, fallback: string): string {
  if (!id) return fallback
  const known = FONTS.some((f) => f.id === id) || getDynamicFonts().some((f) => f.id === id)
  return known ? id : fallback
}

/** The template that fits a description best, inside the brief's kind. */
export function matchTemplate(brief: TextToDesignResult, description: string): TemplateDef {
  const kind = validKind(brief.kind)
  const pool = templatesOf(kind)
  if (pool.length === 0) return TEMPLATES[0]
  const words = description
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((w) => w.length > 3)
  if (words.length === 0) return pool[0]
  let best = pool[0]
  let bestScore = -1
  for (const t of pool) {
    const cat = TEMPLATE_CATEGORIES.find((c) => c.id === t.category)
    const hay = `${t.name} ${t.description} ${t.tags.join(" ")} ${cat?.label ?? ""} ${KINDS[t.kind].label}`.toLowerCase()
    const score = words.reduce((n, w) => n + (hay.includes(w) ? 1 : 0), 0)
    if (score > bestScore) {
      best = t
      bestScore = score
    }
  }
  return best
}

/** A brief cleaned up: kind, colours and fonts the app actually knows. */
export function sanitizeBrief(brief: TextToDesignResult): TextToDesignResult {
  const fallback = { accent: "#65a30d", accent2: "#bef264", paper: "#f3f3f1", ink: "#0d0f12" }
  return {
    kind: validKind(brief.kind),
    headline: (brief.headline ?? "").trim() || "Your headline here.",
    lede: (brief.lede ?? "").trim(),
    cta: (brief.cta ?? "").trim() || "Get started",
    palette: {
      accent: validHex(brief.palette?.accent, fallback.accent),
      accent2: validHex(brief.palette?.accent2, fallback.accent2),
      paper: validHex(brief.palette?.paper, fallback.paper),
      ink: validHex(brief.palette?.ink, fallback.ink),
    },
    headingFont: validFont(brief.headingFont, "urbanist"),
    bodyFont: validFont(brief.bodyFont, "urbanist"),
  }
}

/** The brief, the template it fits, and the brief cleaned up. */
export async function describeToDesign(
  description: string,
  provider: AIProvider,
): Promise<{ brief: TextToDesignResult; template: TemplateDef }> {
  const brief = sanitizeBrief(await provider.textToDesign(description))
  return { brief, template: matchTemplate(brief, description) }
}

/** Fills a design with a brief, in place (inside a store recipe). */
export function applyBrief(design: Design, brief: TextToDesignResult): void {
  const clean = sanitizeBrief(brief)
  design.content.headline.lead = clean.headline
  design.content.lede = clean.lede
  design.content.cta.title = clean.cta
  Object.assign(design.style, {
    accent: clean.palette.accent,
    accent2: clean.palette.accent2,
    paper: clean.palette.paper,
    ink: clean.palette.ink,
    headingFont: clean.headingFont,
    bodyFont: clean.bodyFont,
  })
}
