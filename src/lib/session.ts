"use client"

import { dbDelete, dbGet, dbPut } from "./db"

/**
 * Crash recovery, the cheap honest version. Autosave already writes every
 * change, so a crash can only lose the last fraction of a second, and the
 * last completed save is always there. What is missing is telling the
 * person: this module leaves a small flag in IndexedDB while a tab is
 * alive, clears it on a clean exit, and reports on startup whether the
 * previous session ended cleanly, crashed, or never existed.
 *
 * The flag carries a heartbeat, so a fresh flag means another tab is alive
 * right now (not a crash), and a stale one means the last tab died without
 * saying goodbye.
 */

/** Identifies this tab for the session flag and the tab channel. */
export const tabId =
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `tab-${Math.random().toString(36).slice(2, 10)}`

const SESSION_KEY = "session:alive"
const HEARTBEAT_MS = 5_000
/** A flag older than this had no living tab behind it. */
const STALE_MS = 10_000

export type SessionCheck = "first" | "clean" | "crashed"

/**
 * Starts this tab's session and says how the previous one ended. Call once,
 * after the store has loaded. The heartbeat keeps running until the tab
 * hides or closes, which clears the flag, but only when it is still ours:
 * another tab may have taken over the flag by then.
 */
export async function beginSession(): Promise<SessionCheck> {
  let prev: { tabId: string; heartbeat: number } | null = null
  try {
    const raw = await dbGet(SESSION_KEY)
    prev = raw ? (JSON.parse(raw) as { tabId: string; heartbeat: number }) : null
  } catch {
    prev = null
  }
  const now = Date.now()
  const check: SessionCheck = prev == null ? "first" : now - prev.heartbeat < STALE_MS ? "clean" : "crashed"

  const writeFlag = () => dbPut(SESSION_KEY, JSON.stringify({ tabId, heartbeat: Date.now() })).catch(() => {})
  await writeFlag()
  const timer = setInterval(writeFlag, HEARTBEAT_MS)

  if (typeof window !== "undefined") {
    window.addEventListener("pagehide", () => {
      clearInterval(timer)
      void (async () => {
        try {
          const raw = await dbGet(SESSION_KEY)
          if (raw && (JSON.parse(raw) as { tabId: string }).tabId === tabId) await dbDelete(SESSION_KEY)
        } catch {
          // A flag that cannot be read cannot be cleared either; it goes stale on its own.
        }
      })()
    })
  }
  return check
}
