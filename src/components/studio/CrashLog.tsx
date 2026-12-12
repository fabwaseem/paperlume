"use client"

import { useEffect, useState } from "react"
import { clearCrashes, isCrashLogEnabled, listCrashes, recordCrash, reportFromRecord, setCrashLogEnabled, type CrashRecord } from "@/lib/crash"
import { ago } from "@/lib/time"
import { Button, Switch } from "./ui"

/**
 * The private crash log: an opt-in switch and the recent crashes kept on
 * this device, each with its own copy button. When `current` is given (the
 * crash on screen right now), turning the log on saves that crash too.
 */
export function CrashLog({ current }: { current?: { error: unknown; componentStack?: string } }) {
  const [enabled, setEnabled] = useState(false)
  const [crashes, setCrashes] = useState<CrashRecord[]>([])
  // The log also renders inside the crash screen, where the app's Toaster
  // is gone, so copy feedback lives on the button itself.
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      setEnabled(await isCrashLogEnabled())
      setCrashes(await listCrashes())
    })()
  }, [])

  const toggle = async (on: boolean) => {
    await setCrashLogEnabled(on)
    setEnabled(on)
    if (on && current) await recordCrash(current.error, current.componentStack)
    setCrashes(await listCrashes())
  }

  const copyOne = async (c: CrashRecord) => {
    try {
      await navigator.clipboard.writeText(reportFromRecord(c))
      setCopiedId(c.id)
      setTimeout(() => setCopiedId((id) => (id === c.id ? null : id)), 4000)
    } catch {
      setCopiedId(null)
    }
  }

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[13.5px] font-[650]">Keep a private crash log</p>
          <p className="text-[12px] leading-[1.45] text-fg-3">Recent crashes stay on this device, up to five. Nothing is sent anywhere.</p>
        </div>
        <Switch checked={enabled} onChange={(v) => void toggle(v)} label="Keep a private crash log" />
      </div>
      {crashes.length > 0 && (
        <div className="grid gap-2">
          {crashes.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-2 rounded-[14px] bg-card-2/60 px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-[600]">
                  {c.name}: {c.message}
                </p>
                <p className="text-[11.5px] text-fg-3">{ago(c.at)}</p>
              </div>
              <Button size="sm" variant="soft" onClick={() => void copyOne(c)}>
                {copiedId === c.id ? "Copied" : "Copy"}
              </Button>
            </div>
          ))}
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                void clearCrashes().then(async () => {
                  setCrashes(await listCrashes())
                })
              }
            >
              Clear the log
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
