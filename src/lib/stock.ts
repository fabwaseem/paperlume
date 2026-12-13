/**
 * Stock photo search through the Unsplash and Pexels APIs, free with
 * attribution. There is no key in the app: the user enters their own
 * free key, which is stored in this browser only (localStorage) and
 * sent only to the provider it belongs to. Nothing is hardcoded and
 * no key is ever invented.
 */

export type StockSource = "unsplash" | "pexels"

export type StockPhoto = {
  id: string
  source: StockSource
  /** Small image for the results grid. */
  thumb: string
  /** The size to download for the design. */
  full: string
  alt: string
  photographer: string
  photographerUrl: string
  sourceUrl: string
  /** The credit line, saved with the photo. */
  attribution: string
}

const UNSPLASH_API = "https://api.unsplash.com/search/photos"
const PEXELS_API = "https://api.pexels.com/v1/search"

export const STOCK_SOURCES: { id: StockSource; name: string; keyUrl: string }[] = [
  { id: "unsplash", name: "Unsplash", keyUrl: "https://unsplash.com/developers" },
  { id: "pexels", name: "Pexels", keyUrl: "https://www.pexels.com/api/" },
]

/** The user's key for a provider, from this browser only. */
export function getStockKey(source: StockSource): string | null {
  if (typeof localStorage === "undefined") return null
  return localStorage.getItem(`stock-${source}-key`)
}

export function setStockKey(source: StockSource, key: string): void {
  if (typeof localStorage === "undefined") return
  if (key) localStorage.setItem(`stock-${source}-key`, key)
  else localStorage.removeItem(`stock-${source}-key`)
}

export async function searchStock(source: StockSource, query: string, key: string): Promise<StockPhoto[]> {
  return source === "unsplash" ? searchUnsplash(query, key) : searchPexels(query, key)
}

async function searchUnsplash(query: string, key: string): Promise<StockPhoto[]> {
  const res = await fetch(`${UNSPLASH_API}?query=${encodeURIComponent(query)}&per_page=12`, {
    headers: { Authorization: `Client-ID ${key}` },
  })
  if (res.status === 401 || res.status === 403) throw new Error("That Unsplash key was rejected. Check it and try again.")
  if (!res.ok) throw new Error(`Unsplash answered ${res.status}`)
  const json = await res.json()
  return (json.results ?? []).map(parseUnsplashPhoto)
}

async function searchPexels(query: string, key: string): Promise<StockPhoto[]> {
  const res = await fetch(`${PEXELS_API}?query=${encodeURIComponent(query)}&per_page=12`, {
    headers: { Authorization: key },
  })
  if (res.status === 401 || res.status === 403) throw new Error("That Pexels key was rejected. Check it and try again.")
  if (!res.ok) throw new Error(`Pexels answered ${res.status}`)
  const json = await res.json()
  return (json.photos ?? []).map(parsePexelsPhoto)
}

/** An Unsplash search result to the shape the panel shows. */
export function parseUnsplashPhoto(p: {
  id: string
  urls: { thumb: string; regular: string }
  alt_description?: string | null
  description?: string | null
  user: { name: string; links: { html: string } }
  links: { html: string }
}): StockPhoto {
  return {
    id: p.id,
    source: "unsplash",
    thumb: p.urls.thumb,
    full: p.urls.regular,
    alt: p.alt_description ?? p.description ?? "",
    photographer: p.user.name,
    photographerUrl: p.user.links.html,
    sourceUrl: p.links.html,
    attribution: `Photo by ${p.user.name} on Unsplash`,
  }
}

/** A Pexels search result to the shape the panel shows. */
export function parsePexelsPhoto(p: {
  id: number
  src: { tiny: string; large: string }
  alt?: string | null
  photographer: string
  photographer_url: string
  url: string
}): StockPhoto {
  return {
    id: String(p.id),
    source: "pexels",
    thumb: p.src.tiny,
    full: p.src.large,
    alt: p.alt ?? "",
    photographer: p.photographer,
    photographerUrl: p.photographer_url,
    sourceUrl: p.url,
    attribution: `Photo by ${p.photographer} on Pexels`,
  }
}
