"use client"

import { create } from "zustand"

/**
 * A load or migration failure, for the crash screen. This lives in its
 * own store on purpose: the studio store is persisted, and persist saves
 * on every set, so reporting a load failure by setting studio state
 * would save the fresh initial library over the damaged one, and trying
 * again would open a blank library instead of the same crash screen.
 */

export const useLoadError = create<{ error: unknown }>(() => ({ error: null }))

export function setLoadError(error: unknown) {
  useLoadError.setState({ error })
}
