"use client"

import { create } from "zustand"
import { dbGet, dbPut } from "./db"
import { registerFontDef, type FontDef } from "./fonts"
import { uid } from "./design"

/** A font the user uploaded, stored as a data URL in the browser. */
export type CustomFont = {
  id: string
  family: string
  dataUrl: string
  format: "woff2" | "woff" | "ttf" | "otf"
}

const MAX_FONT_BYTES = 2 * 1024 * 1024

/** A readable family name from a file name: the stem, separators turned into spaces. */
export function familyNameFromFile(name: string): string {
  const stem = name.replace(/\.[^.]+$/, "")
  return stem
    .replace(/["']/g, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function extOf(name: string): CustomFont["format"] | null {
  const ext = name.split(".").pop()?.toLowerCase()
  return ext === "woff2" || ext === "woff" || ext === "ttf" || ext === "otf" ? ext : null
}

const faces = new Map<string, FontFace>()

function defOfCustom(f: CustomFont): FontDef {
  return { id: `custom:${f.id}`, family: f.family, category: "Custom", axes: "wght@400", weights: [400], local: true }
}

/** Registers an uploaded font with the browser, so its family renders. Throws when the file is not a readable font. */
async function registerCustom(f: CustomFont) {
  const face = new FontFace(f.family, `url(${f.dataUrl})`)
  await face.load()
  document.fonts.add(face)
  faces.set(f.id, face)
  registerFontDef(defOfCustom(f))
}

type FontLibrary = {
  /** Uploaded fonts. */
  custom: CustomFont[]
  /** Google fonts picked from the browser. */
  dynamic: FontDef[]
  loaded: boolean
  /** Reads the saved fonts and registers them. Safe to call twice. */
  load: () => Promise<void>
  /** Uploads a font file: validates it, registers it, saves it. */
  addCustom: (file: File) => Promise<{ ok: true; font: CustomFont } | { ok: false; error: string }>
  removeCustom: (id: string) => Promise<void>
  /** Registers a Google font picked from the browser and saves it. */
  addDynamic: (def: FontDef) => Promise<void>
}

export const useFontLibrary = create<FontLibrary>()((set, get) => ({
  custom: [],
  dynamic: [],
  loaded: false,

  load: async () => {
    if (get().loaded) return
    const [customRaw, dynamicRaw] = await Promise.all([dbGet("custom-fonts"), dbGet("dynamic-fonts")])
    const custom: CustomFont[] = customRaw ? (JSON.parse(customRaw) as CustomFont[]) : []
    const dynamic: FontDef[] = dynamicRaw ? (JSON.parse(dynamicRaw) as FontDef[]) : []
    for (const f of custom) {
      try {
        await registerCustom(f)
      } catch {
        // A damaged upload stays listed; the picker falls back to the design font.
      }
    }
    for (const d of dynamic) registerFontDef(d)
    set({ custom, dynamic, loaded: true })
  },

  addCustom: async (file) => {
    const ext = extOf(file.name)
    if (!ext) return { ok: false, error: "That is not a font file. Use a woff2, woff, ttf or otf file." }
    if (file.size > MAX_FONT_BYTES) return { ok: false, error: "That font is over 2 MB. Try a woff2, which is usually much smaller." }
    const family = familyNameFromFile(file.name)
    if (!family) return { ok: false, error: "That file has no usable name." }
    const existing = get().custom.find((f) => f.family.toLowerCase() === family.toLowerCase())
    if (existing) return { ok: true, font: existing }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const r = new FileReader()
      r.onload = () => resolve(String(r.result))
      r.onerror = () => reject(new Error("Couldn't read that file"))
      r.readAsDataURL(file)
    })
    const font: CustomFont = { id: `cf-${uid()}`, family, dataUrl, format: ext }
    try {
      await registerCustom(font)
    } catch {
      return { ok: false, error: "That file could not be read as a font." }
    }
    const custom = [...get().custom, font]
    await dbPut("custom-fonts", JSON.stringify(custom))
    set({ custom })
    return { ok: true, font }
  },

  removeCustom: async (id) => {
    const face = faces.get(id)
    if (face) {
      document.fonts.delete(face)
      faces.delete(id)
    }
    const custom = get().custom.filter((f) => f.id !== id)
    await dbPut("custom-fonts", JSON.stringify(custom))
    set({ custom })
  },

  addDynamic: async (def) => {
    registerFontDef(def)
    if (get().dynamic.some((d) => d.id === def.id)) return
    const dynamic = [...get().dynamic, def]
    await dbPut("dynamic-fonts", JSON.stringify(dynamic))
    set({ dynamic })
  },
}))
