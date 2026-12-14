/**
 * Platform previews (Stage 9, Publish): the design as each platform
 * will show it, before anything is posted. Feed chrome with the
 * caption cut where the platform cuts it, the Instagram profile grid,
 * and the story frame with its interface overlay and safe zones.
 *
 * The numbers are the platforms' published shapes: feed aspects,
 * caption fold points, and the story areas the app chrome covers.
 * They drift as platforms change their apps; the preview says
 * "close to" rather than promising pixel truth.
 */

import type { PlatformId } from "./schedule"

export type PreviewKind = "feed" | "grid" | "story"

export type PlatformPreview = {
  id: PlatformId
  /** Feed image aspect the platform crops to, width / height. */
  feedAspect: number
  /** Caption characters shown before the "more" fold. Infinity: shown whole. */
  captionFold: number
  /** Whether the platform has a story surface with an interface overlay. */
  story: boolean
  /** Whether the platform shows a profile grid of posts. */
  grid: boolean
}

export const PREVIEWS: Record<PlatformId, PlatformPreview> = {
  instagram: { id: "instagram", feedAspect: 4 / 5, captionFold: 125, story: true, grid: true },
  facebook: { id: "facebook", feedAspect: 1.91, captionFold: 477, story: true, grid: false },
  linkedin: { id: "linkedin", feedAspect: 1.91, captionFold: 210, story: false, grid: false },
  x: { id: "x", feedAspect: 16 / 9, captionFold: Number.POSITIVE_INFINITY, story: false, grid: false },
  pinterest: { id: "pinterest", feedAspect: 2 / 3, captionFold: 50, story: false, grid: true },
  tiktok: { id: "tiktok", feedAspect: 9 / 16, captionFold: 100, story: true, grid: true },
  threads: { id: "threads", feedAspect: 4 / 5, captionFold: 500, story: false, grid: false },
}

/** The caption as the feed shows it, folded where the platform folds it. */
export function foldedCaption(caption: string, id: PlatformId): { text: string; folded: boolean } {
  const fold = PREVIEWS[id].captionFold
  if (caption.length <= fold) return { text: caption, folded: false }
  const cut = caption.slice(0, fold)
  const at = cut.lastIndexOf(" ")
  return { text: (at > fold * 0.6 ? cut.slice(0, at) : cut).trimEnd(), folded: true }
}

/**
 * Story safe zones as fractions of the frame height: the top strip the
 * profile row and progress bar cover, and the bottom strip the reply
 * box and actions cover. Words under either are hard to read.
 */
export const STORY_SAFE = { top: 0.14, bottom: 0.2 }

/** Which part of a design of this aspect survives a centre crop to the feed aspect. */
export function cropKeep(designAspect: number, feedAspect: number): { width: number; height: number } {
  if (designAspect > feedAspect) return { width: feedAspect / designAspect, height: 1 }
  return { width: 1, height: designAspect / feedAspect }
}

/** A plain-words warning when the feed crop would cut a lot of the design away. */
export function cropWarning(designAspect: number, id: PlatformId): string | null {
  const keep = cropKeep(designAspect, PREVIEWS[id].feedAspect)
  const kept = Math.min(keep.width, keep.height)
  if (kept >= 0.85) return null
  const pct = Math.round((1 - kept) * 100)
  return `The ${id === "x" ? "X" : id[0].toUpperCase() + id.slice(1)} feed crops about ${pct}% of this design away. A size closer to the feed shape keeps the words safe.`
}
