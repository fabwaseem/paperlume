"use client"

import { create } from "zustand"

/**
 * Two tabs, one library. Saving writes the library as a whole, so edits in
 * two tabs overwrite each other and the last save wins, even when the tabs
 * are editing different designs. There is no merge here: this module only
 * notices, over a BroadcastChannel, that another tab is alive and what it
 * has open, so the studio can warn before work is lost. Version history is
 * the safety net underneath.
 *
 * A tab that crashes never sends its goodbye, so entries go stale and are
 * dropped when no heartbeat arrives for a while.
 */

/** Identifies this tab on the tab channel. */
export const tabId =
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `tab-${Math.random().toString(36).slice(2, 10)}`

const CHANNEL = "paperlume"
const HEARTBEAT_MS = 5_000
/** A tab unheard from for this long is treated as gone. */
const STALE_MS = 12_000

type TabMessage =
  | { type: "editing"; tabId: string; designId: string }
  | { type: "heartbeat"; tabId: string; designId: string }
  | { type: "closed"; tabId: string }

export type OtherTab = { tabId: string; designId: string; lastSeen: number }

type TabsStore = {
  others: OtherTab[]
  start: (designId: string) => void
  setDesign: (designId: string) => void
  stop: () => void
}

let channel: BroadcastChannel | null = null
let myDesignId: string | null = null
let timer: ReturnType<typeof setInterval> | null = null
let onHide: (() => void) | null = null

const prune = (list: OtherTab[], now = Date.now()) => list.filter((o) => now - o.lastSeen < STALE_MS)

export const useTabs = create<TabsStore>((set, get) => ({
  others: [],

  start: (designId) => {
    if (channel || typeof BroadcastChannel === "undefined") return
    myDesignId = designId
    channel = new BroadcastChannel(CHANNEL)
    channel.onmessage = (e) => {
      const m = e.data as TabMessage
      if (!m || m.tabId === tabId) return
      const now = Date.now()
      if (m.type === "closed") {
        set({ others: get().others.filter((o) => o.tabId !== m.tabId) })
        return
      }
      const rest = get().others.filter((o) => o.tabId !== m.tabId)
      set({ others: prune([...rest, { tabId: m.tabId, designId: m.designId, lastSeen: now }], now) })
    }
    const beat = () => {
      if (myDesignId == null) return
      channel?.postMessage({ type: "heartbeat", tabId, designId: myDesignId } satisfies TabMessage)
    }
    channel.postMessage({ type: "editing", tabId, designId } satisfies TabMessage)
    timer = setInterval(() => {
      beat()
      set({ others: prune(get().others) })
    }, HEARTBEAT_MS)
    // React's unmount cleanup does not run when a page just closes, so say
    // goodbye here too. postMessage is synchronous, so it gets out in time.
    onHide = () => get().stop()
    if (typeof window !== "undefined") window.addEventListener("pagehide", onHide)
  },

  setDesign: (designId) => {
    myDesignId = designId
    channel?.postMessage({ type: "editing", tabId, designId } satisfies TabMessage)
  },

  stop: () => {
    if (timer != null) {
      clearInterval(timer)
      timer = null
    }
    if (onHide && typeof window !== "undefined") {
      window.removeEventListener("pagehide", onHide)
      onHide = null
    }
    if (channel) {
      try {
        channel.postMessage({ type: "closed", tabId } satisfies TabMessage)
      } catch {
        // The channel is already gone; nothing to say goodbye on.
      }
      channel.close()
      channel = null
    }
    myDesignId = null
    set({ others: [] })
  },
}))
