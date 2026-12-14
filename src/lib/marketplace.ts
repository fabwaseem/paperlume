/**
 * The template marketplace (Stage 9, Business model): premium packs
 * from designers, with a revenue share, now that the template format
 * settled in Stage 4.
 *
 * The catalogue, the share maths and submitting a design as a listing
 * all work in this browser. Buying a pack here is a local demo: the
 * pack's templates join the picker and the sale is recorded with the
 * designer's share shown, but no money moves. Real sales, payouts and
 * a shared catalogue await the user's own server and payment provider,
 * and the panel says so. Free templates are untouched: the marketplace
 * only ever adds.
 */

import { create } from "zustand"
import { dbGet, dbPut } from "./db"
import { uid, type Design } from "./design"
import { getTemplate, registerTemplate, TEMPLATES } from "@/templates/registry"
import type { TemplateDef } from "@/templates/types"

/** The designer's cut of every sale. Paperlume keeps the rest for hosting and payments. */
export const DESIGNER_SHARE = 0.7

export type Pack = {
  id: string
  name: string
  designer: string
  blurb: string
  price: number
  templateIds: string[]
}

/**
 * Starter packs built from templates already in the catalogue, so the
 * marketplace is real to browse today. Designers' own packs join the
 * same shelf once a server carries them.
 */
export const PACKS: Pack[] = [
  {
    id: "restaurant-pro",
    name: "Restaurant Pro",
    designer: "Paperlume Studio",
    blurb: "Menus, specials and opening nights for places that feed people.",
    price: 12,
    templateIds: ["bistro", "daily-special", "menu", "brunch-menu"],
  },
  {
    id: "creator-kit",
    name: "Creator Kit",
    designer: "Paperlume Studio",
    blurb: "Video covers, channel banners and launch posts for creators.",
    price: 9,
    templateIds: ["new-video", "channel", "feature", "launch"],
  },
  {
    id: "wedding-suite",
    name: "Wedding Suite",
    designer: "Paperlume Studio",
    blurb: "Invitations and save-the-dates that match.",
    price: 14,
    templateIds: ["wedding", "save-date", "invitation", "party"],
  },
  {
    id: "fitness-pack",
    name: "Fitness Pack",
    designer: "Paperlume Studio",
    blurb: "Class schedules, gym offers and challenge posts.",
    price: 9,
    templateIds: ["class-schedule", "gym-offer", "course", "workshop"],
  },
].filter((pack) => pack.templateIds.every((id) => TEMPLATES.some((t) => t.id === id)))

export const packTemplates = (pack: Pack): TemplateDef[] => pack.templateIds.map((id) => getTemplate(id))

/** What the designer earns from one sale, and what Paperlume keeps. */
export function revenueSplit(price: number): { designer: number; paperlume: number } {
  const designer = Math.round(price * DESIGNER_SHARE * 100) / 100
  return { designer, paperlume: Math.round((price - designer) * 100) / 100 }
}

export type Listing = {
  id: string
  name: string
  designer: string
  price: number
  templateId: string
  status: "draft" | "listed"
  at: number
}

export type Sale = {
  id: string
  packId: string
  packName: string
  price: number
  designerEarns: number
  at: number
}

/** A listing is sellable when it has a name, a designer and a sane price. */
export function listingProblems(name: string, designer: string, price: number): string[] {
  const problems: string[] = []
  if (!name.trim()) problems.push("Give the pack a name.")
  if (!designer.trim()) problems.push("Say who designed it; the share is paid to that name.")
  if (!Number.isFinite(price) || price < 1 || price > 200) problems.push("Price it between $1 and $200.")
  return problems
}

const OWNED_KEY = "marketplace:owned"
const LISTINGS_KEY = "marketplace:listings"
const SALES_KEY = "marketplace:sales"

type MarketplaceState = {
  owned: string[]
  listings: Listing[]
  sales: Sale[]
  loaded: boolean
  load: () => Promise<void>
  /** Demo purchase: the pack joins the picker, the sale is recorded, no money moves. */
  buy: (pack: Pack) => Sale
  list: (design: Design, name: string, designer: string, price: number) => Listing
}

async function persist(key: string, value: unknown) {
  try {
    await dbPut(key, JSON.stringify(value))
  } catch {
    // Marketplace state that cannot persist still works for the session.
  }
}

async function read<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await dbGet(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export const useMarketplace = create<MarketplaceState>()((set, get) => ({
  owned: [],
  listings: [],
  sales: [],
  loaded: false,

  load: async () => {
    if (get().loaded) return
    const [owned, listings, sales] = await Promise.all([
      read<string[]>(OWNED_KEY, []),
      read<Listing[]>(LISTINGS_KEY, []),
      read<Sale[]>(SALES_KEY, []),
    ])
    set({ owned, listings, sales, loaded: true })
  },

  buy: (pack) => {
    const sale: Sale = {
      id: uid(),
      packId: pack.id,
      packName: pack.name,
      price: pack.price,
      designerEarns: revenueSplit(pack.price).designer,
      at: Date.now(),
    }
    const owned = get().owned.includes(pack.id) ? get().owned : [...get().owned, pack.id]
    const sales = [sale, ...get().sales]
    set({ owned, sales })
    void persist(OWNED_KEY, owned)
    void persist(SALES_KEY, sales)
    return sale
  },

  list: (design, name, designer, price) => {
    const listing: Listing = {
      id: uid(),
      name: name.trim(),
      designer: designer.trim(),
      price,
      templateId: design.templateId,
      status: "listed",
      at: Date.now(),
    }
    // The design joins the picker as a template straight away, so the
    // listing is something a buyer here can actually open.
    const base = getTemplate(design.templateId)
    registerTemplate({
      ...base,
      id: `market-${listing.id}`,
      name: listing.name,
      category: base.category,
      sampleContent: structuredClone(design.content),
    })
    const listings = [listing, ...get().listings]
    set({ listings })
    void persist(LISTINGS_KEY, listings)
    return listing
  },
}))
