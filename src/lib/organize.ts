/**
 * Organising the library (Stage 8, Feature 5): folders, tags, starred
 * designs, search across everything, and a trash that keeps deleted
 * designs for 30 days.
 *
 * The organisation lives on the design itself (`folder`, `tags`,
 * `starred`, `deletedAt`), so it syncs with the design, backs up with
 * it, and needs no separate index to keep in step. A trashed design
 * stays in the library with `deletedAt` set: hidden from the list,
 * restorable, and purged for good once it has been in the trash
 * 30 days. Everything here is pure; the Designs panel does the
 * reading and writing.
 */

import type { Design } from "./design"

export const TRASH_DAYS = 30
const DAY_MS = 24 * 60 * 60 * 1000

export const isTrashed = (d: Design) => d.deletedAt != null

/** The stamp a design takes into the trash. */
export const trashStamp = () => Date.now()

/** Designs still in the trash inside their 30 days, newest deletion first. */
export function trashedDesigns(designs: Design[], now = Date.now(), days = TRASH_DAYS): Design[] {
  return designs
    .filter((d) => d.deletedAt != null && now - d.deletedAt < days * DAY_MS)
    .sort((a, b) => (b.deletedAt ?? 0) - (a.deletedAt ?? 0))
}

/** The library with trash older than 30 days purged for good. */
export function purgeTrash(designs: Design[], now = Date.now(), days = TRASH_DAYS): Design[] {
  return designs.filter((d) => d.deletedAt == null || now - d.deletedAt < days * DAY_MS)
}

/** Whole days a trashed design has left before it is purged. */
export function trashDaysLeft(d: Design, now = Date.now(), days = TRASH_DAYS): number {
  if (d.deletedAt == null) return days
  return Math.max(0, days - Math.floor((now - d.deletedAt) / DAY_MS))
}

/** Folder names in use, alphabetical. */
export function foldersOf(designs: Design[]): string[] {
  return [...new Set(designs.map((d) => d.folder?.trim()).filter((f): f is string => !!f))].sort((a, b) =>
    a.localeCompare(b),
  )
}

/** Tags in use, alphabetical. */
export function tagsOf(designs: Design[]): string[] {
  return [...new Set(designs.flatMap((d) => d.tags ?? []))].sort((a, b) => a.localeCompare(b))
}

/** Cleans a tag list typed by a person: trimmed, lower-cased, de-duplicated, no empties. */
export function cleanTags(tags: string[]): string[] {
  return [...new Set(tags.map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 12)
}

export type LibraryFilter = {
  query?: string
  folder?: string | null
  tag?: string | null
  starredOnly?: boolean
}

/**
 * Search across all designs: name, template name, folder, tags, and
 * the words on the design (headline, lede, brand). Trashed designs
 * never match. Every word of the query must match somewhere.
 */
export function searchDesigns(
  designs: Design[],
  filter: LibraryFilter,
  templateName: (templateId: string) => string,
): Design[] {
  const words = (filter.query ?? "").trim().toLowerCase().split(/\s+/).filter(Boolean)
  return designs.filter((d) => {
    if (isTrashed(d)) return false
    if (filter.folder != null && (d.folder ?? "") !== filter.folder) return false
    if (filter.tag != null && !(d.tags ?? []).includes(filter.tag)) return false
    if (filter.starredOnly && !d.starred) return false
    if (words.length === 0) return true
    const haystack = [
      d.name,
      templateName(d.templateId),
      d.folder ?? "",
      ...(d.tags ?? []),
      d.content.brand.name,
      d.content.headline.lead,
      d.content.headline.accent,
      d.content.lede,
    ]
      .join(" ")
      .toLowerCase()
    return words.every((w) => haystack.includes(w))
  })
}
