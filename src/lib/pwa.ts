"use client"

import { useEffect, useState } from "react"
import { toast } from "./toast"

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }

let deferred: InstallEvent | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault()
    deferred = e as InstallEvent
    emit()
  })
  window.addEventListener("appinstalled", () => {
    deferred = null
    emit()
    toast("Paperlume is installed", { tone: "success" })
  })
}

const standalone = () =>
  typeof window !== "undefined" && (matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true)

const isIOS = () => typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent)

/** Whether the app can be installed here, and a function that starts the install. */
export function useInstall() {
  const [, force] = useState(0)
  useEffect(() => {
    const l = () => force((n) => n + 1)
    listeners.add(l)
    return () => void listeners.delete(l)
  }, [])
  const installed = standalone()
  return {
    canInstall: !installed && (!!deferred || isIOS()),
    install: async () => {
      if (deferred) {
        await deferred.prompt()
        await deferred.userChoice
        deferred = null
        emit()
      } else if (isIOS()) {
        toast("In Safari, tap Share, then “Add to Home Screen”.", { duration: 7000 })
      }
    },
  }
}

/** Registers the service worker in production and offers a reload when an update is ready. */
export function useServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return
    let reloading = false
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (reloading) return
      reloading = true
      location.reload()
    })
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((reg) => {
        const offer = (w: ServiceWorker) =>
          toast("A new version of Paperlume is ready", { duration: 15000, action: { label: "Reload", run: () => w.postMessage("skip-waiting") } })
        if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting)
        reg.addEventListener("updatefound", () => {
          const w = reg.installing
          w?.addEventListener("statechange", () => w.state === "installed" && navigator.serviceWorker.controller && offer(w))
        })
      })
      .catch(() => {})
  }, [])
}

/** True while the browser reports no connection. */
export function useOnline() {
  const [online, setOnline] = useState(true)
  useEffect(() => {
    const on = () => setOnline(navigator.onLine)
    on()
    window.addEventListener("online", on)
    window.addEventListener("offline", on)
    return () => {
      window.removeEventListener("online", on)
      window.removeEventListener("offline", on)
    }
  }, [])
  return online
}
