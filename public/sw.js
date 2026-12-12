/*
 * Paperlume service worker. The editor is one static page and every design
 * lives in localStorage, so once the shell is cached the app works offline.
 *
 * - Pages: network first, falling back to the cached shell.
 * - Hashed build assets: cache first (their names change when they change).
 * - Google Fonts: stylesheets stale-while-revalidate, font files cache first.
 */
const VERSION = "v1"
const SHELL = `paperlume-shell-${VERSION}`
const RUNTIME = `paperlume-runtime-${VERSION}`
const FONTS = "paperlume-fonts"
const PRECACHE = ["/", "/manifest.webmanifest", "/icon.svg", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/apple-touch-icon.png"]

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL)
      await cache.addAll(PRECACHE)
      // Also cache the scripts and styles the shell page loads, so the first offline visit works.
      const html = await (await cache.match("/")).text()
      const assets = [...new Set([...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map((m) => m[1]))]
      await Promise.all(assets.map((a) => cache.add(a).catch(() => {})))
      // The first install has nothing to replace, so take over straight away.
      if (!self.registration.active) await self.skipWaiting()
    })(),
  )
})

self.addEventListener("message", (event) => {
  if (event.data === "skip-waiting") self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([SHELL, RUNTIME, FONTS])
      for (const key of await caches.keys()) if (!keep.has(key)) await caches.delete(key)
      await self.clients.claim()
    })(),
  )
})

const cacheFirst = async (req, name) => {
  const hit = await caches.match(req)
  if (hit) return hit
  const res = await fetch(req)
  if (res.ok || res.type === "opaque") (await caches.open(name)).put(req, res.clone())
  return res
}

const staleWhileRevalidate = async (req, name) => {
  const cache = await caches.open(name)
  const hit = await cache.match(req)
  const fresh = fetch(req)
    .then((res) => {
      if (res.ok) cache.put(req, res.clone())
      return res
    })
    .catch(() => hit)
  return hit || fresh
}

self.addEventListener("fetch", (event) => {
  const req = event.request
  if (req.method !== "GET") return
  const url = new URL(req.url)

  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req)
          if (res.ok && url.pathname === "/") (await caches.open(SHELL)).put("/", res.clone())
          return res
        } catch {
          return (await caches.match(req)) || (await caches.match("/"))
        }
      })(),
    )
    return
  }

  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith("/_next/static/")) event.respondWith(cacheFirst(req, RUNTIME))
    else if (!url.pathname.startsWith("/_next/") && !url.search.includes("_rsc")) event.respondWith(staleWhileRevalidate(req, RUNTIME))
    return
  }

  if (url.hostname === "fonts.googleapis.com") event.respondWith(staleWhileRevalidate(req, FONTS))
  else if (url.hostname === "fonts.gstatic.com") event.respondWith(cacheFirst(req, FONTS))
})
