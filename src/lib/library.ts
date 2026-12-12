"use client"

import { create } from "zustand"
import { normalize, type Design } from "./design"
import { dbDelete, dbGet, dbPut } from "./db"

/**
 * The saved library: the designs the person has saved, in this browser.
 *
 * Nothing here runs on page load. The editor starts with a fresh default
 * design and never reads or writes this on its own. The library is read
 * when the Designs panel opens, and written only by an explicit Save, a
 * download, or a backup restore. An old save still stored in localStorage
 * moves over the first time the panel opens; a damaged save is reported,
 * never silently dropped.
 */

export const LIBRARY_KEY = "paperlume"
export const LIBRARY_VERSION = 1

export type SavedLibrary = { designs: Design[]; currentId: string | null }

/** The stored JSON is not a library at all. */
export class DamagedLibraryError extends Error {}

const isRecord = (x: unknown): x is Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x)

/** A stored value is a design if it has the fields rendering needs. */
const looksLikeDesign = (x: unknown): x is Design =>
  isRecord(x) &&
  typeof x.id === "string" &&
  typeof x.templateId === "string" &&
  isRecord(x.content) &&
  isRecord(x.style)

/**
 * Reads a stored library value. Accepts the current shape and the old
 * zustand-persist shape (`{ state: { designs, currentId }, version }`),
 * and fills in any fields an older save is missing. Throws
 * DamagedLibraryError when the JSON or the shape cannot be used.
 */
export function parseLibrary(raw: string): SavedLibrary {
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    throw new DamagedLibraryError("Your saved designs couldn't be read. The saved data looks damaged.")
  }
  const state = isRecord(data) && isRecord(data.state) ? data.state : data
  if (!isRecord(state) || !Array.isArray(state.designs) || !state.designs.every(looksLikeDesign))
    throw new DamagedLibraryError("Your saved designs couldn't be read. The saved data looks damaged.")
  if (state.currentId != null && typeof state.currentId !== "string")
    throw new DamagedLibraryError("Your saved designs couldn't be read. The saved data looks damaged.")
  return { designs: state.designs.map(normalize), currentId: (state.currentId as string | null) ?? null }
}

function lsGet(name: string): string | null {
  try {
    return localStorage.getItem(name)
  } catch {
    return null
  }
}

function lsSet(name: string, value: string): boolean {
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

/** Reads the saved library. Empty when nothing was ever saved. */
export async function readLibrary(): Promise<SavedLibrary> {
  const fromIdb = await dbGet(LIBRARY_KEY).catch(() => null)
  if (fromIdb != null) return parseLibrary(fromIdb)
  // No IndexedDB copy yet: an old localStorage save moves over, once,
  // when the person opens the Designs panel. A damaged one stays put
  // until they choose to clear it.
  const old = lsGet(LIBRARY_KEY)
  if (old == null) return { designs: [], currentId: null }
  const lib = parseLibrary(old)
  await writeLibrary(lib).catch(() => {})
  lsDelete(LIBRARY_KEY)
  return lib
}

/** Writes the whole library. False when neither store would take it. */
export async function writeLibrary(lib: SavedLibrary): Promise<boolean> {
  const raw = JSON.stringify({ version: LIBRARY_VERSION, ...lib })
  try {
    await dbPut(LIBRARY_KEY, raw)
    return true
  } catch {
    return lsSet(LIBRARY_KEY, raw)
  }
}

/** Deletes the saved library from every store. */
export async function clearLibrary(): Promise<void> {
  await dbDelete(LIBRARY_KEY).catch(() => {})
  lsDelete(LIBRARY_KEY)
}

type LibraryStore = {
  designs: Design[]
  currentId: string | null
  status: "idle" | "loading" | "ready" | "error"
  error: string | null
  /** Reads the library into the panel. Call when the Designs panel opens, and after a save or delete. */
  load: () => Promise<void>
}

/** The library the Designs panel and the storage meter show. */
export const useLibrary = create<LibraryStore>((set, get) => ({
  designs: [],
  currentId: null,
  status: "idle",
  error: null,

  load: async () => {
    if (get().status === "loading") return
    set({ status: "loading", error: null })
    try {
      const lib = await readLibrary()
      set({ designs: lib.designs, currentId: lib.currentId, status: "ready" })
    } catch (e) {
      set({ status: "error", error: e instanceof Error ? e.message : "Couldn't read your saved designs." })
    }
  },
}))
