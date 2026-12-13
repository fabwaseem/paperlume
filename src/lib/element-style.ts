import type { ElementStyle } from "./design"
import { useStudio } from "./store"
import { TEXT_STYLE_KEYS } from "./text-styles"

/** Neutral values: setting one of these removes the property instead. */
const NEUTRAL: Partial<Record<keyof ElementStyle, unknown>> = { size: 1, opacity: 1, rotate: 0, tracking: 0 }

/** Writes part of an element's style; empty and neutral values are removed. */
export function setElementStyle(k: string, patch: Partial<ElementStyle> | null, coalesce?: string) {
  useStudio.getState().update((d) => {
    d.overrides ??= {}
    if (!patch) {
      delete d.overrides[k]
      return
    }
    const next: Record<string, unknown> = { ...d.overrides[k], ...patch }
    // Editing a property a linked text style governs unlinks the text, so a hand tweak is never overwritten later. Linking sets textStyle in the same patch, so it is not unlinked.
    if (patch.textStyle === undefined && TEXT_STYLE_KEYS.some((key) => key in patch)) delete next.textStyle
    for (const [key, v] of Object.entries(next)) {
      if (v === undefined || v === "" || v === false || NEUTRAL[key as keyof ElementStyle] === v) delete next[key]
    }
    if (Object.keys(next).length) d.overrides[k] = next as ElementStyle
    else delete d.overrides[k]
  }, coalesce ?? `el:${k}:${Object.keys(patch ?? {}).join()}`)
}
