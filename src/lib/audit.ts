/**
 * Audit logs (Stage 10, Teams and enterprise): who did what, when.
 *
 * Security-relevant actions are recorded as they happen: workspace
 * and member changes, plugin installs, API keys, webhooks, SSO
 * settings and sign-ins, publishing. Each entry names the actor, the
 * workspace and the target, so an admin can answer "who changed
 * this?" without guessing. The log is append-only from the app's
 * side; there is no edit or delete button, and export is CSV or JSON
 * for the organisation's own records.
 *
 * Entries live in this browser until a server collects them from
 * every member; retention controls (Stage 10, Feature 11) govern how
 * long they are kept. Reading the log needs the audit:view
 * permission in the current workspace.
 */

import { create } from "zustand"
import { uid } from "./design"

export const AUDIT_ACTIONS = [
  "workspace.created",
  "workspace.renamed",
  "workspace.deleted",
  "member.invited",
  "member.role-changed",
  "member.removed",
  "plugin.installed",
  "plugin.enabled",
  "plugin.disabled",
  "plugin.removed",
  "api-key.created",
  "api-key.revoked",
  "webhook.added",
  "webhook.removed",
  "sso.settings-changed",
  "sso.signed-in",
  "sso.signed-out",
  "design.published",
  "design.unpublished",
  "report.filed",
  "takedown.actioned",
  "data.exported",
  "data.deleted",
] as const

export type AuditAction = (typeof AUDIT_ACTIONS)[number]

export type AuditEvent = {
  id: string
  at: number
  actor: string
  workspaceId: string
  action: AuditAction
  target: string
  detail?: string
}

export const AUDIT_LIMIT = 500

const AUDIT_KEY = "paperlume:audit"

/** Who is acting: the SSO session when there is one, else the person at this browser. */
function actor(): string {
  if (typeof localStorage === "undefined") return "you"
  try {
    const session = JSON.parse(localStorage.getItem("paperlume:sso-session") ?? "null") as { email?: string } | null
    return session?.email ?? "you"
  } catch {
    return "you"
  }
}

function currentWorkspaceId(): string {
  if (typeof localStorage === "undefined") return "mine"
  try {
    const stored = JSON.parse(localStorage.getItem("paperlume:workspaces") ?? "null") as { currentId?: string } | null
    return stored?.currentId ?? "mine"
  } catch {
    return "mine"
  }
}

function read(): AuditEvent[] {
  if (typeof localStorage === "undefined") return []
  try {
    const parsed = JSON.parse(localStorage.getItem(AUDIT_KEY) ?? "[]") as AuditEvent[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/** Newest first, capped. The cap is a storage bound, and the panel names it. */
export const pruneAudit = (events: AuditEvent[], limit = AUDIT_LIMIT) => events.slice(0, limit)

/** Entries matching a search word and an action prefix, newest first. */
export function filterAudit(events: AuditEvent[], search: string, prefix = ""): AuditEvent[] {
  const needle = search.trim().toLowerCase()
  return events.filter(
    (e) =>
      (!prefix || e.action.startsWith(prefix)) &&
      (!needle || `${e.actor} ${e.action} ${e.target} ${e.detail ?? ""}`.toLowerCase().includes(needle)),
  )
}

const csvCell = (value: string) => `"${value.replace(/"/g, '""')}"`

/** The log as CSV, for the organisation's own records. */
export function auditCsv(events: AuditEvent[]): string {
  const rows = events.map((e) =>
    [new Date(e.at).toISOString(), e.actor, e.workspaceId, e.action, e.target, e.detail ?? ""].map(csvCell).join(","),
  )
  return ["at,actor,workspace,action,target,detail", ...rows].join("\n")
}

type AuditState = {
  events: AuditEvent[]
  record: (action: AuditAction, target: string, detail?: string) => void
  /** Retention: drop entries older than this many days. Returns how many went. */
  pruneOlderThan: (days: number, now?: number) => number
}

export const useAudit = create<AuditState>()((set, get) => ({
  events: read(),

  record: (action, target, detail) => {
    const event: AuditEvent = {
      id: uid(),
      at: Date.now(),
      actor: actor(),
      workspaceId: currentWorkspaceId(),
      action,
      target,
      detail,
    }
    const events = pruneAudit([event, ...get().events])
    if (typeof localStorage !== "undefined") localStorage.setItem(AUDIT_KEY, JSON.stringify(events))
    set({ events })
  },

  pruneOlderThan: (days, now = Date.now()) => {
    const cutoff = now - days * 24 * 60 * 60 * 1000
    const events = get().events.filter((e) => e.at >= cutoff)
    const removed = get().events.length - events.length
    if (removed && typeof localStorage !== "undefined")
      localStorage.setItem(AUDIT_KEY, JSON.stringify(events))
    if (removed) set({ events })
    return removed
  },
}))

/** Records an audit event from anywhere, without importing the store shape. */
export const recordAudit = (action: AuditAction, target: string, detail?: string) =>
  useAudit.getState().record(action, target, detail)
