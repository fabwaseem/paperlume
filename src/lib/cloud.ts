/**
 * Accounts and sync (Stage 8, Feature 1): the cloud provider interface.
 *
 * Paperlume is local-first and stays that way: with no account, every
 * design lives in this browser and everything works. An account is
 * optional and only adds sync. There is no server in the app and no
 * credential anywhere in the code. The user picks one of two providers,
 * the same shape as Smart help (Stage 5):
 *
 * - "demo": a built-in stand-in that runs entirely in this browser. The
 *   "server copy" is a separate IndexedDB record, so the whole flow —
 *   sign in, sync, merge — can be tried and tested with nothing leaving
 *   the machine. It is clearly labelled wherever it shows.
 * - "server": the user's own server. They enter its endpoint in the
 *   Share panel (stored in this browser only) and the client speaks a
 *   small REST contract to it:
 *
 *     POST {endpoint}/auth/magic-link          { email }
 *     POST {endpoint}/auth/magic-link/complete { token }
 *       -> { token, email, name }
 *     POST {endpoint}/auth/passkey/options     { email }
 *       -> { challenge, rpId?, userId? }   (base64url)
 *     POST {endpoint}/auth/passkey/verify      { email, credential }
 *       -> { token, email, name }
 *     GET  {endpoint}/sync                     (Bearer token)
 *       -> { records: SyncRecord[] }
 *     PUT  {endpoint}/sync                     { records }
 *     GET  {endpoint}/comments/<designId>      (Bearer token)
 *       -> { threads: CommentThread[], review: ReviewState }
 *     PUT  {endpoint}/comments/<designId>      { threads, review }
 *
 *   A magic-link email should link back to this app with
 *   `#/auth/<token>` in the address; the Share panel completes sign-in
 *   from there. Until the user points the app at a server they run,
 *   real sign-in and cross-device sync are awaiting that setup — the
 *   client side is built and tested against the demo.
 *
 * Sync itself is a local-first merge, not an upload of the library: each
 * saved design is a last-writer-wins register stamped with when it
 * changed and on which device, and deletions travel as tombstones. The
 * set of registers merges commutatively, so two devices that edited
 * offline converge to the same library whichever syncs first. Only
 * saved designs sync; the open design joins once it is saved, which
 * keeps the editor's explicit-save rule intact.
 */

import { normalize, uid, type Design } from "./design"
import { dbGet, dbPut } from "./db"
import { readLibrary, useLibrary, writeLibrary } from "./library"
import type { CommentThread, ReviewState } from "./comments"

export type CloudProviderId = "demo" | "server"

export type CloudSettings = {
  provider: CloudProviderId
  /** The user's own server, e.g. https://paperlume.example.com/api. Empty means none set. */
  endpoint: string
  /** How the person is named to collaborators. */
  name: string
  email: string
}

export type CloudSession = {
  provider: CloudProviderId
  email: string
  name: string
  /** Bearer token for the user's server. The demo keeps a local marker instead. */
  token: string
  since: number
}

export const CLOUD_PROVIDERS: { id: CloudProviderId; name: string; hint: string }[] = [
  { id: "demo", name: "Built-in demo", hint: "Runs in this browser. Nothing is sent anywhere." },
  { id: "server", name: "Your server", hint: "Sync through a server you run and point the app at." },
]

const LS_PROVIDER = "cloud-provider"
const LS_ENDPOINT = "cloud-endpoint"
const LS_NAME = "cloud-name"
const LS_EMAIL = "cloud-email"
const LS_SESSION = "cloud-session"
const LS_DEVICE = "cloud-device"
const LS_LAST_SYNC = "cloud-last-sync"

function lsGet(key: string): string | null {
  if (typeof localStorage === "undefined") return null
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function lsSet(key: string, value: string): void {
  if (typeof localStorage === "undefined") return
  try {
    if (value) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
  } catch {
    // A browser that refuses storage still gets the in-memory flow.
  }
}

export function getCloudSettings(): CloudSettings {
  return {
    provider: lsGet(LS_PROVIDER) === "server" ? "server" : "demo",
    endpoint: lsGet(LS_ENDPOINT) ?? "",
    name: lsGet(LS_NAME) ?? "",
    email: lsGet(LS_EMAIL) ?? "",
  }
}

export function saveCloudSettings(patch: Partial<CloudSettings>): CloudSettings {
  const next = { ...getCloudSettings(), ...patch }
  lsSet(LS_PROVIDER, next.provider)
  lsSet(LS_ENDPOINT, next.endpoint.trim().replace(/\/+$/, ""))
  lsSet(LS_NAME, next.name.trim())
  lsSet(LS_EMAIL, next.email.trim())
  return getCloudSettings()
}

export function getSession(): CloudSession | null {
  const raw = lsGet(LS_SESSION)
  if (!raw) return null
  try {
    const s = JSON.parse(raw) as CloudSession
    return s && typeof s.email === "string" && typeof s.token === "string" ? s : null
  } catch {
    return null
  }
}

function setSession(session: CloudSession | null) {
  lsSet(LS_SESSION, session ? JSON.stringify(session) : "")
}

/** A stable id for this browser, so sync stamps can break ties the same way everywhere. */
export function deviceId(): string {
  let id = lsGet(LS_DEVICE)
  if (!id) {
    id = `device-${uid()}${uid()}`
    lsSet(LS_DEVICE, id)
  }
  return id
}

export function lastSyncAt(): number | null {
  const raw = lsGet(LS_LAST_SYNC)
  const n = raw ? Number(raw) : NaN
  return Number.isFinite(n) && n > 0 ? n : null
}

/** The name collaborators see: the account name, else the saved name, else a plain fallback. */
export function authorName(): string {
  return getSession()?.name || getCloudSettings().name || "You"
}

/* ------------------------------------------------------------------ */
/* The sync registers                                                  */
/* ------------------------------------------------------------------ */

/** One saved design as sync sees it: a last-writer-wins register, or its tombstone. */
export type SyncRecord = {
  id: string
  /** The design, or null when this record is a deletion tombstone. */
  design: Design | null
  /** When this version of the design last changed (the design's own updatedAt). */
  updatedAt: number
  /** Which device wrote it; breaks updatedAt ties deterministically. */
  deviceId: string
}

export function recordsFromDesigns(designs: Design[], device: string): SyncRecord[] {
  return designs.map((d) => ({ id: d.id, design: d, updatedAt: d.updatedAt, deviceId: device }))
}

export function designsFromRecords(records: SyncRecord[]): Design[] {
  return records
    .filter((r): r is SyncRecord & { design: Design } => r.design != null)
    .map((r) => normalize(r.design))
    .sort((a, b) => b.updatedAt - a.updatedAt)
}

/** The register that wins: newer first, then the larger device id, so every device agrees. */
function winner(a: SyncRecord, b: SyncRecord): SyncRecord {
  if (a.updatedAt !== b.updatedAt) return a.updatedAt > b.updatedAt ? a : b
  return a.deviceId >= b.deviceId ? a : b
}

/**
 * Merges two sets of registers. Commutative and idempotent: merging in
 * either order, or merging the same set twice, lands on the same
 * library. A tombstone with a newer stamp deletes; an edit newer than
 * the tombstone brings the design back.
 */
export function mergeRecords(a: SyncRecord[], b: SyncRecord[]): SyncRecord[] {
  const byId = new Map<string, SyncRecord>()
  for (const r of [...a, ...b]) {
    const held = byId.get(r.id)
    byId.set(r.id, held ? winner(held, r) : r)
  }
  return [...byId.values()].sort((x, y) => y.updatedAt - x.updatedAt || x.id.localeCompare(y.id))
}

/* ------------------------------------------------------------------ */
/* Providers                                                           */
/* ------------------------------------------------------------------ */

export interface CloudProvider {
  id: CloudProviderId
  name: string
  /** Asks for a sign-in link. The demo returns the link it would have emailed. */
  requestMagicLink(email: string, name: string): Promise<{ demoLink?: string }>
  /** Completes sign-in from a magic-link token. */
  completeMagicLink(token: string): Promise<CloudSession>
  /** Signs in (or registers) with a passkey. */
  signInPasskey(email: string, name: string): Promise<CloudSession>
  signOut(): Promise<void>
  pull(session: CloudSession): Promise<SyncRecord[]>
  push(session: CloudSession, records: SyncRecord[]): Promise<void>
  pullComments(
    session: CloudSession,
    designId: string,
  ): Promise<{ threads: CommentThread[]; review: ReviewState } | null>
  pushComments(
    session: CloudSession,
    designId: string,
    threads: CommentThread[],
    review: ReviewState,
  ): Promise<void>
}

const DEMO_RECORDS_KEY = "cloud-demo-records"
const DEMO_TOKEN_KEY = "cloud-demo-magic"

async function demoPull(): Promise<SyncRecord[]> {
  const raw = await dbGet(DEMO_RECORDS_KEY).catch(() => null)
  if (!raw) return []
  try {
    const records = JSON.parse(raw) as SyncRecord[]
    return Array.isArray(records) ? records : []
  } catch {
    return []
  }
}

function b64urlToBytes(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/")
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

function bytesToB64url(bytes: ArrayBuffer | Uint8Array): string {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  let bin = ""
  for (const b of arr) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

/**
 * Runs the browser's passkey ceremony. With a server, the challenge
 * comes from it and the credential goes back for verification. The
 * demo mints a local challenge so the ceremony itself can be tried;
 * the resulting session is still only a local marker.
 */
async function passkeyCeremony(opts: {
  email: string
  name: string
  challenge: string
  rpId?: string
  userId?: string
}): Promise<{ credentialId: string; response: unknown }> {
  if (typeof navigator === "undefined" || !("credentials" in navigator) || typeof PublicKeyCredential === "undefined")
    throw new Error("This browser does not offer passkeys. Use a sign-in link instead.")
  const credential = (await navigator.credentials.create({
    publicKey: {
      challenge: b64urlToBytes(opts.challenge) as BufferSource,
      rp: { name: "Paperlume", id: opts.rpId || location.hostname },
      user: {
        id: b64urlToBytes(opts.userId || bytesToB64url(new TextEncoder().encode(opts.email))) as BufferSource,
        name: opts.email,
        displayName: opts.name || opts.email,
      },
      pubKeyCredParams: [
        { type: "public-key", alg: -7 },
        { type: "public-key", alg: -257 },
      ],
      authenticatorSelection: { residentKey: "preferred", userVerification: "preferred" },
      timeout: 60_000,
    },
  })) as PublicKeyCredential | null
  if (!credential) throw new Error("The passkey was not created. Nothing was changed.")
  const response = credential.response as AuthenticatorAttestationResponse
  return {
    credentialId: bytesToB64url(credential.rawId),
    response: {
      clientDataJSON: bytesToB64url(response.clientDataJSON),
      attestationObject: bytesToB64url(response.attestationObject),
    },
  }
}

export const demoCloudProvider: CloudProvider = {
  id: "demo",
  name: "Built-in demo",

  async requestMagicLink(email, name) {
    const token = `${uid()}${uid()}${uid()}`
    lsSet(DEMO_TOKEN_KEY, JSON.stringify({ token, email, name, at: Date.now() }))
    // The demo cannot email anyone, so it hands back the link the email
    // would have carried, and the panel offers it as a button.
    return { demoLink: `${location.origin}${location.pathname}#/auth/${token}` }
  },

  async completeMagicLink(token) {
    const raw = lsGet(DEMO_TOKEN_KEY)
    const held = raw ? (JSON.parse(raw) as { token: string; email: string; name: string; at: number }) : null
    if (!held || held.token !== token) throw new Error("That sign-in link is not valid here. Ask for a new one.")
    if (Date.now() - held.at > 30 * 60_000) throw new Error("That sign-in link has expired. Ask for a new one.")
    lsSet(DEMO_TOKEN_KEY, "")
    const session: CloudSession = {
      provider: "demo",
      email: held.email,
      name: held.name || held.email.split("@")[0],
      token: "demo",
      since: Date.now(),
    }
    setSession(session)
    return session
  },

  async signInPasskey(email, name) {
    const challenge = bytesToB64url(crypto.getRandomValues(new Uint8Array(32)))
    await passkeyCeremony({ email, name, challenge })
    const session: CloudSession = {
      provider: "demo",
      email,
      name: name || email.split("@")[0],
      token: "demo-passkey",
      since: Date.now(),
    }
    setSession(session)
    return session
  },

  async signOut() {
    setSession(null)
  },

  pull: demoPull,

  async push(_session, records) {
    await dbPut(DEMO_RECORDS_KEY, JSON.stringify(records))
  },

  async pullComments(_session, designId) {
    const raw = await dbGet(`cloud-demo-comments:${designId}`).catch(() => null)
    if (!raw) return null
    try {
      return JSON.parse(raw) as { threads: CommentThread[]; review: ReviewState }
    } catch {
      return null
    }
  },

  async pushComments(_session, designId, threads, review) {
    await dbPut(`cloud-demo-comments:${designId}`, JSON.stringify({ threads, review }))
  },
}

async function serverJson<T>(endpoint: string, path: string, init: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${endpoint}${path}`, {
      ...init,
      headers: { "content-type": "application/json", ...(init.headers ?? {}) },
    })
  } catch {
    throw new Error("Your server could not be reached. Check the endpoint and try again.")
  }
  if (!res.ok) throw new Error(`Your server answered ${res.status}. Nothing was changed.`)
  return (await res.json()) as T
}

export function serverCloudProvider(endpoint: string): CloudProvider {
  const base = endpoint.trim().replace(/\/+$/, "")
  const auth = (session: CloudSession) => ({ authorization: `Bearer ${session.token}` })
  const toSession = (r: { token: string; email: string; name?: string }, email: string, name: string): CloudSession => {
    const session: CloudSession = {
      provider: "server",
      email: r.email || email,
      name: r.name || name || email.split("@")[0],
      token: r.token,
      since: Date.now(),
    }
    setSession(session)
    return session
  }
  return {
    id: "server",
    name: "Your server",

    async requestMagicLink(email) {
      await serverJson(base, "/auth/magic-link", { method: "POST", body: JSON.stringify({ email }) })
      return {}
    },

    async completeMagicLink(token) {
      const settings = getCloudSettings()
      const r = await serverJson<{ token: string; email: string; name?: string }>(base, "/auth/magic-link/complete", {
        method: "POST",
        body: JSON.stringify({ token }),
      })
      return toSession(r, settings.email, settings.name)
    },

    async signInPasskey(email, name) {
      const options = await serverJson<{ challenge: string; rpId?: string; userId?: string }>(base, "/auth/passkey/options", {
        method: "POST",
        body: JSON.stringify({ email }),
      })
      const credential = await passkeyCeremony({ email, name, ...options })
      const r = await serverJson<{ token: string; email: string; name?: string }>(base, "/auth/passkey/verify", {
        method: "POST",
        body: JSON.stringify({ email, credential }),
      })
      return toSession(r, email, name)
    },

    async signOut() {
      setSession(null)
    },

    async pull(session) {
      const r = await serverJson<{ records: SyncRecord[] }>(base, "/sync", { headers: auth(session) })
      return Array.isArray(r.records) ? r.records : []
    },

    async push(session, records) {
      await serverJson(base, "/sync", { method: "PUT", headers: auth(session), body: JSON.stringify({ records }) })
    },

    async pullComments(session, designId) {
      return serverJson(base, `/comments/${encodeURIComponent(designId)}`, { headers: auth(session) })
    },

    async pushComments(session, designId, threads, review) {
      await serverJson(base, `/comments/${encodeURIComponent(designId)}`, {
        method: "PUT",
        headers: auth(session),
        body: JSON.stringify({ threads, review }),
      })
    },
  }
}

/** The provider the settings pick. A server with no endpoint falls back to the demo, labelled as such. */
export function getCloudProvider(settings: CloudSettings = getCloudSettings()): CloudProvider {
  return settings.provider === "server" && settings.endpoint ? serverCloudProvider(settings.endpoint) : demoCloudProvider
}

export type SyncResult = { total: number; pulled: number; pushed: number; at: number }

/**
 * One sync round: pull the server copy, merge it with the saved
 * library register by register, write the merged library back, and
 * push the merged registers so the server converges too. The open
 * design is untouched; it joins the library when it is saved.
 */
export async function syncNow(): Promise<SyncResult> {
  const session = getSession()
  if (!session) throw new Error("Sign in first, then sync.")
  const provider = getCloudProvider()
  const lib = await readLibrary()
  const local = recordsFromDesigns(lib.designs, deviceId())
  const remote = await provider.pull(session)
  const merged = mergeRecords(local, remote)
  const designs = designsFromRecords(merged)
  const localIds = new Set(local.map((r) => r.id))
  const remoteById = new Map(remote.map((r) => [r.id, r]))
  const pulled = merged.filter((r) => r.design && !localIds.has(r.id)).length
  const pushed = merged.filter((r) => {
    const held = remoteById.get(r.id)
    return !held || held.updatedAt !== r.updatedAt || held.deviceId !== r.deviceId
  }).length
  const ok = await writeLibrary({ designs, currentId: lib.currentId })
  if (!ok) throw new Error("The merged library could not be saved in this browser.")
  await provider.push(session, merged)
  const at = Date.now()
  lsSet(LS_LAST_SYNC, String(at))
  void useLibrary.getState().load()
  return { total: designs.length, pulled, pushed, at }
}
