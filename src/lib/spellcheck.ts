/**
 * Spell check (Stage 5, browser-free): a dictionary check over the
 * design's own words. Nothing calls a server and nothing costs
 * anything. A word is flagged when it is not in the bundled list, the
 * person's own dictionary, or an obvious non-word (a number, a URL, an
 * acronym, a name). Each flag offers the closest words from the list,
 * and applying one is a normal edit, so it is one undo step.
 */

import type { Content, Design } from "./design"
import { resolveText, type CanvasElement } from "./elements"
import { WORDS } from "./words"

const WORD_SET = new Set(WORDS)

/** The word's frequency rank: earlier in the list is more common. */
const rankOf = (w: string) => {
  const i = WORDS.indexOf(w)
  return i < 0 ? WORDS.length : i
}

const LS_CUSTOM = "spell-words"

/** Words the person added themselves, this browser only. */
export function getCustomWords(): string[] {
  if (typeof localStorage === "undefined") return []
  try {
    const raw = localStorage.getItem(LS_CUSTOM)
    const parsed = raw ? (JSON.parse(raw) as unknown) : []
    return Array.isArray(parsed) ? parsed.filter((w): w is string => typeof w === "string") : []
  } catch {
    return []
  }
}

export function addCustomWord(word: string): void {
  if (typeof localStorage === "undefined") return
  const clean = word.trim().toLowerCase()
  if (!clean || WORD_SET.has(clean)) return
  const next = [...new Set([...getCustomWords(), clean])]
  localStorage.setItem(LS_CUSTOM, JSON.stringify(next))
}

/** A word the checker should never flag: numbers, URLs, emails, acronyms, names. */
function isSkippable(token: string, atSentenceStart: boolean): boolean {
  if (/\d/.test(token)) return true
  if (token.includes("@") || token.includes("://")) return true
  if (token.length <= 1) return true
  if (/^[A-Z]+s?$/.test(token)) return true // NASA, APIs, URLs
  if (/[A-Z]/.test(token.slice(1))) return true // NestJS, PostgreSQL, GitHub
  if (/[A-Z]/.test(token[0]) && !atSentenceStart && token.slice(1) === token.slice(1).toLowerCase()) return true // Waseem
  return false
}

/** Strips a contraction's ending: "don't" checks as "do". */
function stem(token: string): string {
  return token.replace(/'(s|t|re|ve|ll|d|m)$/i, "")
}

/**
 * Strips a common ending: "guides" checks as "guide", "running" as
 * "run". The top-10k list holds base forms more often than inflected
 * ones, so without this, ordinary plurals and verb forms get flagged.
 */
function stripSuffix(word: string): string[] {
  const stems: string[] = []
  if (word.endsWith("ies") && word.length > 4) stems.push(word.slice(0, -3) + "y")
  if (word.endsWith("es") && word.length > 3) stems.push(word.slice(0, -2))
  if (word.endsWith("s") && word.length > 2) stems.push(word.slice(0, -1))
  if (word.endsWith("ed") && word.length > 3) {
    stems.push(word.slice(0, -2))
    stems.push(word.slice(0, -1))
  }
  if (word.endsWith("ing") && word.length > 4) {
    const base = word.slice(0, -3)
    stems.push(base)
    if (base.length > 1 && base[base.length - 1] === base[base.length - 2]) stems.push(base.slice(0, -1))
  }
  if (word.endsWith("ly") && word.length > 3) stems.push(word.slice(0, -2))
  if (word.endsWith("er") && word.length > 3) stems.push(word.slice(0, -2))
  if (word.endsWith("est") && word.length > 4) stems.push(word.slice(0, -3))
  return stems
}

/**
 * Edit distance, capped early: anything past 2 is not a suggestion.
 * A swapped pair of letters counts as one edit (Damerau), so "teh"
 * suggests "the" before "ten".
 */
function distance(a: string, b: string, cap = 2): number {
  if (Math.abs(a.length - b.length) > cap) return cap + 1
  let prev2: number[] = []
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let best = cap + 1
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        v = Math.min(v, prev2[j - 2] + 1)
      }
      cur.push(v)
      if (v < best) best = v
    }
    if (best > cap) return cap + 1
    prev2 = prev
    prev = cur
  }
  return prev[b.length]
}

/** The closest words in the list, nearest first, most common first. */
export function suggest(word: string, limit = 3): string[] {
  const lower = word.toLowerCase()
  const candidates: { w: string; d: number; r: number }[] = []
  for (const w of WORDS) {
    if (Math.abs(w.length - lower.length) > 2) continue
    if (w[0] !== lower[0] && w.slice(0, 2) !== lower.slice(0, 2)) continue
    const d = distance(lower, w)
    if (d <= 2) candidates.push({ w, d, r: rankOf(w) })
  }
  candidates.sort((a, b) => a.d - b.d || a.r - b.r)
  return candidates.slice(0, limit).map((c) => c.w)
}

export type SpellingIssue = {
  /** The word as written. */
  word: string
  /** Where it starts in the field's text. */
  start: number
  suggestions: string[]
}

const TOKEN = /[A-Za-z]+(?:'[A-Za-z]+)?/g

/** Emails, links and bare domains are one uncheckable span, not words: the tokenizer would otherwise split "waseemaofficial@gmail.com" into a flagged word. */
const SKIP_SPANS = /[\w.+-]+@[\w-]+\.[\w.]+|https?:\/\/[^\s]+|www\.[^\s]+|[\w-]+(?:\.[\w-]+)*\.(?:com|net|org|io|co|dev|app|me|pk|uk|ai|gg|ly|fm|tv|info|biz|xyz|site|online|store|tech|design)(?:\/[^\s]*)?/g

/**
 * The misspellings in one piece of text, in order. Words the person
 * added to their dictionary never flag.
 */
export function checkSpelling(text: string, custom: string[] = getCustomWords()): SpellingIssue[] {
  const customSet = new Set(custom.map((w) => w.toLowerCase()))
  const spans: [number, number][] = [...text.matchAll(SKIP_SPANS)].map((m) => [m.index ?? 0, (m.index ?? 0) + m[0].length])
  const out: SpellingIssue[] = []
  for (const m of text.matchAll(TOKEN)) {
    const token = m[0]
    const start = m.index ?? 0
    if (spans.some(([s, e]) => start >= s && start < e)) continue
    const before = text.slice(0, start)
    const atSentenceStart = /(^|[.!?]\s+)$/.test(before)
    if (isSkippable(token, atSentenceStart)) continue
    const lower = stem(token).toLowerCase()
    if (WORD_SET.has(lower) || customSet.has(lower)) continue
    if (stripSuffix(lower).some((s) => WORD_SET.has(s) || customSet.has(s))) continue
    out.push({ word: token, start, suggestions: suggest(lower) })
  }
  return out
}

export type DesignTextField =
  | { kind: "content"; path: string; label: string; text: string }
  | { kind: "element"; id: string; label: string; text: string }

/** Paths whose strings are not prose: links, numbers, dates, the photo, icon names. */
const SKIP_PATHS = [/^photo/, /^contact/, /^socials/, /^brand\.logo$/, /^qr\.url$/, /^stack/, /^event\.(date|time)$/, /\.value$/, /\.icon$/, /^icon$/]

/** Every checkable piece of text in a design: content fields and free text. */
export function collectDesignText(design: Design): DesignTextField[] {
  const out: DesignTextField[] = []
  const walk = (value: unknown, path: string) => {
    if (typeof value === "string") {
      if (value.trim() && !SKIP_PATHS.some((re) => re.test(path))) {
        out.push({ kind: "content", path, label: path, text: value })
      }
      return
    }
    if (Array.isArray(value)) {
      value.forEach((v, i) => walk(v, `${path}.${i}`))
      return
    }
    if (value && typeof value === "object") {
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) walk(v, path ? `${path}.${k}` : k)
    }
  }
  walk(design.content as unknown as Content, "")
  for (const el of design.elements) {
    if (el.type !== "text" || el.binding || el.hidden) continue
    const text = resolveText(el, design)
    if (text.trim()) out.push({ kind: "element", id: el.id, label: el.name || "Text", text })
  }
  return out
}

export type DesignSpellingIssue = SpellingIssue & { field: DesignTextField }

/** Every misspelling in the design, with the field it sits in. */
export function checkDesignSpelling(design: Design): DesignSpellingIssue[] {
  const custom = getCustomWords()
  const out: DesignSpellingIssue[] = []
  for (const field of collectDesignText(design)) {
    for (const issue of checkSpelling(field.text, custom)) out.push({ ...issue, field })
  }
  return out
}

/** The field's text with one flagged word replaced. */
export function replaceWord(field: DesignTextField, issue: SpellingIssue, replacement: string): string {
  return field.text.slice(0, issue.start) + replacement + field.text.slice(issue.start + issue.word.length)
}

/** Applies a replacement to a design, in place (inside a store recipe). */
export function applySpellingFix(design: Design, field: DesignTextField, issue: SpellingIssue, replacement: string): void {
  const next = replaceWord(field, issue, replacement)
  if (field.kind === "content") {
    const keys = field.path.split(".")
    const last = keys.pop()!
    let parent: unknown = design.content
    for (const k of keys) parent = (parent as Record<string, unknown>)[k]
    if (parent && typeof (parent as Record<string, unknown>)[last] === "string") {
      ;(parent as Record<string, unknown>)[last] = next
    }
    return
  }
  const fix = (els: CanvasElement[]): CanvasElement[] =>
    els.map((el) => (el.id === field.id ? { ...el, text: next } : el.children ? { ...el, children: fix(el.children) } : el))
  design.elements = fix(design.elements)
}
