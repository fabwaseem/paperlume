/**
 * Usage analytics (Stage 10, Teams and enterprise): what the
 * workspace actually does, in counts.
 *
 * Designs created, exports by format, posts published, AI calls and
 * the templates people reach for, bucketed by day. Counts only: no
 * design words, no captions, nothing that identifies a person, and
 * it all stays in this browser. An organisation that hosts Paperlume
 * aggregates the same counters on its server; until then the panel
 * shows this browser's own numbers and says so. Counting can be
 * switched off, and switching it off stops it immediately.
 */

import { create } from "zustand"

export type UsageEvent = "design.created" | "design.exported" | "post.published" | "ai.called" | "template.used"

export type DayUsage = {
  created: number
  exported: number
  published: number
  ai: number
  formats: Record<string, number>
  templates: Record<string, number>
}

const emptyDay = (): DayUsage => ({ created: 0, exported: 0, published: 0, ai: 0, formats: {}, templates: {} })

export const dayKey = (at: number) => new Date(at).toISOString().slice(0, 10)

/** Days of history kept. Older buckets are dropped as new ones land. */
export const USAGE_DAYS = 90

const USAGE_KEY = "paperlume:usage"
const USAGE_OFF_KEY = "paperlume:usage-off"

type UsageStore = Record<string, DayUsage>

function read(): UsageStore {
  if (typeof localStorage === "undefined") return {}
  try {
    return (JSON.parse(localStorage.getItem(USAGE_KEY) ?? "{}") as UsageStore) ?? {}
  } catch {
    return {}
  }
}

function prune(store: UsageStore, now: number): UsageStore {
  const cutoff = dayKey(now - USAGE_DAYS * 24 * 60 * 60 * 1000)
  return Object.fromEntries(Object.entries(store).filter(([day]) => day >= cutoff))
}

/** One event into its day bucket. Pure, so the counting is testable. */
export function countEvent(store: UsageStore, event: UsageEvent, detail: string | undefined, at: number): UsageStore {
  const key = dayKey(at)
  const day = { ...emptyDay(), ...(store[key] ?? {}) }
  day.formats = { ...day.formats }
  day.templates = { ...day.templates }
  switch (event) {
    case "design.created":
      day.created++
      break
    case "design.exported":
      day.exported++
      if (detail) day.formats[detail] = (day.formats[detail] ?? 0) + 1
      break
    case "post.published":
      day.published++
      break
    case "ai.called":
      day.ai++
      break
    case "template.used":
      if (detail) day.templates[detail] = (day.templates[detail] ?? 0) + 1
      break
  }
  return prune({ ...store, [key]: day }, at)
}

export type UsageSummary = {
  created: number
  exported: number
  published: number
  ai: number
  formats: { format: string; count: number }[]
  templates: { templateId: string; count: number }[]
  /** One entry per day, oldest first, for the bar chart. */
  daily: { day: string; total: number }[]
}

/** Totals over the last `days` days, with the daily series for charting. */
export function summarize(store: UsageStore, days = 14, now = Date.now()): UsageSummary {
  const summary: UsageSummary = { created: 0, exported: 0, published: 0, ai: 0, formats: [], templates: [], daily: [] }
  const formats: Record<string, number> = {}
  const templates: Record<string, number> = {}
  for (let i = days - 1; i >= 0; i--) {
    const key = dayKey(now - i * 24 * 60 * 60 * 1000)
    const day = store[key]
    summary.daily.push({
      day: key,
      total: day ? day.created + day.exported + day.published + day.ai : 0,
    })
    if (!day) continue
    summary.created += day.created
    summary.exported += day.exported
    summary.published += day.published
    summary.ai += day.ai
    for (const [f, n] of Object.entries(day.formats)) formats[f] = (formats[f] ?? 0) + n
    for (const [t, n] of Object.entries(day.templates)) templates[t] = (templates[t] ?? 0) + n
  }
  summary.formats = Object.entries(formats)
    .map(([format, count]) => ({ format, count }))
    .sort((a, b) => b.count - a.count)
  summary.templates = Object.entries(templates)
    .map(([templateId, count]) => ({ templateId, count }))
    .sort((a, b) => b.count - a.count)
  return summary
}

type AnalyticsState = {
  store: UsageStore
  enabled: boolean
  setEnabled: (enabled: boolean) => void
  reset: () => void
}

export const useAnalytics = create<AnalyticsState>()((set) => ({
  store: read(),
  enabled: typeof localStorage === "undefined" || localStorage.getItem(USAGE_OFF_KEY) !== "1",

  setEnabled: (enabled) => {
    if (typeof localStorage !== "undefined") {
      if (enabled) localStorage.removeItem(USAGE_OFF_KEY)
      else localStorage.setItem(USAGE_OFF_KEY, "1")
    }
    set({ enabled })
  },

  reset: () => {
    if (typeof localStorage !== "undefined") localStorage.removeItem(USAGE_KEY)
    set({ store: {} })
  },
}))

/** Counts one event, unless counting is switched off. Fire and forget. */
export function trackUsage(event: UsageEvent, detail?: string) {
  if (typeof window === "undefined") return
  const state = useAnalytics.getState()
  if (!state.enabled) return
  const store = countEvent(state.store, event, detail, Date.now())
  if (typeof localStorage !== "undefined") localStorage.setItem(USAGE_KEY, JSON.stringify(store))
  useAnalytics.setState({ store })
}
