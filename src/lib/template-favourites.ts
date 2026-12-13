"use client"

import { create } from "zustand"
import { dbGet, dbPut } from "./db"

/** The templates the person starred in the picker, kept in this browser. */

const KEY = "template-favourites"

type FavouritesState = {
  ids: string[]
  loaded: boolean
  load: () => Promise<void>
  toggle: (id: string) => void
  isFavourite: (id: string) => boolean
}

export const useTemplateFavourites = create<FavouritesState>((set, get) => ({
  ids: [],
  loaded: false,

  load: async () => {
    if (get().loaded) return
    try {
      const raw = await dbGet(KEY)
      const ids = raw ? (JSON.parse(raw) as unknown) : []
      set({ ids: Array.isArray(ids) ? ids.filter((x): x is string => typeof x === "string") : [], loaded: true })
    } catch {
      set({ loaded: true })
    }
  },

  toggle: (id) => {
    const ids = get().ids.includes(id) ? get().ids.filter((x) => x !== id) : [...get().ids, id]
    set({ ids })
    void dbPut(KEY, JSON.stringify(ids)).catch(() => undefined)
  },

  isFavourite: (id) => get().ids.includes(id),
}))
