"use client"

/**
 * Real-time co-editing (Stage 8, Feature 4): presence, cursors, and
 * design updates between people editing the same design.
 *
 * The transport is a room per design. With the built-in demo the room
 * is a BroadcastChannel, so two tabs of this browser genuinely co-edit
 * — cursors, presence and edits included — with nothing leaving the
 * machine. With the user's own server the room is a WebSocket to
 * `{endpoint}/presence/<designId>` (http becomes ws, https becomes
 * wss, the session token rides as a query parameter), speaking the
 * same JSON messages; a relay that forwards each message to the other
 * members of the room is the whole server side. Until that server
 * exists, cross-device co-editing is awaiting it, and the panel says
 * so; the client and protocol are built and tested against the demo.
 *
 * Edits travel as whole designs stamped with a Lamport-style clock
 * (counter plus sender id): a received design applies only when its
 * stamp is newer than the last one applied or sent, so two people
 * typing at once converge on one version instead of flip-flopping,
 * and nobody's own edit echoes back over them. Finer-grained merging
 * is future work; whole-design last-writer-wins matches the sync
 * registers and is honest about what it does.
 */

import { create } from "zustand"
import { authorName, getCloudSettings, getSession } from "./cloud"
import { normalize, uid, type Design } from "./design"
import { pageIndexOf } from "./pages"
import { useStudio } from "./store"

export type Peer = {
  id: string
  name: string
  color: string
  /** Cursor as a percentage of the page, when they are on the canvas. */
  x?: number
  y?: number
  page: number
  at: number
}

type PresenceMessage =
  | { type: "hello" | "heartbeat"; id: string; name: string; color: string; page: number }
  | { type: "cursor"; id: string; name: string; color: string; x: number; y: number; page: number }
  | { type: "design"; id: string; stamp: Stamp; design: Design }
  | { type: "bye"; id: string }

export type Stamp = { counter: number; id: string }

/** True when stamp a is newer than stamp b: counter first, sender id breaks ties the same way everywhere. */
export function stampNewer(a: Stamp, b: Stamp): boolean {
  return a.counter !== b.counter ? a.counter > b.counter : a.id > b.id
}

const COLORS = ["#e11d74", "#2563eb", "#059669", "#d97706", "#7c3aed", "#0891b2", "#dc2626", "#65a30d"]
export const colorFor = (id: string) =>
  COLORS[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % COLORS.length]

/** This tab's presence identity. */
export const presenceId = `peer-${uid()}`

const STALE_MS = 12_000

type PresenceStore = {
  enabled: boolean
  designId: string | null
  peers: Peer[]
  /** Starts co-editing the open design: presence, cursors, and edits both ways. */
  start: (designId: string) => void
  stop: () => void
  sendCursor: (x: number, y: number, page: number) => void
  /** Broadcasts the open design after a local edit. Returns the stamp used. */
  sendDesign: (design: Design) => Stamp
  /** Notes a stamp this tab applied, so older arrivals are ignored. */
  noteApplied: (stamp: Stamp) => void
}

let channel: BroadcastChannel | null = null
let socket: WebSocket | null = null
let timer: ReturnType<typeof setInterval> | null = null
let unsubscribe: (() => void) | null = null
let applying = false
let sendTimer: ReturnType<typeof setTimeout> | null = null
let cursorListener: ((e: PointerEvent) => void) | null = null
let clock: Stamp = { counter: 0, id: presenceId }
let lastCursorAt = 0

export const usePresence = create<PresenceStore>((set, get) => {
  const send = (m: PresenceMessage) => {
    channel?.postMessage(m)
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(m))
  }

  const receive = (m: PresenceMessage) => {
    if (!m || m.id === presenceId) return
    const now = Date.now()
    if (m.type === "bye") {
      set({ peers: get().peers.filter((p) => p.id !== m.id) })
      return
    }
    if (m.type === "design") {
      if (stampNewer(m.stamp, clock)) {
        clock = { counter: m.stamp.counter, id: presenceId }
        applying = true
        useStudio.getState().applyRemote(normalize(m.design))
        applying = false
      }
      return
    }
    const peer: Peer = {
      id: m.id,
      name: m.name,
      color: m.color,
      page: m.page,
      at: now,
      ...(m.type === "cursor" ? { x: m.x, y: m.y } : {}),
    }
    const held = get().peers.find((p) => p.id === m.id)
    set({
      peers: [
        ...get().peers.filter((p) => p.id !== m.id && now - p.at < STALE_MS),
        { ...held, ...peer, x: peer.x ?? held?.x, y: peer.y ?? held?.y },
      ],
    })
  }

  return {
    enabled: false,
    designId: null,
    peers: [],

    start: (designId) => {
      get().stop()
      clock = { counter: 0, id: presenceId }
      const name = authorName()
      const color = colorFor(presenceId)

      if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel(`paperlume-presence:${designId}`)
        channel.onmessage = (e) => receive(e.data as PresenceMessage)
      }
      // The user's server, when one is set and signed in to, carries
      // the same room over a WebSocket for other devices.
      const settings = getCloudSettings()
      const session = getSession()
      if (settings.provider === "server" && settings.endpoint && session) {
        const wsBase = settings.endpoint.replace(/^http/, "ws")
        try {
          socket = new WebSocket(
            `${wsBase}/presence/${encodeURIComponent(designId)}?token=${encodeURIComponent(session.token)}`,
          )
          socket.onmessage = (e) => {
            try {
              receive(JSON.parse(String(e.data)) as PresenceMessage)
            } catch {
              // A malformed frame is dropped, never fatal.
            }
          }
        } catch {
          socket = null
        }
      }

      set({ enabled: true, designId, peers: [] })

      // Local edits go out, debounced so typing sends words, not keys.
      // Applying a remote design must not echo it straight back.
      unsubscribe = useStudio.subscribe((state, prev) => {
        if (applying || state.design === prev.design || state.design.id !== designId) return
        if (sendTimer) clearTimeout(sendTimer)
        sendTimer = setTimeout(() => get().sendDesign(useStudio.getState().design), 250)
      })
      // The cursor rides the same room, as a percentage of the page.
      cursorListener = (e: PointerEvent) => {
        const fit = document.querySelector(".desk .pl-fit")?.getBoundingClientRect()
        if (!fit) return
        const x = ((e.clientX - fit.left) / fit.width) * 100
        const y = ((e.clientY - fit.top) / fit.height) * 100
        if (x < 0 || x > 100 || y < 0 || y > 100) return
        get().sendCursor(x, y, pageIndexOf(useStudio.getState().design))
      }
      window.addEventListener("pointermove", cursorListener)
      send({ type: "hello", id: presenceId, name, color, page: 0 })
      timer = setInterval(() => {
        send({ type: "heartbeat", id: presenceId, name: authorName(), color, page: 0 })
        const now = Date.now()
        set({ peers: get().peers.filter((p) => now - p.at < STALE_MS) })
      }, 4_000)
    },

    stop: () => {
      if (get().enabled) send({ type: "bye", id: presenceId })
      channel?.close()
      channel = null
      socket?.close()
      socket = null
      if (timer) clearInterval(timer)
      timer = null
      unsubscribe?.()
      unsubscribe = null
      if (sendTimer) clearTimeout(sendTimer)
      sendTimer = null
      if (cursorListener) window.removeEventListener("pointermove", cursorListener)
      cursorListener = null
      set({ enabled: false, designId: null, peers: [] })
    },

    sendCursor: (x, y, page) => {
      if (!get().enabled) return
      const now = Date.now()
      if (now - lastCursorAt < 50) return
      lastCursorAt = now
      send({
        type: "cursor",
        id: presenceId,
        name: authorName(),
        color: colorFor(presenceId),
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
        page,
      })
    },

    sendDesign: (design) => {
      clock = { counter: clock.counter + 1, id: presenceId }
      if (get().enabled) send({ type: "design", id: presenceId, stamp: clock, design })
      return clock
    },

    noteApplied: (stamp) => {
      if (stamp.counter > clock.counter) clock = { counter: stamp.counter, id: presenceId }
    },
  }
})
