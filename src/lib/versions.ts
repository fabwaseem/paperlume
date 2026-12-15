"use client"

import { create } from "zustand"
import type { Design } from "./design"
import { dbDelete, dbGet, dbPut } from "./db"
import { normalize } from "./design"

/**
 * Version history, one design at a time. A version is a whole design as it
 * was at a moment: manual snapshots the person saves, plus automatic safety
 * snapshots taken before a template switch and before a restore, so those
 * two destructive moves can always be undone.
 *
 * Versions live in IndexedDB under their own keys, not in the store's saved
 * state: a snapshot can hold megabytes of photos, and the store writes on
 * every keystroke. Nothing here runs on the editing path.
 */

export type DesignVersion = {
  id: string
  designId: string
  name: string
  createdAt: number
  /** Automatic safety snapshots are pruned first; renamed ones are kept. */
  auto: boolean
  design: Design
}

/** At most this many versions per design. */
export const VERSION_LIMIT = 20

const keyFor = (designId: string) => `versions:${designId}`
const uid = () => Math.random().toString(36).slice(2, 10)

async function readAll(designId: string): Promise<DesignVersion[]> {
  try {
    const raw = await dbGet(keyFor(designId))
    if (!raw) return []
    const list = JSON.parse(raw) as DesignVersion[]
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

async function writeAll(designId: string, list: DesignVersion[]) {
  await dbPut(keyFor(designId), JSON.stringify(list))
}

/**
 * Drops versions past the limit: automatic ones first, oldest first, then
 * the oldest of the rest. Pure, so it can be tested without a browser.
 */
export function pruneVersions(list: DesignVersion[], limit = VERSION_LIMIT): DesignVersion[] {
  if (list.length <= limit) return list
  const byNewest = (a: DesignVersion, b: DesignVersion) => b.createdAt - a.createdAt
  const kept = [...list.filter((v) => !v.auto).sort(byNewest), ...list.filter((v) => v.auto).sort(byNewest)].slice(0, limit)
  return kept.sort(byNewest)
}

/** Every version of a design, newest first. */
export async function listVersions(designId: string): Promise<DesignVersion[]> {
  const list = await readAll(designId)
  // Versions are read raw from IndexedDB, so fill anything an older save
  // is missing (elements, style, content) before anything renders or
  // restores one: a sparse design crashes the canvas.
  return list
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((v) => ({ ...v, design: normalize(v.design) }))
}

/** Saves a snapshot and returns it. */
export async function saveVersion(design: Design, name: string, auto = false): Promise<DesignVersion> {
  const version: DesignVersion = {
    id: uid(),
    designId: design.id,
    name: name.trim() || "Untitled version",
    createdAt: Date.now(),
    auto,
    design: structuredClone(design),
  }
  await putVersion(version)
  return version
}

/** Stores a version record as-is, for the delete undo. */
export async function putVersion(version: DesignVersion): Promise<void> {
  const list = await readAll(version.designId)
  // Retention (Stage 10) sets how many versions each design keeps.
  // Read directly so this file stays light on the editing path.
  let keep = VERSION_LIMIT
  try {
    const raw = JSON.parse(localStorage.getItem("paperlume:retention") ?? "null") as { versionKeep?: number } | null
    if (raw?.versionKeep && Number.isFinite(raw.versionKeep))
      keep = Math.min(100, Math.max(1, Math.round(raw.versionKeep)))
  } catch {
    // The default stands.
  }
  await writeAll(version.designId, pruneVersions([version, ...list.filter((v) => v.id !== version.id)], keep))
}

/** Replaces a design's whole version list, for backup restore. */
export async function replaceVersions(designId: string, list: DesignVersion[]): Promise<void> {
  if (list.length === 0) {
    await dbDelete(keyFor(designId))
    return
  }
  await writeAll(designId, list)
}

export async function renameVersion(designId: string, id: string, name: string): Promise<void> {
  const list = await readAll(designId)
  const v = list.find((x) => x.id === id)
  if (!v) return
  // A renamed version is one the person cares about: it stops being pruned first.
  v.name = name.trim() || v.name
  v.auto = false
  await writeAll(designId, list)
}

/** Deletes a version and returns it, so the caller can offer an undo. */
export async function deleteVersion(designId: string, id: string): Promise<DesignVersion | null> {
  const list = await readAll(designId)
  const v = list.find((x) => x.id === id) ?? null
  if (!v) return null
  const rest = list.filter((x) => x.id !== id)
  if (rest.length === 0) await dbDelete(keyFor(designId))
  else await writeAll(designId, rest)
  return v
}

type VersionStore = {
  designId: string | null
  versions: DesignVersion[]
  load: (designId: string) => Promise<void>
  save: (design: Design, name: string, auto?: boolean) => Promise<DesignVersion | null>
  rename: (id: string, name: string) => Promise<void>
  remove: (id: string) => Promise<DesignVersion | null>
}

/**
 * The versions of the design the history panel is showing. `save` always
 * reads fresh from IndexedDB, so a template switch can snapshot even when
 * the panel never opened.
 */
export const useVersions = create<VersionStore>((set, get) => ({
  designId: null,
  versions: [],

  load: async (designId) => {
    set({ designId, versions: [] })
    set({ versions: await listVersions(designId) })
  },

  save: async (design, name, auto = false) => {
    const version = await saveVersion(design, name, auto).catch(() => null)
    if (!version) return null
    if (get().designId === design.id) set({ versions: await listVersions(design.id) })
    return version
  },

  rename: async (id, name) => {
    const { designId } = get()
    if (!designId) return
    await renameVersion(designId, id, name)
    set({ versions: await listVersions(designId) })
  },

  remove: async (id) => {
    const { designId } = get()
    if (!designId) return null
    const removed = await deleteVersion(designId, id)
    set({ versions: await listVersions(designId) })
    return removed
  },
}))
