"use client"

import { useState } from "react"
import { copyDebugReport } from "@/lib/crash"
import { CrashLog } from "./CrashLog"
import { Button } from "./ui"

/**
 * What shows when the editor crashes: plain words, a way back, and the
 * debug info to copy. Used by the route error boundary and by the
 * couldn't-load state; the root layout has its own minimal copy.
 */
export function ErrorFallback({ error, componentStack, onRetry }: { error: unknown; componentStack?: string; onRetry: () => void }) {
  // The app's Toaster unmounts with the crashed tree, so feedback lives here.
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await copyDebugReport(error, componentStack)
      setCopied(true)
      setTimeout(() => setCopied(false), 4000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-bg px-4 py-10">
      <div className="w-full max-w-[480px] rounded-[28px] bg-card p-6 shadow-pop ring-1 ring-hair sm:p-7">
        <h1 className="text-[21px] font-[750] tracking-[-0.02em]">Something went wrong</h1>
        <p className="mt-2 text-[14px] leading-[1.55] text-fg-2">
          The editor hit a problem it couldn’t get past. Your saved designs are still in this browser; the crash itself doesn’t
          delete anything.
        </p>
        <p className="mt-2 text-[14px] leading-[1.55] text-fg-2">
          If trying again shows this straight away, the saved data itself may be damaged. Copy the debug info first, then reload.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="volt" onClick={onRetry}>
            Try again
          </Button>
          <Button variant="soft" onClick={() => location.reload()}>
            Reload the page
          </Button>
          <Button variant="soft" onClick={() => void copy()}>
            {copied ? "Debug info copied" : "Copy debug info"}
          </Button>
        </div>
        <p className="mt-4 text-[12px] leading-[1.5] text-fg-3">
          The debug info has the error, the app version, and your browser. It has no designs, no words from your designs, and
          nothing about you. Nothing leaves this browser unless you paste it somewhere.
        </p>
        <div className="mt-5 border-t border-hair pt-4">
          <CrashLog current={{ error, componentStack }} />
        </div>
      </div>
    </div>
  )
}
