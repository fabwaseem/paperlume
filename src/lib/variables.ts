import type { Content, Design } from "./design"
import type { CanvasElement } from "./elements"

/**
 * Variables in text (Stage 6): write {name} or {date} anywhere in a
 * design's words and a bulk row fills it from the column of that name,
 * whether or not the column is mapped to a field. Conditional sections
 * go further: {#if vip}VIP lounge{#else}General entry{/if} shows the
 * part the row earns. A variable with no column stays as written, so a
 * typo is visible in the preview instead of vanishing.
 */

/** A header or variable name squashed for matching: lowercase, letters and digits only. */
export const squashKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "")

const VARIABLE = /\{\s*([A-Za-z][\w -]*?)\s*\}/g
const CONDITIONAL = /\{#if\s+([A-Za-z][\w -]*?)\s*\}/

/** The variable names a piece of text uses, in order, without repeats. */
export function findVariables(text: string): string[] {
  const out: string[] = []
  for (const m of text.matchAll(VARIABLE)) {
    const name = m[1].trim()
    if (!out.some((n) => squashKey(n) === squashKey(name))) out.push(name)
  }
  // Conditional keys are variables too: the panel should list them.
  for (const m of text.matchAll(new RegExp(CONDITIONAL, "g"))) {
    const name = m[1].trim()
    if (!out.some((n) => squashKey(n) === squashKey(name))) out.push(name)
  }
  return out
}

/** Whether a cell counts as filled for a conditional: something there, and not a plain no. */
export function cellIsTruthy(value: string | undefined): boolean {
  if (value == null) return false
  const v = value.trim().toLowerCase()
  return v !== "" && v !== "false" && v !== "no" && v !== "0" && v !== "off"
}

/**
 * Resolves {#if key}…{#else}…{/if} sections, innermost content first
 * by recursion, so conditionals nest. An unmatched marker is left as
 * written rather than swallowing the rest of the text.
 */
function resolveConditionals(text: string, values: Record<string, string>): string {
  const open = CONDITIONAL.exec(text)
  if (!open) return text
  const start = open.index
  const bodyStart = start + open[0].length
  // Walk to the matching {/if}, counting nested opens, and note a
  // top-level {#else} on the way.
  const token = /\{#if\s+[A-Za-z][\w -]*?\s*\}|\{#else\}|\{\/if\}/g
  token.lastIndex = bodyStart
  let depth = 1
  let elseAt = -1
  let elseEnd = -1
  let m: RegExpExecArray | null
  while ((m = token.exec(text))) {
    if (m[0].startsWith("{#if")) depth++
    else if (m[0] === "{#else}") {
      if (depth === 1 && elseAt < 0) {
        elseAt = m.index
        elseEnd = m.index + m[0].length
      }
    } else {
      depth--
      if (depth === 0) {
        const truthy = cellIsTruthy(values[squashKey(open[1])])
        const chosen =
          elseAt >= 0
            ? truthy
              ? text.slice(bodyStart, elseAt)
              : text.slice(elseEnd, m.index)
            : truthy
              ? text.slice(bodyStart, m.index)
              : ""
        return text.slice(0, start) + resolveConditionals(chosen, values) + resolveConditionals(text.slice(m.index + m[0].length), values)
      }
    }
  }
  return text
}

/** Fills a text's conditionals and variables from a row's values. Unknown variables stay as written. */
export function substituteVariables(text: string, values: Record<string, string>): string {
  if (!text.includes("{")) return text
  return resolveConditionals(text, values).replace(VARIABLE, (whole, name: string) => {
    const value = values[squashKey(name)]
    return value == null ? whole : value
  })
}

/**
 * A row's values by squashed header, plus the built-ins {date},
 * {today} and {row}. A column of the same name wins over a built-in.
 */
export function rowValues(headers: string[], row: string[], index: number, now = new Date()): Record<string, string> {
  const date = now.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
  const values: Record<string, string> = { date, today: date, row: String(index + 1) }
  headers.forEach((header, i) => {
    values[squashKey(header)] = row[i] ?? ""
  })
  return values
}

/** Built-in variable names, for the panel to label them as such. */
export const BUILT_IN_VARIABLES = new Set(["date", "today", "row"])

/** Every string leaf of the content, visited in place. */
function walkContent(content: Content, fn: (get: () => string, set: (v: string) => void) => void) {
  const walk = (obj: Record<string, unknown>) => {
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === "string") {
        if (key === "src" || key === "logo" || key === "adjustedSrc") continue
        fn(
          () => obj[key] as string,
          (v) => {
            obj[key] = v
          },
        )
      } else if (Array.isArray(value)) {
        value.forEach((item, i) => {
          if (typeof item === "string") {
            fn(
              () => value[i] as string,
              (v) => {
                value[i] = v
              },
            )
          } else if (item && typeof item === "object") walk(item as Record<string, unknown>)
        })
      } else if (value && typeof value === "object") walk(value as Record<string, unknown>)
    }
  }
  walk(content as unknown as Record<string, unknown>)
}

function walkElements(elements: CanvasElement[], fn: (el: CanvasElement) => void) {
  for (const el of elements) {
    fn(el)
    if (el.children) walkElements(el.children, fn)
  }
}

/** The variables a design's words use, in first-seen order. */
export function designVariables(design: Design): string[] {
  const out: string[] = []
  const add = (text: string) => {
    for (const name of findVariables(text)) {
      if (!out.some((n) => squashKey(n) === squashKey(name))) out.push(name)
    }
  }
  walkContent(design.content, (get) => add(get()))
  walkElements(design.elements, (el) => {
    if (el.text) add(el.text)
  })
  return out
}

/** Fills every variable in a design's words, in place (on a clone the caller owns). */
export function substituteDesign(design: Design, values: Record<string, string>) {
  walkContent(design.content, (get, set) => {
    const text = get()
    if (text.includes("{")) set(substituteVariables(text, values))
  })
  walkElements(design.elements, (el) => {
    if (el.text?.includes("{")) el.text = substituteVariables(el.text, values)
  })
}
