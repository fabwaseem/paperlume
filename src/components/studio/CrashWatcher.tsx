"use client"

import { useEffect } from "react"
import { recordCrash } from "@/lib/crash"
import { toast } from "@/lib/toast"

/**
 * Catches what error boundaries cannot: errors thrown outside rendering,
 * and rejected promises nobody awaited. They are written to the private
 * crash log when it is on, and the person gets one plain toast. The
 * ResizeObserver loop warning is the browser being chatty, not a crash.
 */
export function CrashWatcher() {
  useEffect(() => {
    const onError = (e: ErrorEvent) => {
      if (!e.message || e.message.includes("ResizeObserver loop")) return
      void recordCrash(e.error ?? new Error(e.message))
      toast("Something went wrong in the background. Your designs are safe.", { tone: "error", duration: 8000 })
    }
    const onRejection = (e: PromiseRejectionEvent) => {
      void recordCrash(e.reason)
      toast("Something went wrong in the background. Your designs are safe.", { tone: "error", duration: 8000 })
    }
    window.addEventListener("error", onError)
    window.addEventListener("unhandledrejection", onRejection)
    return () => {
      window.removeEventListener("error", onError)
      window.removeEventListener("unhandledrejection", onRejection)
    }
  }, [])
  return null
}
