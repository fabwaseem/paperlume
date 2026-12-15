/**
 * Brand governance (Stage 10, Teams and enterprise): locked
 * templates with editable regions.
 *
 * An admin sets a policy per template: these fields are locked (the
 * legal line, the brand name, the offer terms), the rest stay
 * editable; optionally the style is locked to the template's own and
 * no free elements may be added. Enforcement sits in the editor's
 * single update path, so it holds however an edit arrives: typing on
 * the canvas, the Content panel, a plugin with design:write, bulk
 * fill. A locked change is reverted and named, never silently eaten.
 *
 * Switching templates is exempt: a new template brings its own words
 * legitimately. Policies live in this browser until a server shares
 * them with the workspace; changing them needs the brand:edit
 * permission. A person working alone has no policies until they make
 * one, and nothing they could do before is taken away.
 */

import { create } from "zustand"
import type { Design } from "./design"
import { getPath, setPath } from "./editor"
import { WRITABLE_PATHS } from "./editor"

export type GovernancePolicy = {
  templateId: string
  /** Content paths that may not change. Everything else is an editable region. */
  lockedFields: string[]
  /** Colours, fonts and the rest of the style stay as the template's. */
  styleLocked: boolean
  /** No free elements may be added, moved or removed. */
  elementsLocked: boolean
  note: string
  updatedAt: number
}

export const GOVERNABLE_FIELDS = WRITABLE_PATHS

const GOVERNANCE_KEY = "paperlume:governance"

function read(): GovernancePolicy[] {
  if (typeof localStorage === "undefined") return []
  try {
    const parsed = JSON.parse(localStorage.getItem(GOVERNANCE_KEY) ?? "[]") as GovernancePolicy[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

type GovernanceState = {
  policies: GovernancePolicy[]
  savePolicy: (policy: Omit<GovernancePolicy, "updatedAt">) => void
  removePolicy: (templateId: string) => void
}

export const useGovernance = create<GovernanceState>()((set, get) => ({
  policies: read(),

  savePolicy: (policy) => {
    const next = [
      ...get().policies.filter((p) => p.templateId !== policy.templateId),
      { ...policy, lockedFields: policy.lockedFields.filter((f) => (GOVERNABLE_FIELDS as readonly string[]).includes(f)), updatedAt: Date.now() },
    ]
    if (typeof localStorage !== "undefined") localStorage.setItem(GOVERNANCE_KEY, JSON.stringify(next))
    set({ policies: next })
  },

  removePolicy: (templateId) => {
    const next = get().policies.filter((p) => p.templateId !== templateId)
    if (typeof localStorage !== "undefined") localStorage.setItem(GOVERNANCE_KEY, JSON.stringify(next))
    set({ policies: next })
  },
}))

export const policyFor = (templateId: string): GovernancePolicy | null =>
  useGovernance.getState().policies.find((p) => p.templateId === templateId) ?? null

/**
 * Holds an edit to the template's policy, in place on the draft.
 * Returns what was reverted, in plain words, for the toast. A
 * template switch is exempt: the new template's own words are
 * legitimate, and its policy applies from the next edit on.
 */
export function enforceGovernance(before: Design, next: Design): string[] {
  if (before.templateId !== next.templateId) return []
  const policy = policyFor(next.templateId)
  if (!policy) return []
  const reverted: string[] = []
  for (const path of policy.lockedFields) {
    const was = getPath(before.content, path)
    const now = getPath(next.content, path)
    if (was !== now) {
      setPath(next.content, path, String(was ?? ""))
      reverted.push(path)
    }
  }
  if (policy.styleLocked && JSON.stringify(before.style) !== JSON.stringify(next.style)) {
    next.style = structuredClone(before.style)
    reverted.push("style")
  }
  if (policy.elementsLocked && JSON.stringify(before.elements) !== JSON.stringify(next.elements)) {
    next.elements = structuredClone(before.elements)
    reverted.push("elements")
  }
  return reverted
}

/** How the open design stands against its template's policy, for the panel. */
export function governanceReport(design: Design): { policy: GovernancePolicy | null; lines: string[] } {
  const policy = policyFor(design.templateId)
  if (!policy) return { policy: null, lines: ["No governance policy on this template. Everything is editable."] }
  const lines: string[] = []
  lines.push(
    policy.lockedFields.length
      ? `${policy.lockedFields.length} locked field${policy.lockedFields.length === 1 ? "" : "s"}: ${policy.lockedFields.join(", ")}.`
      : "No locked fields; every region is editable.",
  )
  if (policy.styleLocked) lines.push("Style is locked to the template's own.")
  if (policy.elementsLocked) lines.push("Free elements are locked: none may be added, moved or removed.")
  if (policy.note) lines.push(policy.note)
  return { policy, lines }
}
