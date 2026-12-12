"use client"

import type { StateStorage } from "zustand/middleware"
import { dbDelete, dbGet, dbPut, idbSupported } from "./db"

/**
 * Where designs live. The store is zustand persist, which calls setItem on
 * every change and getItem once at startup, so this adapter has three jobs:
 *
 * - keep the state in IndexedDB instead of localStorage (5 MB cap),
 * - move an old localStorage save into IndexedDB the first time it is read,
 * - not block typing on a multi-megabyte write, so writes are debounced and
 *   flushed when the tab hides or closes,
 * - report when a save starts and when it lands, so the header can say so.
 *
 * When IndexedDB is missing (very old browsers, some private modes) it falls
 * back to the old localStorage behaviour instead of losing the save.
 */

/** Writes wait this long after the last change, so typing stays smooth. */
const WRITE_DELAY_MS = 250

const FULL_MESSAGE = "Autosave failed: browser storage is full. Delete a design or use smaller images."

function lsGet(name: string) {
  try {
    return localStorage.getItem(name)
  } catch {
    return null
  }
}

function lsSet(name: string, value: string) {
  try {
    localStorage.setItem(name, value)
    return true
  } catch {
    return false
  }
}

function lsDelete(name: string) {
  try {
    localStorage.removeItem(name)
  } catch {
    // A key that cannot be read cannot be removed either; ignore it.
  }
}

type Flush = () => Promise<void>
let flushCurrent: Flush = async () => {}

/** Writes any save still waiting after the debounce, now. */
export function flushPaperlumeStorage() {
  return flushCurrent()
}

/** The persist storage for the studio store. Call once, at module scope. */
export function createPaperlumeStorage({
  onError,
  onStatus,
}: {
  onError: (message: string) => void
  /** Called when a save starts and when it lands (or fails). */
  onStatus: (state: "saving" | "saved" | "error") => void
}): StateStorage {
  const useIdb = idbSupported()
  // The newest value per key, whether or not it has reached the disk yet.
  // Reads see it first, so a rehydrate right after a write is never stale.
  const pending = new Map<string, string>()
  let timer: ReturnType<typeof setTimeout> | null = null
  let writing: Promise<void> | null = null
  let flushQueued = false
  let lastError: string | null = null

  const writeOne = async (name: string, value: string): Promise<boolean> => {
    if (useIdb) {
      try {
        await dbPut(name, value)
        lastError = null
        return true
      } catch {
        // IndexedDB failed (full, blocked, gone): try localStorage instead.
      }
    }
    if (!lsSet(name, value)) {
      // Reporting the error sets studio state, which schedules another
      // save, so the same message is only reported once per failure.
      if (lastError !== FULL_MESSAGE) {
        lastError = FULL_MESSAGE
        onError(FULL_MESSAGE)
      }
      return false
    }
    lastError = null
    return true
  }

  const flush: Flush = async () => {
    if (timer != null) {
      clearTimeout(timer)
      timer = null
    }
    if (writing) {
      flushQueued = true
      return writing
    }
    const entries = [...pending]
    pending.clear()
    if (entries.length === 0) return
    writing = (async () => {
      let ok = true
      for (const [name, value] of entries) ok = (await writeOne(name, value)) && ok
      onStatus(ok ? "saved" : "error")
    })()
    try {
      await writing
    } finally {
      writing = null
      if (flushQueued) {
        flushQueued = false
        await flush()
      }
    }
  }
  flushCurrent = flush

  const schedule = () => {
    if (timer != null) clearTimeout(timer)
    timer = setTimeout(() => void flush(), WRITE_DELAY_MS)
  }

  if (typeof window !== "undefined") {
    // A tab that closes or hides takes its pending save with it.
    window.addEventListener("pagehide", () => void flush())
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") void flush()
    })
  }

  return {
    getItem: async (name) => {
      const latest = pending.get(name)
      if (latest != null) return latest
      if (!useIdb) return lsGet(name)
      const value = await dbGet(name).catch(() => null)
      if (value != null) return value
      // No IndexedDB copy yet: an old localStorage save moves over, once.
      const old = lsGet(name)
      if (old == null) return null
      try {
        await dbPut(name, old)
        lsDelete(name)
      } catch {
        // The move failed; the localStorage copy stays as the source of truth.
      }
      return old
    },

    setItem: (name, value) => {
      pending.set(name, value)
      onStatus("saving")
      schedule()
    },

    removeItem: (name) => {
      pending.delete(name)
      if (useIdb) void dbDelete(name).catch(() => {})
      lsDelete(name)
    },
  }
}
