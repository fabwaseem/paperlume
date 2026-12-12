"use client"

import { create } from "zustand"

/**
 * What the last autosave is doing, for the header. This lives in its own
 * store on purpose: the studio store is persisted, and persist saves on
 * every set, so reporting a save by setting studio state would start
 * another save, which would report again, forever.
 */

export type SaveState = "idle" | "saving" | "saved" | "error"

export const useSaveStatus = create<{ state: SaveState; at: number }>(() => ({
  state: "idle",
  at: 0,
}))

export function setSaveStatus(state: SaveState) {
  useSaveStatus.setState({ state, at: Date.now() })
}
