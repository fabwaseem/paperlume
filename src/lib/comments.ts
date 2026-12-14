"use client"

/**
 * Comments and review (Stage 8, Feature 3).
 *
 * A comment is a thread pinned to a spot on a page — x and y as
 * percentages of the page, so the pin survives resizing, template
 * switches and export sizes. Replies hang under the thread, @mentions
 * are picked out of the text, and a thread can be resolved and
 * reopened. Beside the threads sits the review flow: request a review,
 * then approve or request changes, with who and when recorded.
 *
 * Threads are stored per design in this browser. When signed in they
 * also sync through the cloud provider (the demo keeps its copy in a
 * separate record; a user's server gets `GET`/`PUT
 * /comments/<designId>`), merging thread by thread, newest activity
 * wins — the same local-first shape as design sync. Without a server,
 * comments are local to this browser, and the panel says so.
 */

import { create } from "zustand"
import { authorName, getCloudProvider, getSession } from "./cloud"
import { dbGet, dbPut } from "./db"
import { uid } from "./design"

export type CommentReply = {
  id: string
  author: string
  body: string
  mentions: string[]
  at: number
}

export type CommentThread = {
  id: string
  designId: string
  /** Which page the pin sits on, 0-based. */
  page: number
  /** Pin position as a percentage of the page. */
  x: number
  y: number
  author: string
  body: string
  mentions: string[]
  at: number
  resolved?: boolean
  replies: CommentReply[]
}

export type ReviewStatus = "none" | "requested" | "approved" | "changes"

export type ReviewState = {
  status: ReviewStatus
  by?: string
  at?: number
  note?: string
}

/** The @names in a comment, without the @, de-duplicated. */
export function mentionsIn(body: string): string[] {
  const found = body.match(/@([\p{L}\p{N}_-]+)/gu) ?? []
  return [...new Set(found.map((m) => m.slice(1)))]
}

const commentsKey = (designId: string) => `comments:${designId}`
const reviewKey = (designId: string) => `review:${designId}`

async function readJson<T>(key: string): Promise<T | null> {
  const raw = await dbGet(key).catch(() => null)
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

const threadActivity = (t: CommentThread) => Math.max(t.at, ...t.replies.map((r) => r.at))

/** Merges two thread lists: same thread, the copy with the newest activity wins. */
export function mergeThreads(a: CommentThread[], b: CommentThread[]): CommentThread[] {
  const byId = new Map<string, CommentThread>()
  for (const t of [...a, ...b]) {
    const held = byId.get(t.id)
    if (!held || threadActivity(t) >= threadActivity(held)) byId.set(t.id, t)
  }
  return [...byId.values()].sort((x, y) => x.at - y.at)
}

type CommentsStore = {
  designId: string | null
  threads: CommentThread[]
  review: ReviewState
  /** The thread the pins and panel have picked out, if any. */
  activeId: string | null
  load: (designId: string) => Promise<void>
  add: (pin: { page: number; x: number; y: number }, body: string) => Promise<void>
  reply: (threadId: string, body: string) => Promise<void>
  setResolved: (threadId: string, resolved: boolean) => Promise<void>
  remove: (threadId: string) => Promise<void>
  setReview: (status: ReviewStatus, note?: string) => Promise<void>
  setActive: (id: string | null) => void
}

export const useComments = create<CommentsStore>((set, get) => {
  const persist = async () => {
    const { designId, threads, review } = get()
    if (!designId) return
    await dbPut(commentsKey(designId), JSON.stringify(threads)).catch(() => {})
    await dbPut(reviewKey(designId), JSON.stringify(review)).catch(() => {})
    // Signed in: the same threads go through the provider, so another
    // device (or the demo's server copy) converges on them.
    const session = getSession()
    if (session) {
      await getCloudProvider()
        .pushComments(session, designId, threads, review)
        .catch(() => {})
    }
  }

  return {
    designId: null,
    threads: [],
    review: { status: "none" },
    activeId: null,

    load: async (designId) => {
      const localThreads = (await readJson<CommentThread[]>(commentsKey(designId))) ?? []
      const localReview = (await readJson<ReviewState>(reviewKey(designId))) ?? { status: "none" as const }
      let threads = localThreads
      let review = localReview
      const session = getSession()
      if (session) {
        const remote = await getCloudProvider()
          .pullComments(session, designId)
          .catch(() => null)
        if (remote) {
          threads = mergeThreads(localThreads, remote.threads)
          if ((remote.review.at ?? 0) > (localReview.at ?? 0)) review = remote.review
        }
      }
      set({ designId, threads, review, activeId: null })
    },

    add: async (pin, body) => {
      const { designId, threads } = get()
      if (!designId || !body.trim()) return
      const thread: CommentThread = {
        id: uid(),
        designId,
        page: pin.page,
        x: Math.round(pin.x * 10) / 10,
        y: Math.round(pin.y * 10) / 10,
        author: authorName(),
        body: body.trim(),
        mentions: mentionsIn(body),
        at: Date.now(),
        replies: [],
      }
      set({ threads: [...threads, thread], activeId: thread.id })
      await persist()
    },

    reply: async (threadId, body) => {
      if (!body.trim()) return
      set({
        threads: get().threads.map((t) =>
          t.id === threadId
            ? {
                ...t,
                resolved: false,
                replies: [
                  ...t.replies,
                  { id: uid(), author: authorName(), body: body.trim(), mentions: mentionsIn(body), at: Date.now() },
                ],
              }
            : t,
        ),
      })
      await persist()
    },

    setResolved: async (threadId, resolved) => {
      set({ threads: get().threads.map((t) => (t.id === threadId ? { ...t, resolved } : t)) })
      await persist()
    },

    remove: async (threadId) => {
      set({
        threads: get().threads.filter((t) => t.id !== threadId),
        activeId: get().activeId === threadId ? null : get().activeId,
      })
      await persist()
    },

    setReview: async (status, note) => {
      set({ review: { status, by: authorName(), at: Date.now(), note: note?.trim() || undefined } })
      await persist()
    },

    setActive: (id) => set({ activeId: id }),
  }
})
