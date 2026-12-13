/**
 * Alt text and social captions (Stage 5): a description of the design
 * for the image, and a caption with hashtags for the post. The provider
 * only gets the design's own words, never the image or the file, and
 * the alt text is saved on the design, so the export embeds it like
 * any alt text the person wrote themselves. Applying it is one undo
 * step; the caption is copied, never written into the design.
 */

import type { AIProvider, SocialResult } from "./ai"
import type { Design } from "./design"
import { getTemplate } from "@/templates/registry"

/** The design in its own words, for the provider to describe. */
export function designContext(design: Design): string {
  const template = getTemplate(design.templateId)
  const parts = [
    `${template.name}, a ${template.kind}`,
    design.content.headline.lead,
    design.content.headline.accent,
    design.content.lede,
    design.content.cta.title,
  ]
  return parts
    .map((p) => p.trim())
    .filter(Boolean)
    .join(" ")
}

/** One plain sentence describing the design, for the export's alt text. */
export async function generateAltText(design: Design, provider: AIProvider): Promise<string> {
  return provider.altText({ context: designContext(design) })
}

/** A caption and hashtags for posting the design. */
export async function generateSocial(design: Design, provider: AIProvider): Promise<SocialResult> {
  return provider.social({ context: designContext(design) })
}
