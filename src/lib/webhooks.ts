/**
 * Webhooks and Zapier/Make (Stage 10, Platform): Paperlume tells
 * other tools what happened. A subscription is a URL, the events it
 * wants and a signing secret. When an event fires, the payload is
 * POSTed as JSON with an HMAC signature header, so the receiver can
 * check it really came from Paperlume. Every delivery is logged,
 * delivered or failed, in this browser.
 *
 * Zapier and Make are subscriptions with their catch-hook URLs and
 * the same payloads; the panel walks through wiring one up. The
 * other direction already exists: a Zap or scenario can call the
 * REST API to fill a template and get an image.
 *
 * Deliveries send from this browser while Paperlume is open, like
 * the scheduling queue. A server that delivers while the person is
 * away, with retries, awaits the user's own hosting; the payload and
 * signature contract here is the one it will use.
 */

import { create } from "zustand"
import { uid } from "./design"
import { recordAudit } from "./audit"

export const WEBHOOK_EVENTS = [
  { id: "design.saved", label: "A design is saved" },
  { id: "design.exported", label: "A design is exported" },
  { id: "post.posted", label: "A scheduled post goes out" },
  { id: "post.failed", label: "A scheduled post fails" },
  { id: "ping", label: "A test ping from the panel" },
] as const

export type WebhookEvent = (typeof WEBHOOK_EVENTS)[number]["id"]

export type SubscriptionKind = "webhook" | "zapier" | "make"

export type Subscription = {
  id: string
  name: string
  kind: SubscriptionKind
  url: string
  events: WebhookEvent[]
  secret: string
  enabled: boolean
  createdAt: number
}

export type Delivery = {
  id: string
  subscriptionId: string
  subscriptionName: string
  event: WebhookEvent
  at: number
  status: "delivered" | "failed"
  detail: string
}

export type WebhookPayload = {
  id: string
  event: WebhookEvent
  createdAt: string
  data: Record<string, unknown>
}

export const buildPayload = (event: WebhookEvent, data: Record<string, unknown>, at = Date.now()): WebhookPayload => ({
  id: `evt_${uid()}${uid()}`,
  event,
  createdAt: new Date(at).toISOString(),
  data,
})

/** HMAC-SHA256 hex of the payload body, the signature receivers check. */
export async function signPayload(secret: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  )
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body))
  return [...new Uint8Array(signature)].map((b) => b.toString(16).padStart(2, "0")).join("")
}

/** Whether a signature header matches this secret and body. For receivers, and the tests. */
export async function verifySignature(secret: string, body: string, header: string): Promise<boolean> {
  return header === `sha256=${await signPayload(secret, body)}`
}

export const newSecret = () => `whsec_${uid()}${uid()}${uid()}`

/** A subscription URL as typed, checked. HTTPS only, except localhost for development. */
export function checkSubscriptionUrl(url: string): string | null {
  let parsed: URL
  try {
    parsed = new URL(url.trim())
  } catch {
    return "That is not a URL."
  }
  const local = ["localhost", "127.0.0.1"].includes(parsed.hostname)
  if (parsed.protocol !== "https:" && !(local && parsed.protocol === "http:"))
    return "Webhook URLs must be https (http is allowed for localhost while developing)."
  return null
}

/** Which enabled subscriptions want this event. */
export const subscribersFor = (subs: Subscription[], event: WebhookEvent) =>
  subs.filter((s) => s.enabled && s.events.includes(event))

/** The sample payload the Zapier and Make cards show, so a catch hook can be mapped before anything fires. */
export const samplePayload = (event: WebhookEvent): WebhookPayload =>
  buildPayload(
    event,
    event.startsWith("post.")
      ? { designName: "Spring sale", platforms: ["instagram"], caption: "Sale ends Friday", status: "posted" }
      : { designId: "abc123", designName: "Spring sale", templateId: "sale" },
    0,
  )

/* ------------------------------------------------------------------ */
/* Subscriptions and the delivery log, kept in this browser.          */
/* ------------------------------------------------------------------ */

const SUBS_KEY = "paperlume:webhooks"
const LOG_KEY = "paperlume:webhook-log"
export const LOG_LIMIT = 50

function read<T>(key: string, fallback: T): T {
  if (typeof localStorage === "undefined") return fallback
  try {
    const parsed = JSON.parse(localStorage.getItem(key) ?? "null") as T
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  if (typeof localStorage !== "undefined") localStorage.setItem(key, JSON.stringify(value))
}

/** The log, newest first, capped so it never grows without bound. */
export const pruneLog = (log: Delivery[]) => log.slice(0, LOG_LIMIT)

type WebhookState = {
  subscriptions: Subscription[]
  log: Delivery[]
  add: (input: { name: string; kind: SubscriptionKind; url: string; events: WebhookEvent[] }) => string | null
  remove: (id: string) => void
  setEnabled: (id: string, enabled: boolean) => void
  record: (delivery: Delivery) => void
}

export const useWebhooks = create<WebhookState>()((set, get) => ({
  subscriptions: read<Subscription[]>(SUBS_KEY, []),
  log: read<Delivery[]>(LOG_KEY, []),

  add: ({ name, kind, url, events }) => {
    const problem = checkSubscriptionUrl(url)
    if (problem) return problem
    if (!events.length) return "Pick at least one event."
    const sub: Subscription = {
      id: uid(),
      name: name.trim() || "Webhook",
      kind,
      url: url.trim(),
      events,
      secret: newSecret(),
      enabled: true,
      createdAt: Date.now(),
    }
    const subscriptions = [...get().subscriptions, sub]
    write(SUBS_KEY, subscriptions)
    set({ subscriptions })
    recordAudit("webhook.added", sub.name, kind)
    return null
  },

  remove: (id) => {
    const removed = get().subscriptions.find((s) => s.id === id)
    const subscriptions = get().subscriptions.filter((s) => s.id !== id)
    write(SUBS_KEY, subscriptions)
    set({ subscriptions })
    if (removed) recordAudit("webhook.removed", removed.name, removed.kind)
  },

  setEnabled: (id, enabled) => {
    const subscriptions = get().subscriptions.map((s) => (s.id === id ? { ...s, enabled } : s))
    write(SUBS_KEY, subscriptions)
    set({ subscriptions })
  },

  record: (delivery) => {
    const log = pruneLog([delivery, ...get().log])
    write(LOG_KEY, log)
    set({ log })
  },
}))

/** Delivers one payload to one subscription and logs how it went. */
export async function deliver(sub: Subscription, payload: WebhookPayload): Promise<Delivery> {
  const body = JSON.stringify(payload)
  let delivery: Delivery
  try {
    const res = await fetch(sub.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Paperlume-Event": payload.event,
        "X-Paperlume-Delivery": payload.id,
        "X-Paperlume-Signature": `sha256=${await signPayload(sub.secret, body)}`,
      },
      body,
    })
    delivery = {
      id: uid(),
      subscriptionId: sub.id,
      subscriptionName: sub.name,
      event: payload.event,
      at: Date.now(),
      status: res.ok ? "delivered" : "failed",
      detail: res.ok ? `Answered ${res.status}` : `Answered ${res.status}, which is not a success`,
    }
  } catch {
    delivery = {
      id: uid(),
      subscriptionId: sub.id,
      subscriptionName: sub.name,
      event: payload.event,
      at: Date.now(),
      status: "failed",
      detail: "Could not be reached from this browser",
    }
  }
  useWebhooks.getState().record(delivery)
  return delivery
}

/**
 * Fires an event to every subscription that wants it. Fire and
 * forget: the editor never waits on a webhook, and a failed delivery
 * is in the log, not in the person's way.
 */
export function emitWebhook(event: WebhookEvent, data: Record<string, unknown>) {
  if (typeof window === "undefined") return
  const payload = buildPayload(event, data)
  for (const sub of subscribersFor(useWebhooks.getState().subscriptions, event)) {
    void deliver(sub, payload)
  }
}
