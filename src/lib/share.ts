/**
 * Share links (Stage 8, Feature 2): a design in the link itself.
 *
 * There is no server to host a shared design, so the link carries it:
 * the design JSON is deflated and base64url-encoded into the address
 * hash (`#/view/<payload>`). The hash never reaches a server, so a
 * view-only link works from any static hosting of the app, offline
 * copies included, and the design is exactly as shared — later edits
 * to the original do not change what the link shows. The trade-off is
 * length: words and layout compress well, embedded photos do not, and
 * the panel says so when a link grows past what chat apps pass around
 * reliably. With the user's own server (Feature 1) the same modes can
 * be hosted short; until then the link is the storage.
 *
 * Modes:
 * - `view`     read-only page of the design, every page of it.
 * - `copy`     "make a copy": opens the design in the editor as a new
 *              unsaved design the visitor can keep.
 * - `embed`    the design alone, sized for an iframe on a website.
 * - `template` a link to a template: opens a fresh design from it.
 * - `page`     the design published as a public page (Feature 6).
 * - `bio`      a link-in-bio page from the design (Feature 6).
 * - `print`    a printer's download page (Feature 7).
 */

import { deflateSync, inflateSync, strFromU8, strToU8 } from "fflate"
import { normalize, type Design } from "./design"

export type ShareMode = "view" | "copy" | "embed" | "template" | "page" | "bio" | "print"

export type SharePayload = {
  v: 1
  mode: ShareMode
  /** The shared design. Absent for a template link. */
  design?: Design
  /** For a template link: which template to start from. */
  templateId?: string
  /** Who shared it, when they chose to say. */
  by?: string
  /** Referral code for the opt-in "Made with Paperlume" credit line. Absent unless opted in. */
  credit?: string
  at: number
}

/** Past this, some chat and mail apps mangle the link; the panel warns instead of failing. */
export const LONG_LINK_CHARS = 30_000

function bytesToB64url(bytes: Uint8Array): string {
  let bin = ""
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function b64urlToBytes(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/")
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

export function encodeShare(payload: SharePayload): string {
  return bytesToB64url(deflateSync(strToU8(JSON.stringify(payload)), { level: 9 }))
}

export function decodeShare(encoded: string): SharePayload | null {
  try {
    const payload = JSON.parse(strFromU8(inflateSync(b64urlToBytes(encoded)))) as SharePayload
    if (!payload || payload.v !== 1 || typeof payload.mode !== "string") return null
    if (payload.design) payload.design = normalize(payload.design)
    return payload
  } catch {
    return null
  }
}

const base = () => `${location.origin}${location.pathname}`

/** A share link for this design in the given mode. */
export function shareLink(mode: Exclude<ShareMode, "template">, design: Design, by?: string, credit?: string): string {
  const payload: SharePayload = { v: 1, mode, design, by: by || undefined, credit: credit || undefined, at: Date.now() }
  return `${base()}#/${mode}/${encodeShare(payload)}`
}

/** A "make a copy" link that starts from a template instead of a design. */
export function templateLink(templateId: string, by?: string): string {
  const payload: SharePayload = { v: 1, mode: "template", templateId, by: by || undefined, at: Date.now() }
  return `${base()}#/template/${encodeShare(payload)}`
}

const SHARE_HASH = /^#\/(view|copy|embed|template|page|bio|print)\/([A-Za-z0-9_-]+)$/

/** True when the address carries a share link (checked without decoding, so the studio stays light). */
export const isShareHash = (hash: string) => SHARE_HASH.test(hash)

/** The payload the address carries, or null when it carries none or a damaged one. */
export function parseShareHash(hash: string): SharePayload | null {
  const m = hash.match(SHARE_HASH)
  if (!m) return null
  const payload = decodeShare(m[2])
  // The mode in the address wins: the same payload can be re-aimed by
  // editing one word of the link, e.g. view -> embed.
  return payload ? { ...payload, mode: m[1] as ShareMode } : null
}

/** The iframe snippet for embedding a design on a website. */
export function embedCode(design: Design, by?: string): string {
  const link = shareLink("embed", design, by)
  const title = design.name.replace(/"/g, "&quot;")
  return `<iframe src="${link}" title="${title}" width="600" height="450" style="border:0;max-width:100%" loading="lazy"></iframe>`
}
