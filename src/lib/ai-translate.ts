/**
 * Translate a design (Stage 5): every checkable word goes to the
 * provider in the language the person picks, and the result comes back
 * side by side with the original, so text that grew too long to fit
 * is spotted before it is applied. After applying, a live check reads
 * the rendered canvas and names the fields that actually overflow.
 * Nothing else is sent: only the words themselves, after the Run press.
 */

import type { AIProvider } from "./ai"
import type { Design } from "./design"
import { pathLabel } from "./editor"
import { collectDesignText, type DesignTextField } from "./spellcheck"

export const TRANSLATE_LANGUAGES: { code: string; label: string }[] = [
  { code: "ur", label: "Urdu" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "ar", label: "Arabic" },
  { code: "hi", label: "Hindi" },
  { code: "pa", label: "Punjabi" },
  { code: "sd", label: "Sindhi" },
  { code: "fa", label: "Persian" },
  { code: "bn", label: "Bengali" },
  { code: "zh", label: "Chinese" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "pt", label: "Portuguese" },
  { code: "it", label: "Italian" },
  { code: "nl", label: "Dutch" },
  { code: "tr", label: "Turkish" },
  { code: "ru", label: "Russian" },
]

export type TranslationRow = {
  field: DesignTextField
  original: string
  translated: string
}

/** How much longer the translation runs than the original, as a share. */
export function longerBy(row: TranslationRow): number {
  if (!row.original.length) return 0
  return (row.translated.length - row.original.length) / row.original.length
}

/** True when the translation grew enough to be worth checking on the canvas. */
export function mayOverflow(row: TranslationRow): boolean {
  return longerBy(row) > 0.25
}

/** Every text field translated, in field order. Empty fields are skipped. */
export async function translateDesignFields(design: Design, lang: string, provider: AIProvider): Promise<TranslationRow[]> {
  const rows: TranslationRow[] = []
  for (const field of collectDesignText(design)) {
    const translated = await provider.translate({ text: field.text, lang })
    rows.push({ field, original: field.text, translated })
  }
  return rows
}

/** A field whose rendered box is too small for its text, from the live canvas. */
export type OverflowField = { key: string; label: string }

/**
 * The fields that overflow on the rendered canvas: a text box whose
 * content is taller or wider than the box itself. Reads the live
 * canvas, so it only flags what is actually on the page.
 */
export function findOverflowingText(node: HTMLElement): OverflowField[] {
  const out: OverflowField[] = []
  for (const el of node.querySelectorAll<HTMLElement>("[data-k]")) {
    const k = el.dataset.k
    if (!k || k === "photo") continue
    if (!el.textContent?.trim()) continue
    if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) {
      out.push({ key: k, label: k.startsWith("el:") ? "Text on canvas" : pathLabel(k) })
    }
  }
  return out
}
