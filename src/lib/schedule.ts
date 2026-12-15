/**
 * Scheduling and posting (Stage 9, Publish).
 *
 * The queue, the calendar and the best posting times all work in this
 * browser with nothing connected. Posting for real needs the person's
 * own account tokens for each platform, entered in the Publish panel
 * and stored locally only, the same pattern as the AI, stock-photo and
 * cloud-drive keys. There is no Paperlume account in the middle and no
 * token in the code. Without a token the built-in demo marks a post as
 * posted in this browser and says so plainly; it never pretends a post
 * reached a platform it did not.
 *
 * A browser queue only runs while the app is open. Due posts are sent
 * when the Publish panel opens or when "Post due now" is pressed, and
 * the panel says that out loud. A hosted scheduler is a Pro service
 * (see plans.ts) and awaits the user's own server.
 */

import { create } from "zustand"
import { dbGet, dbPut } from "./db"
import { uid, type Design } from "./design"
import { emitWebhook } from "./webhooks"
import { trackUsage } from "./analytics"
import { useAllowance } from "./limits"

export type PlatformId = "instagram" | "facebook" | "linkedin" | "x" | "pinterest" | "tiktok" | "threads"

export type Platform = {
  id: PlatformId
  name: string
  /** Caption length the platform accepts; longer captions are refused there. */
  captionLimit: number
  /** What the token field asks for, in plain words. */
  tokenHint: string
  /** Best posting hours by weekday, Sunday first. Local time. */
  bestHours: number[][]
}

const weekdays = (weekday: number[], weekend: number[]) => [weekend, weekday, weekday, weekday, weekday, weekday, weekend]

export const PLATFORMS: Platform[] = [
  {
    id: "instagram",
    name: "Instagram",
    captionLimit: 2200,
    tokenHint: "Instagram access token from your Meta app",
    bestHours: weekdays([11, 13, 19], [10, 11, 20]),
  },
  {
    id: "facebook",
    name: "Facebook",
    captionLimit: 63206,
    tokenHint: "Page access token from your Meta app",
    bestHours: weekdays([9, 13, 15], [10, 12]),
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    captionLimit: 3000,
    tokenHint: "LinkedIn access token with posting permission",
    bestHours: weekdays([8, 10, 12], [10]),
  },
  {
    id: "x",
    name: "X",
    captionLimit: 280,
    tokenHint: "X access token from your developer app",
    bestHours: weekdays([9, 12, 17], [10, 11]),
  },
  {
    id: "pinterest",
    name: "Pinterest",
    captionLimit: 500,
    tokenHint: "Pinterest access token with pins:write",
    bestHours: weekdays([14, 20, 21], [11, 20]),
  },
  {
    id: "tiktok",
    name: "TikTok",
    captionLimit: 2200,
    tokenHint: "TikTok access token from your developer app",
    bestHours: weekdays([12, 18, 21], [11, 19]),
  },
  {
    id: "threads",
    name: "Threads",
    captionLimit: 500,
    tokenHint: "Threads access token from your Meta app",
    bestHours: weekdays([9, 12, 19], [10, 11]),
  },
]

export const platformOf = (id: PlatformId): Platform => PLATFORMS.find((p) => p.id === id) ?? PLATFORMS[0]

/** The next good slot for a platform at or after `from`, in local time. */
export function nextBestSlot(id: PlatformId, from: Date): Date {
  const hours = platformOf(id).bestHours
  for (let day = 0; day < 8; day++) {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + day)
    for (const hour of hours[date.getDay()]) {
      const slot = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour)
      if (slot.getTime() > from.getTime()) return slot
    }
  }
  return new Date(from.getTime() + 24 * 60 * 60 * 1000)
}

/** The good slots for a platform on one day, as Dates. */
export function bestSlotsOn(id: PlatformId, day: Date): Date[] {
  return platformOf(id).bestHours[day.getDay()].map(
    (hour) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour),
  )
}

/** A caption drafted from the design's own words. Editable before it goes anywhere. */
export function captionFor(design: Design): string {
  const c = design.content
  const lines = [
    [c.headline.lead, c.headline.accent].filter(Boolean).join(" "),
    c.lede,
    c.cta.button ? `${c.cta.button}${c.contact.website ? `: ${c.contact.website}` : ""}` : "",
  ].filter((l) => l.trim())
  return lines.join("\n\n")
}

/** Platforms whose caption limit this caption breaks, by name. */
export function overLimit(caption: string, ids: PlatformId[]): Platform[] {
  return ids.map(platformOf).filter((p) => caption.length > p.captionLimit)
}

export type PostStatus = "queued" | "posted" | "failed"

export type ScheduledPost = {
  id: string
  designId: string
  designName: string
  caption: string
  /** The design's public page link, captured when scheduled, for platforms that take a link. */
  link: string
  platforms: PlatformId[]
  /** When it should go out, epoch ms. */
  at: number
  status: PostStatus
  /** What happened, in plain words, once it has been sent. */
  note?: string
  createdAt: number
}

export const duePosts = (posts: ScheduledPost[], now: number): ScheduledPost[] =>
  posts.filter((p) => p.status === "queued" && p.at <= now).sort((a, b) => a.at - b.at)

/** The queue grouped by calendar day, soonest first, for the content calendar. */
export function groupByDay(posts: ScheduledPost[]): { day: Date; posts: ScheduledPost[] }[] {
  const map = new Map<string, { day: Date; posts: ScheduledPost[] }>()
  for (const post of [...posts].sort((a, b) => a.at - b.at)) {
    const d = new Date(post.at)
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
    if (!map.has(key)) map.set(key, { day: new Date(d.getFullYear(), d.getMonth(), d.getDate()), posts: [] })
    map.get(key)!.posts.push(post)
  }
  return [...map.values()].sort((a, b) => a.day.getTime() - b.day.getTime())
}

/* ------------------------------------------------------------------ */
/* Tokens: the person's own, stored in this browser only.            */
/* ------------------------------------------------------------------ */

const tokenKey = (id: PlatformId) => `paperlume:social-token:${id}`

export function getSocialToken(id: PlatformId): string {
  if (typeof localStorage === "undefined") return ""
  return localStorage.getItem(tokenKey(id)) ?? ""
}

export function saveSocialToken(id: PlatformId, token: string) {
  if (typeof localStorage === "undefined") return
  if (token.trim()) localStorage.setItem(tokenKey(id), token.trim())
  else localStorage.removeItem(tokenKey(id))
}

/* ------------------------------------------------------------------ */
/* Posting. The demo is local; a token posts through the platform's   */
/* own API from this browser.                                         */
/* ------------------------------------------------------------------ */

export type PostRequest = { url: string; init: RequestInit }

/**
 * The request that posts this caption to a platform with the person's
 * token. Image posting needs a hosted image address, so the design's
 * public page link rides along where the platform takes a link; the
 * platform's answer decides the outcome and is reported as it comes.
 */
export function postRequest(id: PlatformId, token: string, caption: string, link: string): PostRequest {
  const json = (body: unknown): RequestInit => ({
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })
  switch (id) {
    case "facebook":
      return {
        url: "https://graph.facebook.com/v21.0/me/feed",
        init: {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ message: caption, link, access_token: token }).toString(),
        },
      }
    case "instagram":
      return {
        url: "https://graph.facebook.com/v21.0/me/media",
        init: {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ caption, image_url: link, access_token: token }).toString(),
        },
      }
    case "threads":
      return {
        url: "https://graph.threads.net/v1.0/me/threads",
        init: {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ media_type: "TEXT", text: caption, access_token: token }).toString(),
        },
      }
    case "linkedin":
      return {
        url: "https://api.linkedin.com/v2/ugcPosts",
        init: json({
          author: "urn:li:person:me",
          lifecycleState: "PUBLISHED",
          specificContent: {
            "com.linkedin.ugc.ShareContent": {
              shareCommentary: { text: caption },
              shareMediaCategory: "NONE",
            },
          },
          visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
        }),
      }
    case "x":
      return { url: "https://api.x.com/2/tweets", init: json({ text: caption }) }
    case "pinterest":
      return {
        url: "https://api.pinterest.com/v5/pins",
        init: json({ link, title: caption.slice(0, 100), description: caption }),
      }
    case "tiktok":
      return {
        url: "https://open.tiktokapis.com/v2/post/publish/video/init/",
        init: json({
          post_info: { title: caption.slice(0, 2200), privacy_level: "PUBLIC_TO_EVERYONE" },
          source_info: { source: "PULL_FROM_URL", video_url: link },
        }),
      }
  }
}

export type PostOutcome = { platform: PlatformId; ok: boolean; note: string }

/** Sends one post to each of its platforms. No token means the demo: local, and labelled so. */
export async function sendPost(post: ScheduledPost, link: string): Promise<PostOutcome[]> {
  const outcomes: PostOutcome[] = []
  for (const id of post.platforms) {
    const token = getSocialToken(id)
    if (!token) {
      outcomes.push({
        platform: id,
        ok: true,
        note: `${platformOf(id).name}: demo only, marked posted in this browser. Add your token to post for real.`,
      })
      continue
    }
    try {
      const { url, init } = postRequest(id, token, post.caption, link)
      const res = await fetch(url, init)
      outcomes.push({
        platform: id,
        ok: res.ok,
        note: res.ok
          ? `${platformOf(id).name}: posted.`
          : `${platformOf(id).name}: refused (${res.status}). Check the token and the app's permissions.`,
      })
    } catch {
      outcomes.push({
        platform: id,
        ok: false,
        note: `${platformOf(id).name}: could not reach the platform from this browser.`,
      })
    }
  }
  return outcomes
}

/* ------------------------------------------------------------------ */
/* The queue store, persisted in IndexedDB.                           */
/* ------------------------------------------------------------------ */

const QUEUE_KEY = "schedule:queue"

type QueueState = {
  posts: ScheduledPost[]
  loaded: boolean
  load: () => Promise<void>
  add: (post: Omit<ScheduledPost, "id" | "status" | "createdAt">) => ScheduledPost
  remove: (id: string) => void
  /** Sends every due post and records what happened. Returns how many went out. */
  sendDue: (linkFor: (post: ScheduledPost) => string) => Promise<number>
  sendOne: (id: string, link: string) => Promise<void>
}

async function persist(posts: ScheduledPost[]) {
  try {
    await dbPut(QUEUE_KEY, JSON.stringify(posts))
  } catch {
    // A queue that cannot persist still works for the session.
  }
}

export const useQueue = create<QueueState>()((set, get) => ({
  posts: [],
  loaded: false,

  load: async () => {
    if (get().loaded) return
    let posts: ScheduledPost[] = []
    try {
      const raw = await dbGet(QUEUE_KEY)
      if (raw) posts = (JSON.parse(raw) as ScheduledPost[]).filter((p) => p && p.id && Array.isArray(p.platforms))
    } catch {
      posts = []
    }
    set({ posts, loaded: true })
  },

  add: (post) => {
    const full: ScheduledPost = { ...post, id: uid(), status: "queued", createdAt: Date.now() }
    const posts = [...get().posts, full]
    set({ posts })
    void persist(posts)
    return full
  },

  remove: (id) => {
    const posts = get().posts.filter((p) => p.id !== id)
    set({ posts })
    void persist(posts)
  },

  sendOne: async (id, link) => {
    const post = get().posts.find((p) => p.id === id)
    if (!post) return
    // The workspace publishing limit (Stage 10): a refusal is recorded
    // on the post with the numbers, never a silent skip.
    const refusal = useAllowance("publish")
    if (refusal) {
      const posts = get().posts.map((p) =>
        p.id === id ? { ...p, status: "failed" as PostStatus, note: refusal } : p,
      )
      set({ posts })
      void persist(posts)
      emitWebhook("post.failed", {
        designId: post.designId,
        designName: post.designName,
        platforms: post.platforms,
        caption: post.caption,
        status: "failed",
      })
      return
    }
    const outcomes = await sendPost(post, link)
    const ok = outcomes.every((o) => o.ok)
    const posts = get().posts.map((p) =>
      p.id === id ? { ...p, status: (ok ? "posted" : "failed") as PostStatus, note: outcomes.map((o) => o.note).join(" ") } : p,
    )
    set({ posts })
    void persist(posts)
    if (ok) trackUsage("post.published")
    emitWebhook(ok ? "post.posted" : "post.failed", {
      designId: post.designId,
      designName: post.designName,
      platforms: post.platforms,
      caption: post.caption,
      status: ok ? "posted" : "failed",
    })
  },

  sendDue: async (linkFor) => {
    const due = duePosts(get().posts, Date.now())
    for (const post of due) await get().sendOne(post.id, linkFor(post))
    return due.length
  },
}))
