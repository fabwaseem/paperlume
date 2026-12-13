/**
 * Where an AI rewrite lands: a content field ("headline.lead") or a
 * free text element ("el:<id>"). Reading and writing go through the
 * same place the editor does, so a rewrite of bound text edits the
 * content field it points at, never a copy of it. The panel applies
 * the result through the studio store, so every rewrite is one undo
 * step.
 */

import type { Design } from "./design"
import { getPath, setPath } from "./editor"
import { findElement, resolveText, updateElement } from "./elements"

export type AITarget = { kind: "content"; path: string } | { kind: "element"; id: string }

/** The text a target holds right now, or null when it holds none. */
export function targetText(design: Design, target: AITarget): string | null {
  if (target.kind === "content") {
    const v = getPath(design.content, target.path)
    return typeof v === "string" && v.trim() ? v : null
  }
  const el = findElement(design.elements, target.id)
  if (!el || el.type !== "text") return null
  const text = resolveText(el, design)
  return text.trim() ? text : null
}

/** Writes new text into a target, in place (inside a store recipe). */
export function applyTextToTarget(design: Design, target: AITarget, next: string): boolean {
  if (target.kind === "content") {
    setPath(design.content, target.path, next)
    return true
  }
  const el = findElement(design.elements, target.id)
  if (!el || el.type !== "text") return false
  if (el.binding) {
    setPath(design.content, el.binding, next)
    return true
  }
  design.elements = updateElement(design.elements, target.id, (e) => ({ ...e, text: next }))
  return true
}

/** The writable text fields of a design, with their plain labels. */
export const REWRITABLE_FIELDS = [
  "headline.lead",
  "headline.accent",
  "lede",
  "badge",
  "greeting.title",
  "greeting.subtitle",
  "areasTitle",
  "statement.lead",
  "statement.accent",
  "stepsTitle",
  "cta.title",
  "cta.body",
  "cta.button",
  "promise",
  "moreLine",
  "event.title",
  "event.place",
] as const
