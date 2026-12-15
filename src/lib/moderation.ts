/**
 * Content reporting and takedowns (Stage 10, Trust and safety).
 *
 * Anyone looking at a public page can report it, and a rights holder
 * can ask for a takedown with the details a real process needs:
 * who they are, what work is theirs, where it appears, and their
 * statement. Reports and requests land in a moderation queue;
 * actioning one unpublishes the page, which the public view honours
 * immediately, and every step is audit-logged.
 *
 * Pages here ride in their links, so unpublishing is a blocklist
 * this browser honours; on the user's server the same action deletes
 * the hosted page for everyone. The queue, the flow and the record
 * are the same either way, and the panel says which is which.
 * Reporting never needs an account, and a report alone changes
 * nothing until a person reviews it.
 */

import { create } from "zustand"
import { uid } from "./design"
import { recordAudit } from "./audit"

export const REPORT_REASONS = [
  { id: "spam", label: "Spam or a scam" },
  { id: "harassment", label: "Harassment or hate" },
  { id: "impersonation", label: "Impersonation" },
  { id: "copyright", label: "Uses my work without permission" },
  { id: "other", label: "Something else" },
] as const

export type ReportReason = (typeof REPORT_REASONS)[number]["id"]

export type ContentReport = {
  id: string
  at: number
  designId: string
  designName: string
  reason: ReportReason
  detail: string
  status: "open" | "dismissed" | "actioned"
}

export type TakedownRequest = {
  id: string
  at: number
  claimant: string
  contact: string
  /** The work claimed, in the claimant's words. */
  work: string
  /** Where it appears: the public page address. */
  url: string
  designId?: string
  statement: string
  status: "open" | "actioned" | "rejected"
}

const MODERATION_KEY = "paperlume:moderation"

type Stored = {
  reports: ContentReport[]
  takedowns: TakedownRequest[]
  /** Design ids whose public pages are unpublished. */
  unpublished: string[]
}

function read(): Stored {
  const fallback: Stored = { reports: [], takedowns: [], unpublished: [] }
  if (typeof localStorage === "undefined") return fallback
  try {
    const parsed = JSON.parse(localStorage.getItem(MODERATION_KEY) ?? "null") as Stored | null
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

function persist(state: Stored) {
  if (typeof localStorage !== "undefined") localStorage.setItem(MODERATION_KEY, JSON.stringify(state))
}

/** A takedown request as submitted, checked for the fields a real process needs. */
export function checkTakedown(input: {
  claimant: string
  contact: string
  work: string
  url: string
  statement: string
}): string | null {
  if (!input.claimant.trim()) return "Say who is claiming: a name or an organisation."
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.contact.trim())) return "A contact email is needed so the outcome can be sent."
  if (!input.work.trim()) return "Describe the work that is yours."
  if (!/^https?:\/\//.test(input.url.trim())) return "Paste the address of the page that uses it."
  if (input.statement.trim().length < 20)
    return "Add a short statement that you believe the use is not authorised."
  return null
}

type ModerationState = Stored & {
  fileReport: (input: { designId: string; designName: string; reason: ReportReason; detail: string }) => void
  fileTakedown: (input: Omit<TakedownRequest, "id" | "at" | "status">) => string | null
  dismissReport: (id: string) => void
  /** Unpublishes the page and marks the report actioned. */
  actionReport: (id: string) => void
  actionTakedown: (id: string) => void
  rejectTakedown: (id: string) => void
  unpublish: (designId: string) => void
  republish: (designId: string) => void
}

export const useModeration = create<ModerationState>()((set, get) => {
  const save = (patch: Partial<Stored>) => {
    const next = { ...get(), ...patch }
    persist({ reports: next.reports, takedowns: next.takedowns, unpublished: next.unpublished })
    set(patch)
  }
  const unpublishIn = (state: Stored, designId: string) =>
    state.unpublished.includes(designId) ? state.unpublished : [...state.unpublished, designId]

  return {
    ...read(),

    fileReport: ({ designId, designName, reason, detail }) => {
      save({
        reports: [
          { id: uid(), at: Date.now(), designId, designName, reason, detail: detail.trim().slice(0, 1000), status: "open" },
          ...get().reports,
        ],
      })
      recordAudit("report.filed", designName, reason)
    },

    fileTakedown: (input) => {
      const problem = checkTakedown(input)
      if (problem) return problem
      save({
        takedowns: [{ ...input, id: uid(), at: Date.now(), status: "open" }, ...get().takedowns],
      })
      recordAudit("report.filed", input.work, "takedown")
      return null
    },

    dismissReport: (id) =>
      save({ reports: get().reports.map((r) => (r.id === id ? { ...r, status: "dismissed" as const } : r)) }),

    actionReport: (id) => {
      const report = get().reports.find((r) => r.id === id)
      if (!report) return
      save({
        reports: get().reports.map((r) => (r.id === id ? { ...r, status: "actioned" as const } : r)),
        unpublished: unpublishIn(get(), report.designId),
      })
      recordAudit("design.unpublished", report.designName, report.reason)
    },

    actionTakedown: (id) => {
      const request = get().takedowns.find((t) => t.id === id)
      if (!request) return
      save({
        takedowns: get().takedowns.map((t) => (t.id === id ? { ...t, status: "actioned" as const } : t)),
        unpublished: request.designId ? unpublishIn(get(), request.designId) : get().unpublished,
      })
      recordAudit("takedown.actioned", request.work, request.claimant)
    },

    rejectTakedown: (id) =>
      save({ takedowns: get().takedowns.map((t) => (t.id === id ? { ...t, status: "rejected" as const } : t)) }),

    unpublish: (designId) => save({ unpublished: unpublishIn(get(), designId) }),
    republish: (designId) => save({ unpublished: get().unpublished.filter((id) => id !== designId) }),
  }
})

/** Whether a design's public page is unpublished. Read by the public view. */
export const isUnpublished = (designId: string) => useModeration.getState().unpublished.includes(designId)
