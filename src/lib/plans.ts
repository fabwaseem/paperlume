/**
 * Plans (Stage 9, Business model): Free, Pro and Teams.
 *
 * The rule the whole stage hangs on: everything that runs locally is
 * free, unlimited, with no watermark, and stays that way. A plan only
 * ever adds hosted things: sync and sharing on a server, scheduling
 * that runs while the person is away, hosted AI credits, premium
 * template packs, and team roles, approvals and invoices. No flag in
 * this file can lock a local feature; `canUse` returns true for every
 * local feature on every plan, and a test holds that line.
 *
 * Payments are not connected. Choosing Pro or Teams here previews the
 * plan in this browser, labelled as a preview; no card is taken and
 * nothing is charged. Real checkout awaits the user's own payment
 * provider, and the prices below are the scaffolding it will charge.
 */

import { create } from "zustand"
import { uid } from "./design"

export type PlanId = "free" | "pro" | "teams"

export type Plan = {
  id: PlanId
  name: string
  /** Monthly price in USD. Teams is per person. */
  price: number
  perPerson: boolean
  blurb: string
  features: string[]
}

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    perPerson: false,
    blurb: "Everything that runs in your browser. Forever.",
    features: [
      "Unlimited designs and exports, no watermark",
      "Every template, editor tool and export format",
      "Brand kits, bulk create, motion and print files",
      "Share links, public pages and link in bio",
      "Scheduling queue and platform previews in the browser",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: 9,
    perPerson: false,
    blurb: "Hosted convenience on top of everything free.",
    features: [
      "Sync and sharing across devices, hosted",
      "Scheduling that posts while you are away",
      "Premium template packs included",
      "500 hosted AI credits a month",
      "Brand kits synced to every device",
    ],
  },
  {
    id: "teams",
    name: "Teams",
    price: 15,
    perPerson: true,
    blurb: "Shared brand, shared templates, one bill.",
    features: [
      "Everything in Pro, for every seat",
      "Shared brand kits and team templates",
      "Roles: owner, editor, viewer",
      "Approvals before anything publishes",
      "Invoices and seat management",
    ],
  },
]

export const planOf = (id: PlanId): Plan => PLANS.find((p) => p.id === id) ?? PLANS[0]

/** Hosted features and the plan that adds them. Local features are not listed: they are never gated. */
export const HOSTED_FEATURES = {
  "hosted-sync": { label: "Sync across devices", plan: "pro" },
  "hosted-sharing": { label: "Hosted share pages with short links", plan: "pro" },
  "hosted-scheduling": { label: "Scheduling that posts while you are away", plan: "pro" },
  "premium-packs": { label: "Premium template packs", plan: "pro" },
  "hosted-ai": { label: "Hosted AI credits", plan: "pro" },
  "team-roles": { label: "Team roles", plan: "teams" },
  "team-approvals": { label: "Team approvals", plan: "teams" },
  "team-invoices": { label: "Invoices", plan: "teams" },
} as const

export type HostedFeature = keyof typeof HOSTED_FEATURES

const RANK: Record<PlanId, number> = { free: 0, pro: 1, teams: 2 }

/**
 * Whether a plan includes a hosted feature. Anything not in
 * HOSTED_FEATURES is a local feature and is always included, on every
 * plan, so nothing already free can be taken away by a plan change.
 */
export function canUse(plan: PlanId, feature: string): boolean {
  const hosted = (HOSTED_FEATURES as Record<string, { plan: PlanId }>)[feature]
  if (!hosted) return true
  return RANK[plan] >= RANK[hosted.plan]
}

/** The upgrade prompt for a hosted feature, in plain words. */
export function upgradeReason(feature: HostedFeature): string {
  const f = HOSTED_FEATURES[feature]
  return `${f.label} is part of ${planOf(f.plan).name}. Everything that runs in your browser stays free either way.`
}

/* ------------------------------------------------------------------ */
/* Current plan and hosted AI credits, kept in this browser.          */
/* ------------------------------------------------------------------ */

const PLAN_KEY = "paperlume:plan"
const CREDITS_KEY = "paperlume:ai-credits"

export const PRO_MONTHLY_CREDITS = 500

type PlanState = {
  plan: PlanId
  /** True when the plan is a local preview rather than a paid subscription. */
  preview: boolean
  credits: number
  setPlan: (plan: PlanId) => void
  spendCredits: (n: number) => boolean
}

function readPlan(): PlanId {
  if (typeof localStorage === "undefined") return "free"
  const v = localStorage.getItem(PLAN_KEY)
  return v === "pro" || v === "teams" ? v : "free"
}

function readCredits(): number {
  if (typeof localStorage === "undefined") return 0
  const v = Number(localStorage.getItem(CREDITS_KEY))
  return Number.isFinite(v) && v > 0 ? v : 0
}

export const usePlan = create<PlanState>()((set, get) => ({
  plan: readPlan(),
  preview: readPlan() !== "free",
  credits: readCredits(),

  setPlan: (plan) => {
    if (typeof localStorage !== "undefined") {
      if (plan === "free") localStorage.removeItem(PLAN_KEY)
      else localStorage.setItem(PLAN_KEY, plan)
    }
    const credits = plan === "free" ? get().credits : Math.max(get().credits, PRO_MONTHLY_CREDITS)
    if (typeof localStorage !== "undefined") localStorage.setItem(CREDITS_KEY, String(credits))
    set({ plan, preview: plan !== "free", credits })
  },

  spendCredits: (n) => {
    if (!canUse(get().plan, "hosted-ai") || get().credits < n) return false
    const credits = get().credits - n
    if (typeof localStorage !== "undefined") localStorage.setItem(CREDITS_KEY, String(credits))
    set({ credits })
    return true
  },
}))

/* ------------------------------------------------------------------ */
/* Teams: members, roles and invoices, local scaffolding.            */
/* ------------------------------------------------------------------ */

export type TeamRole = "owner" | "editor" | "viewer"
export type TeamMember = { id: string; email: string; role: TeamRole; status: "active" | "invited" }
export type Invoice = { id: string; label: string; amount: number; at: number; status: "paid" | "open" }

const TEAM_KEY = "paperlume:team"

type TeamState = {
  members: TeamMember[]
  invoices: Invoice[]
  invite: (email: string, role: TeamRole) => boolean
  setRole: (id: string, role: TeamRole) => void
  remove: (id: string) => void
}

function readTeam(): { members: TeamMember[]; invoices: Invoice[] } {
  const fallback = {
    members: [{ id: "you", email: "you", role: "owner" as TeamRole, status: "active" as const }],
    invoices: [],
  }
  if (typeof localStorage === "undefined") return fallback
  try {
    const raw = localStorage.getItem(TEAM_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as { members: TeamMember[]; invoices: Invoice[] }
    return Array.isArray(parsed.members) && parsed.members.length ? parsed : fallback
  } catch {
    return fallback
  }
}

function persistTeam(members: TeamMember[], invoices: Invoice[]) {
  if (typeof localStorage === "undefined") return
  localStorage.setItem(TEAM_KEY, JSON.stringify({ members, invoices }))
}

/** What a team of this many seats costs a month on Teams. */
export const teamMonthly = (seats: number) => planOf("teams").price * Math.max(1, seats)

export const useTeam = create<TeamState>()((set, get) => ({
  ...readTeam(),

  invite: (email, role) => {
    const clean = email.trim().toLowerCase()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) return false
    if (get().members.some((m) => m.email === clean)) return false
    const members = [...get().members, { id: uid(), email: clean, role, status: "invited" as const }]
    persistTeam(members, get().invoices)
    set({ members })
    return true
  },

  setRole: (id, role) => {
    // The owner stays the owner; handing over ownership is a billing change.
    const members = get().members.map((m) => (m.id === id && m.role !== "owner" ? { ...m, role } : m))
    persistTeam(members, get().invoices)
    set({ members })
  },

  remove: (id) => {
    const members = get().members.filter((m) => m.id !== id || m.role === "owner")
    persistTeam(members, get().invoices)
    set({ members })
  },
}))

/** A demo invoice for the current team size, for the invoices list. */
export function demoInvoice(seats: number, at = Date.now()): Invoice {
  const month = new Date(at).toLocaleDateString(undefined, { month: "long", year: "numeric" })
  return {
    id: uid(),
    label: `Teams · ${seats} seat${seats === 1 ? "" : "s"} · ${month}`,
    amount: teamMonthly(seats),
    at,
    status: "open",
  }
}
