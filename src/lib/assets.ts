"use client"

import { create } from "zustand"
import { dbGet, dbPut } from "./db"
import { uid } from "./design"
import { imageToDataUrl } from "./images"

/** An uploaded image, kept in this browser so it can be reused across designs. */
export type Asset = {
  id: string
  name: string
  /** A data URL, downscaled to 1800px on the long side. */
  src: string
  width: number
  height: number
  /** A folder id, or null for no folder. */
  folder: string | null
  favourite: boolean
  /** When it was last used, or null when it never was. */
  usedAt: number | null
  createdAt: number
}

export type AssetFolder = { id: string; name: string }

const KEY = "assets"

/** A readable name from a file name: the stem, separators turned into spaces. */
function assetName(name: string): string {
  const stem = name.replace(/\.[^.]+$/, "")
  return stem
    .replace(/["']/g, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

type AssetsState = {
  assets: Asset[]
  folders: AssetFolder[]
  loaded: boolean
  load: () => Promise<void>
  add: (file: File) => Promise<Asset>
  remove: (id: string) => void
  toggleFavourite: (id: string) => void
  moveToFolder: (id: string, folder: string | null) => void
  addFolder: (name: string) => AssetFolder
  removeFolder: (id: string) => void
  markUsed: (id: string) => void
}

function save(assets: Asset[], folders: AssetFolder[]) {
  void dbPut(KEY, JSON.stringify({ assets, folders })).catch(() => undefined)
}

export const useAssets = create<AssetsState>((set, get) => ({
  assets: [],
  folders: [],
  loaded: false,

  load: async () => {
    if (get().loaded) return
    try {
      const raw = await dbGet(KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as { assets?: Asset[]; folders?: AssetFolder[] }
        set({ assets: parsed.assets ?? [], folders: parsed.folders ?? [], loaded: true })
        return
      }
    } catch {
      // A corrupt library starts empty.
    }
    set({ loaded: true })
  },

  add: async (file) => {
    if (!file.type.startsWith("image/")) throw new Error("That file is not an image")
    const bitmap = await createImageBitmap(file)
    const ratio = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height))
    const width = Math.round(bitmap.width * ratio)
    const height = Math.round(bitmap.height * ratio)
    bitmap.close()
    const src = await imageToDataUrl(file)
    const asset: Asset = {
      id: uid(),
      name: assetName(file.name) || "Image",
      src,
      width,
      height,
      folder: null,
      favourite: false,
      usedAt: null,
      createdAt: Date.now(),
    }
    const assets = [asset, ...get().assets]
    set({ assets })
    save(assets, get().folders)
    return asset
  },

  remove: (id) => {
    const assets = get().assets.filter((a) => a.id !== id)
    set({ assets })
    save(assets, get().folders)
  },

  toggleFavourite: (id) => {
    const assets = get().assets.map((a) => (a.id === id ? { ...a, favourite: !a.favourite } : a))
    set({ assets })
    save(assets, get().folders)
  },

  moveToFolder: (id, folder) => {
    const assets = get().assets.map((a) => (a.id === id ? { ...a, folder } : a))
    set({ assets })
    save(assets, get().folders)
  },

  addFolder: (name) => {
    const folder: AssetFolder = { id: uid(), name: name.trim() || "Folder" }
    const folders = [...get().folders, folder]
    set({ folders })
    save(get().assets, folders)
    return folder
  },

  removeFolder: (id) => {
    const folders = get().folders.filter((f) => f.id !== id)
    const assets = get().assets.map((a) => (a.folder === id ? { ...a, folder: null } : a))
    set({ folders, assets })
    save(assets, folders)
  },

  markUsed: (id) => {
    const assets = get().assets.map((a) => (a.id === id ? { ...a, usedAt: Date.now() } : a))
    set({ assets })
    save(assets, get().folders)
  },
}))
