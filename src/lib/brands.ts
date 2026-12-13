"use client"

import { create } from "zustand"
import { dbGet, dbPut } from "./db"
import { uid, type Style, type TextStyleDef } from "./design"
import { fileToLogo } from "./images"
import { paletteFromImage } from "./palette"
import { useStudio } from "./store"

/** A logo kept in the kit: SVG stays vector, raster is downscaled to 800px. */
export type BrandLogo = { id: string; name: string; src: string }

export type BrandColours = { accent: string; accent2: string; paper: string; ink: string }

export type BrandHandles = {
  website: string
  email: string
  phone: string
  instagram: string
  x: string
  youtube: string
}

export type BrandKit = {
  id: string
  name: string
  /** First logo is the primary one, used by "Apply my brand". */
  logos: BrandLogo[]
  colours: BrandColours
  headingFont: string
  bodyFont: string
  /** How the brand sounds, in the user's own words. */
  voice: string
  handles: BrandHandles
  /** When on, only this kit's colours and fonts can be used. */
  locked: boolean
  createdAt: number
}

export type BrandPrefill = {
  colours: BrandColours
  headingFont: string
  bodyFont: string
}

const KEY = "brands"

const EMPTY_HANDLES: BrandHandles = { website: "", email: "", phone: "", instagram: "", x: "", youtube: "" }

/** A readable name from a file name: the stem, separators turned into spaces. */
function logoName(name: string): string {
  const stem = name.replace(/\.[^.]+$/, "")
  return (
    stem
      .replace(/["']/g, "")
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() || "Logo"
  )
}

type BrandsState = {
  kits: BrandKit[]
  activeId: string | null
  loaded: boolean
  load: () => Promise<void>
  create: (name: string, prefill: BrandPrefill) => BrandKit
  rename: (id: string, name: string) => void
  remove: (id: string) => void
  update: (id: string, patch: Partial<Omit<BrandKit, "id" | "createdAt">>) => void
  setActive: (id: string) => void
  addLogo: (kitId: string, file: File) => Promise<BrandLogo | null>
  removeLogo: (kitId: string, logoId: string) => void
  setPrimaryLogo: (kitId: string, logoId: string) => void
  /** Takes the colours of the primary logo into the kit. Returns false when there is no logo. */
  takeLogoColours: (kitId: string) => Promise<boolean>
  /** Puts the kit on the current design: its colours and fonts, and its primary logo in the template's logo slot. One undo step. Returns false when there is no such kit. */
  applyBrand: (kitId: string) => boolean
}

function save(kits: BrandKit[], activeId: string | null) {
  void dbPut(KEY, JSON.stringify({ kits, activeId })).catch(() => undefined)
}

export const useBrands = create<BrandsState>((set, get) => ({
  kits: [],
  activeId: null,
  loaded: false,

  load: async () => {
    if (get().loaded) return
    try {
      const raw = await dbGet(KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as { kits?: BrandKit[]; activeId?: string | null }
        const kits = parsed.kits ?? []
        set({ kits, activeId: parsed.activeId ?? kits[0]?.id ?? null, loaded: true })
        return
      }
    } catch {
      // A corrupt library starts empty.
    }
    set({ loaded: true })
  },

  create: (name, prefill) => {
    const clean = name.trim() || "My brand"
    const taken = new Set(get().kits.map((k) => k.name.toLowerCase()))
    let final = clean
    for (let n = 2; taken.has(final.toLowerCase()); n++) final = `${clean} (${n})`
    const kit: BrandKit = {
      id: uid(),
      name: final,
      logos: [],
      colours: { ...prefill.colours },
      headingFont: prefill.headingFont,
      bodyFont: prefill.bodyFont,
      voice: "",
      handles: { ...EMPTY_HANDLES },
      locked: false,
      createdAt: Date.now(),
    }
    const kits = [...get().kits, kit]
    set({ kits, activeId: kit.id })
    save(kits, kit.id)
    return kit
  },

  rename: (id, name) => {
    const clean = name.trim()
    if (!clean) return
    const kits = get().kits.map((k) => (k.id === id ? { ...k, name: clean } : k))
    set({ kits })
    save(kits, get().activeId)
  },

  remove: (id) => {
    const kits = get().kits.filter((k) => k.id !== id)
    const activeId = get().activeId === id ? (kits[0]?.id ?? null) : get().activeId
    set({ kits, activeId })
    save(kits, activeId)
  },

  update: (id, patch) => {
    const kits = get().kits.map((k) => (k.id === id ? { ...k, ...patch } : k))
    set({ kits })
    save(kits, get().activeId)
  },

  setActive: (id) => {
    if (!get().kits.some((k) => k.id === id)) return
    set({ activeId: id })
    save(get().kits, id)
  },

  addLogo: async (kitId, file) => {
    let src: string
    try {
      src = await fileToLogo(file)
    } catch {
      return null
    }
    const logo: BrandLogo = { id: uid(), name: logoName(file.name), src }
    const kits = get().kits.map((k) => (k.id === kitId ? { ...k, logos: [...k.logos, logo] } : k))
    set({ kits })
    save(kits, get().activeId)
    return logo
  },

  removeLogo: (kitId, logoId) => {
    const kits = get().kits.map((k) => (k.id === kitId ? { ...k, logos: k.logos.filter((l) => l.id !== logoId) } : k))
    set({ kits })
    save(kits, get().activeId)
  },

  setPrimaryLogo: (kitId, logoId) => {
    const kits = get().kits.map((k) => {
      if (k.id !== kitId) return k
      const logo = k.logos.find((l) => l.id === logoId)
      if (!logo) return k
      return { ...k, logos: [logo, ...k.logos.filter((l) => l.id !== logoId)] }
    })
    set({ kits })
    save(kits, get().activeId)
  },

  takeLogoColours: async (kitId) => {
    const kit = get().kits.find((k) => k.id === kitId)
    const logo = kit?.logos[0]
    if (!logo) return false
    const colours = await paletteFromImage(logo.src)
    get().update(kitId, { colours: { accent: colours.accent, accent2: colours.accent2, paper: colours.paper, ink: colours.ink } })
    return true
  },

  applyBrand: (kitId) => {
    const kit = get().kits.find((k) => k.id === kitId)
    if (!kit) return false
    useStudio.getState().update((d) => {
      Object.assign(d.style, {
        accent: kit.colours.accent,
        accent2: kit.colours.accent2,
        paper: kit.colours.paper,
        ink: kit.colours.ink,
        headingFont: kit.headingFont,
        bodyFont: kit.bodyFont,
      })
      // Linked text styles follow the brand fonts.
      if (d.style.textStyles) {
        for (const [id, def] of Object.entries(d.style.textStyles)) {
          def.font = id === "h1" || id === "h2" ? kit.headingFont : kit.bodyFont
        }
      }
      d.content.brand.name = kit.name
      d.content.brand.logo = kit.logos[0]?.src ?? ""
    }, "brand:apply")
    return true
  },
}))

/** The active kit, if one is picked. */
export function useActiveKit(): BrandKit | null {
  const kits = useBrands((s) => s.kits)
  const activeId = useBrands((s) => s.activeId)
  return kits.find((k) => k.id === activeId) ?? null
}

/** The active kit when its lock is on, else null. */
export function lockedKit(): BrandKit | null {
  const { kits, activeId } = useBrands.getState()
  const kit = kits.find((k) => k.id === activeId) ?? null
  return kit?.locked ? kit : null
}

type StylePatch = Partial<Pick<Style, "accent" | "accent2" | "paper" | "ink" | "headingFont" | "bodyFont">>

/** Whether a style change keeps the design on-brand: allowed when no lock is on, or when every colour and font it sets is one of the kit's. */
export function brandAllowsStylePatch(patch: StylePatch): boolean {
  const kit = lockedKit()
  if (!kit) return true
  const colours = [kit.colours.accent, kit.colours.accent2, kit.colours.paper, kit.colours.ink].map((c) => c.toLowerCase())
  const fonts = [kit.headingFont, kit.bodyFont]
  if (patch.accent !== undefined && !colours.includes(patch.accent.toLowerCase())) return false
  if (patch.accent2 !== undefined && !colours.includes(patch.accent2.toLowerCase())) return false
  if (patch.paper !== undefined && !colours.includes(patch.paper.toLowerCase())) return false
  if (patch.ink !== undefined && !colours.includes(patch.ink.toLowerCase())) return false
  if (patch.headingFont !== undefined && !fonts.includes(patch.headingFont)) return false
  if (patch.bodyFont !== undefined && !fonts.includes(patch.bodyFont)) return false
  return true
}

/** Whether a text-style change keeps the design on-brand: its font must be one of the kit's, its colour one of the kit's. */
export function brandAllowsTextStyle(patch: Partial<TextStyleDef>): boolean {
  const kit = lockedKit()
  if (!kit) return true
  const colours = [kit.colours.accent, kit.colours.accent2, kit.colours.paper, kit.colours.ink].map((c) => c.toLowerCase())
  const fonts = [kit.headingFont, kit.bodyFont]
  if (patch.font !== undefined && !fonts.includes(patch.font)) return false
  if (patch.color !== undefined && !colours.includes(patch.color.toLowerCase())) return false
  return true
}
