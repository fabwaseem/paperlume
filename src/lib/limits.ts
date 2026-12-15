/**
 * Abuse limits (Stage 10, Trust and safety): ceilings on the actions
 * that can be abused at scale, AI calls and publishing.
 *
 * The defaults are generous, far past ordinary use, and an admin can
 * raise or lower them for the workspace. They are a policy the
 * organisation sets for itself, not a paywall: nothing that was free
 * becomes paid, and a person working alone never meets them. When a
 * limit is reached the action is refused with the numbers named and
 * when it resets, never with a silent failure.
 *
 * Counters are per day in this browser; a server enforces the same
 * policy across members once hosting is connected.
 */

import { create } from "zustand"
import { dayKey } from "./analytics"

export type LimitedAction = "ai" | "publish"

export type LimitSettings = {
  /** AI calls per day. */
  aiPerDay: number
  /** Posts published per day. */
  publishesPerDay: number
}

export const DEFAULT_LIMITS: LimitSettings = { aiPerDay: 200, publishesPerDay: 50 }

const LIMITS_KEY = "paperlume:limits"
const COUNTERS_KEY = "paperlume:limit-counters"

type Counters = Record<string, Partial<Record<LimitedAction, number>>>

function read<T>(key: string, fallback: T): T {
  if (typeof localStorage === "undefined") return fallback
  try {
    return (JSON.parse(localStorage.getItem(key) ?? "null") as T) ?? fallback
  } catch {
    return fallback
  }
}

const clamp = (value: unknown, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(100_000, Math.max(1, Math.round(value))) : fallback

export function normalizeLimits(raw: Partial<LimitSettings> | null | undefined): LimitSettings {
  return {
    aiPerDay: clamp(raw?.aiPerDay, DEFAULT_LIMITS.aiPerDay),
    publishesPerDay: clamp(raw?.publishesPerDay, DEFAULT_LIMITS.publishesPerDay),
  }
}

export const limitFor = (settings: LimitSettings, action: LimitedAction) =>
  action === "ai" ? settings.aiPerDay : settings.publishesPerDay

export type LimitCheck = { allowed: boolean; used: number; limit: number; message?: string }

/** Pure check: would one more of this action fit today? */
export function checkLimit(
  settings: LimitSettings,
  counters: Counters,
  action: LimitedAction,
  now = Date.now(),
): LimitCheck {
  const used = counters[dayKey(now)]?.[action] ?? 0
  const limit = limitFor(settings, action)
  const allowed = used < limit
  return {
    allowed,
    used,
    limit,
    message: allowed
      ? undefined
      : action === "ai"
        ? `The workspace AI limit for today is reached (${used} of ${limit}). It resets at midnight; an admin can raise it in Platform.`
        : `The workspace publishing limit for today is reached (${used} of ${limit}). It resets at midnight; an admin can raise it in Platform.`,
  }
}

/** Counts one use into its day. Pure. */
export function countUse(counters: Counters, action: LimitedAction, now = Date.now()): Counters {
  const key = dayKey(now)
  const today = { ...(counters[key] ?? {}) }
  today[action] = (today[action] ?? 0) + 1
  // Yesterday's counters are of no use to anyone.
  return { [key]: today }
}

type LimitsState = {
  settings: LimitSettings
  counters: Counters
  save: (patch: Partial<LimitSettings>) => void
  resetCounters: () => void
}

export const useLimits = create<LimitsState>()((set, get) => ({
  settings: normalizeLimits(read<Partial<LimitSettings>>(LIMITS_KEY, {})),
  counters: read<Counters>(COUNTERS_KEY, {}),

  save: (patch) => {
    const settings = normalizeLimits({ ...get().settings, ...patch })
    if (typeof localStorage !== "undefined") localStorage.setItem(LIMITS_KEY, JSON.stringify(settings))
    set({ settings })
  },

  resetCounters: () => {
    if (typeof localStorage !== "undefined") localStorage.removeItem(COUNTERS_KEY)
    set({ counters: {} })
  },
}))

/**
 * The gate an action passes through: checks the limit and, when it
 * fits, counts the use. Returns the refusal message when it does not.
 */
export function useAllowance(action: LimitedAction): string | null {
  const state = useLimits.getState()
  const check = checkLimit(state.settings, state.counters, action)
  if (!check.allowed) return check.message ?? "Limit reached."
  const counters = countUse(state.counters, action)
  if (typeof localStorage !== "undefined") localStorage.setItem(COUNTERS_KEY, JSON.stringify(counters))
  useLimits.setState({ counters })
  return null
}

/** Today's numbers for the panel. */
export function todayUsage(now = Date.now()): Record<LimitedAction, LimitCheck> {
  const state = useLimits.getState()
  return {
    ai: checkLimit(state.settings, state.counters, "ai", now),
    publish: checkLimit(state.settings, state.counters, "publish", now),
  }
}
