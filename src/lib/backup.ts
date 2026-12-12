"use client"

import type { Design } from "./design"
import { listVersions, replaceVersions, type DesignVersion } from "./versions"
import { APP_VERSION } from "./version"

/**
 * A full backup is one JSON file: every design, with its photos, plus the
 * version history of each design. Restoring replaces the whole library, so
 * the UI asks first. The file is plain JSON, so a backup from an older
 * version still restores: missing fields are filled in on the way back.
 */

export const BACKUP_KIND = "paperlume-backup"
export const BACKUP_VERSION = 1

export type BackupFile = {
  kind: typeof BACKUP_KIND
  version: typeof BACKUP_VERSION
  appVersion: string
  exportedAt: number
  currentId: string | null
  designs: Design[]
  versions: Record<string, DesignVersion[]>
}

export function buildBackup(designs: Design[], currentId: string | null, versions: Record<string, DesignVersion[]>): BackupFile {
  return {
    kind: BACKUP_KIND,
    version: BACKUP_VERSION,
    appVersion: APP_VERSION,
    exportedAt: Date.now(),
    currentId,
    designs,
    versions,
  }
}

/** Every version list, keyed by design id, for the backup file. */
export async function readAllVersions(designs: Design[]): Promise<Record<string, DesignVersion[]>> {
  const out: Record<string, DesignVersion[]> = {}
  for (const d of designs) {
    const list = await listVersions(d.id)
    if (list.length > 0) out[d.id] = list
  }
  return out
}

export function totalVersions(backup: BackupFile): number {
  return Object.values(backup.versions).reduce((n, list) => n + list.length, 0)
}

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x)

const looksLikeDesign = (x: unknown): x is Design =>
  isRecord(x) && typeof x.id === "string" && typeof x.templateId === "string" && isRecord(x.content) && isRecord(x.style)

const looksLikeVersion = (x: unknown): x is DesignVersion =>
  isRecord(x) && typeof x.id === "string" && typeof x.designId === "string" && typeof x.name === "string" && looksLikeDesign(x.design)

/**
 * Checks a parsed file before anything is replaced. Returns the reason it
 * cannot be used, in plain words, rather than throwing.
 */
export function validateBackup(data: unknown): { ok: true; backup: BackupFile } | { ok: false; error: string } {
  if (!isRecord(data)) return { ok: false, error: "That file isn’t a Paperlume backup." }
  if (data.kind !== BACKUP_KIND) return { ok: false, error: "That file isn’t a Paperlume backup." }
  if (typeof data.version !== "number") return { ok: false, error: "That backup file is damaged." }
  if (data.version > BACKUP_VERSION)
    return { ok: false, error: "That backup was made by a newer version of Paperlume. Update the app and try again." }
  if (!Array.isArray(data.designs) || !data.designs.every(looksLikeDesign))
    return { ok: false, error: "That backup file is damaged." }
  if (!isRecord(data.versions) || !Object.values(data.versions).every((list) => Array.isArray(list) && list.every(looksLikeVersion)))
    return { ok: false, error: "That backup file is damaged." }
  if (data.currentId != null && typeof data.currentId !== "string") return { ok: false, error: "That backup file is damaged." }
  return { ok: true, backup: data as unknown as BackupFile }
}

/** Writes the backup's version lists into IndexedDB. Designs go through the store. */
export async function writeBackupVersions(backup: BackupFile): Promise<void> {
  for (const [designId, list] of Object.entries(backup.versions)) {
    await replaceVersions(designId, list)
  }
}

/** The suggested file name for a backup made now. */
export function backupFileName(now = new Date()): string {
  return `paperlume-backup-${now.toISOString().slice(0, 10)}.json`
}
