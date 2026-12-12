/**
 * Safe zones: the part of a page a platform leaves visible under its
 * own interface. The insets are fractions of the page, measured from
 * the platform's own canvas: a 9:16 story hides the top under its
 * header and the bottom under its reply bar, TikTok and Shorts add a
 * rail of buttons on the right, a YouTube thumbnail hides the
 * bottom-right corner under its duration badge, and Instagram crops
 * a 4:5 feed post to a square in the profile grid. A zone only
 * applies to its own aspect, so the picker only offers the ones that
 * fit the design's size.
 */

export type SafeZone = {
  id: string
  platform: string
  label: string
  /** Width over height this overlay is drawn for. */
  aspect: number
  /** The fractions of the page the platform's interface covers. */
  inset: { top: number; right: number; bottom: number; left: number }
  /** A badge the platform draws on the page, as fractions of the page from the bottom-right. */
  badge?: { right: number; bottom: number; w: number; h: number }
}

export const SAFE_ZONES: SafeZone[] = [
  {
    id: "ig-story",
    platform: "Instagram",
    label: "Instagram Story",
    aspect: 9 / 16,
    inset: { top: 0.13, right: 0.05, bottom: 0.17, left: 0.05 },
  },
  {
    id: "tiktok",
    platform: "TikTok",
    label: "TikTok",
    aspect: 9 / 16,
    inset: { top: 0.06, right: 0.17, bottom: 0.25, left: 0.02 },
  },
  {
    id: "yt-shorts",
    platform: "YouTube",
    label: "YouTube Shorts",
    aspect: 9 / 16,
    inset: { top: 0.05, right: 0.15, bottom: 0.22, left: 0.03 },
  },
  {
    id: "yt-thumb",
    platform: "YouTube",
    label: "YouTube thumbnail",
    aspect: 16 / 9,
    inset: { top: 0.05, right: 0.04, bottom: 0.1, left: 0.04 },
    badge: { right: 0.02, bottom: 0.03, w: 0.12, h: 0.09 },
  },
  {
    id: "ig-grid",
    platform: "Instagram",
    label: "Instagram grid (1:1 crop)",
    aspect: 4 / 5,
    inset: { top: 0.1, right: 0, bottom: 0.1, left: 0 },
  },
]

/** The zones whose aspect matches the design's format. */
export function zonesForAspect(aspect: number): SafeZone[] {
  return SAFE_ZONES.filter((z) => Math.abs(z.aspect - aspect) < 0.06)
}
