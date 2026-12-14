import { uid, type Design, type PALETTES } from "./design"

export type Palette = (typeof PALETTES)[number]

/**
 * A/B variants (Stage 6): the same design with a different headline,
 * palette or photo, compared side by side before either is used.
 * Making a variant never touches the original.
 */

export type VariantChanges = {
  /** New headline words; leave out to keep A's. */
  headlineLead?: string
  headlineAccent?: string
  /** A whole palette; leave out to keep A's colours. */
  palette?: Palette
  /** A new photo as a data URL; leave out to keep A's. */
  photoSrc?: string
}

/** Variant B of a design: a fresh copy carrying only the changes asked for. */
export function makeVariant(design: Design, changes: VariantChanges): Design {
  const variant = structuredClone(design)
  variant.id = uid()
  variant.updatedAt = Date.now()
  if (changes.headlineLead != null) variant.content.headline.lead = changes.headlineLead
  if (changes.headlineAccent != null) variant.content.headline.accent = changes.headlineAccent
  if (changes.palette) {
    variant.style = {
      ...variant.style,
      accent: changes.palette.accent,
      accent2: changes.palette.accent2,
      paper: changes.palette.paper,
      ink: changes.palette.ink,
    }
  }
  if (changes.photoSrc) {
    variant.content.photo = { ...variant.content.photo, src: changes.photoSrc, adjustedSrc: undefined, aiGenerated: false }
  }
  return variant
}

/** Whether B actually differs from A in any of the three ways. */
export function variantDiffers(design: Design, changes: VariantChanges): boolean {
  return (
    (changes.headlineLead != null && changes.headlineLead !== design.content.headline.lead) ||
    (changes.headlineAccent != null && changes.headlineAccent !== design.content.headline.accent) ||
    !!changes.palette ||
    !!changes.photoSrc
  )
}
