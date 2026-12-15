/**
 * Data residency and retention controls (Stage 10, Teams and
 * enterprise): where hosted data lives, and how long things are kept.
 *
 * Residency is a choice the organisation makes for its server:
 * local-only (nothing leaves the browser, the default and the whole
 * truth today), or a region its hosting must stay inside. The setting
 * is recorded here and enforced by the server once connected; the
 * panel never claims data is in a region it is not.
 *
 * Retention is real today: how long the trash keeps deleted designs,
 * how many versions each design keeps, how long audit entries and
 * webhook deliveries are held. Applying it prunes here and now, and
 * the counts are reported, not hidden.
 */

import { create } from "zustand"
import { useAudit } from "./audit"
import { readLibrary, useLibrary, writeLibrary } from "./library"
import { purgeTrash } from "./organize"
import { useWebhooks } from "./webhooks"

export type Residency = "local-only" | "eu" | "us" | "apac"

export const RESIDENCY_OPTIONS: { id: Residency; label: string; blurb: string }[] = [
  { id: "local-only", label: "This browser only", blurb: "Nothing is hosted. Designs, brand and logs never leave this device." },
  { id: "eu", label: "European Union", blurb: "Hosted data stays in the EU, for GDPR-bound organisations." },
  { id: "us", label: "United States", blurb: "Hosted data stays in the US." },
  { id: "apac", label: "Asia-Pacific", blurb: "Hosted data stays in APAC." },
]

export type RetentionSettings = {
  residency: Residency
  /** Days a deleted design stays restorable in the trash. */
  trashDays: number
  /** Versions kept per design. */
  versionKeep: number
  /** Days audit entries are kept. */
  auditDays: number
  /** Days webhook delivery records are kept. */
  deliveryDays: number
}

export const DEFAULT_RETENTION: RetentionSettings = {
  residency: "local-only",
  trashDays: 30,
  versionKeep: 20,
  auditDays: 365,
  deliveryDays: 90,
}

const RETENTION_KEY = "paperlume:retention"

const clampDays = (value: unknown, fallback: number, max: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(1, Math.round(value))) : fallback

/** Settings as stored, checked and clamped. */
export function normalizeRetention(raw: Partial<RetentionSettings> | null | undefined): RetentionSettings {
  const r = raw ?? {}
  return {
    residency: RESIDENCY_OPTIONS.some((o) => o.id === r.residency) ? (r.residency as Residency) : "local-only",
    trashDays: clampDays(r.trashDays, DEFAULT_RETENTION.trashDays, 365),
    versionKeep: clampDays(r.versionKeep, DEFAULT_RETENTION.versionKeep, 100),
    auditDays: clampDays(r.auditDays, DEFAULT_RETENTION.auditDays, 3650),
    deliveryDays: clampDays(r.deliveryDays, DEFAULT_RETENTION.deliveryDays, 3650),
  }
}

function read(): RetentionSettings {
  if (typeof localStorage === "undefined") return DEFAULT_RETENTION
  try {
    return normalizeRetention(JSON.parse(localStorage.getItem(RETENTION_KEY) ?? "null") as Partial<RetentionSettings>)
  } catch {
    return DEFAULT_RETENTION
  }
}

type RetentionState = {
  settings: RetentionSettings
  save: (patch: Partial<RetentionSettings>) => void
}

export const useRetention = create<RetentionState>()((set, get) => ({
  settings: read(),
  save: (patch) => {
    const settings = normalizeRetention({ ...get().settings, ...patch })
    if (typeof localStorage !== "undefined") localStorage.setItem(RETENTION_KEY, JSON.stringify(settings))
    set({ settings })
  },
}))

export const retentionSettings = () => useRetention.getState().settings

export type RetentionResult = {
  trashedPurged: number
  auditPruned: number
  deliveriesPruned: number
}

/**
 * Applies retention now: trash past its days is purged for good,
 * audit entries and delivery records past theirs are dropped.
 * Versions prune on their next save, to the kept count.
 */
export async function applyRetention(now = Date.now()): Promise<RetentionResult> {
  const settings = retentionSettings()
  let trashedPurged = 0
  try {
    const library = await readLibrary()
    const kept = purgeTrash(library.designs, now, settings.trashDays)
    trashedPurged = library.designs.length - kept.length
    if (trashedPurged > 0) {
      await writeLibrary({ designs: kept, currentId: library.currentId })
      void useLibrary.getState().load()
    }
  } catch {
    // A damaged library is never pruned blind.
    trashedPurged = 0
  }
  const auditPruned = useAudit.getState().pruneOlderThan(settings.auditDays, now)

  const cutoff = now - settings.deliveryDays * 24 * 60 * 60 * 1000
  const log = useWebhooks.getState().log
  const keptLog = log.filter((d) => d.at >= cutoff)
  const deliveriesPruned = log.length - keptLog.length
  if (deliveriesPruned > 0) {
    if (typeof localStorage !== "undefined")
      localStorage.setItem("paperlume:webhook-log", JSON.stringify(keptLog))
    useWebhooks.setState({ log: keptLog })
  }
  return { trashedPurged, auditPruned, deliveriesPruned }
}
