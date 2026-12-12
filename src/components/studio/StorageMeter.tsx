"use client"

import { Check, HardDrive } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { formatBytes, getStorageInfo, requestPersistence, type StorageInfo } from "@/lib/persistence"
import { useLibrary } from "@/lib/library"
import { toast } from "@/lib/toast"
import { Button } from "./ui"

/**
 * How much space the designs take, and whether the browser promises to keep
 * them. Sits in the Designs panel, where the library lives. Asks once, on
 * its own, after the library loads: browsers grant persistence on their own
 * terms (installed app, bookmarked, used often), and a "no" costs nothing.
 * The person can also ask directly with the button.
 */
export function StorageMeter() {
  const designs = useLibrary((s) => s.designs)
  const [info, setInfo] = useState<StorageInfo | null>(null)
  const [asking, setAsking] = useState(false)
  const asked = useRef(false)

  const refresh = () => {
    void getStorageInfo().then(setInfo)
  }

  useEffect(refresh, [])
  // Usage moves when designs change; re-read shortly after a save lands.
  useEffect(() => {
    const t = setTimeout(refresh, 400)
    return () => clearTimeout(t)
  }, [designs])

  useEffect(() => {
    if (info && !info.persisted && designs.length > 0 && !asked.current) {
      asked.current = true
      void requestPersistence().then((granted) => {
        if (granted) refresh()
      })
    }
  }, [info, designs.length])

  if (!info?.supported) return null
  const pct = info.quota > 0 ? Math.min(100, (info.usage / info.quota) * 100) : 0

  const ask = async () => {
    setAsking(true)
    const granted = await requestPersistence()
    setAsking(false)
    if (granted) {
      toast("Storage is persistent now", { tone: "success" })
      refresh()
    } else {
      toast("The browser said no for now. Designs are still saved here.", { tone: "error" })
    }
  }

  return (
    <section aria-label="Storage" className="mx-5 mb-1 rounded-[18px] bg-card-2/60 px-3.5 py-3">
      <div className="flex items-center gap-2 text-[12.5px] font-[650]">
        <HardDrive size={14} className="text-fg-3" aria-hidden />
        <span className="flex-1">Storage</span>
        <span className="font-mono text-[11.5px] font-normal text-fg-3">
          {formatBytes(info.usage)} of {info.quota > 0 ? formatBytes(info.quota) : "unknown"}
        </span>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-hair"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Storage used"
      >
        <div className="h-full rounded-full bg-volt" style={{ width: `${Math.max(pct, 1.5)}%` }} />
      </div>
      {info.persisted ? (
        <p className="mt-2 flex items-center gap-1.5 text-[12px] text-fg-2">
          <Check size={13} className="flex-none text-green-600" aria-hidden /> Persistent: your browser won’t clear these designs.
        </p>
      ) : (
        <div className="mt-2.5 flex items-center gap-2">
          <p className="flex-1 text-[12px] leading-[1.4] text-fg-2">The browser may clear designs if space runs low.</p>
          <Button size="sm" variant="soft" disabled={asking} onClick={ask}>
            Keep designs
          </Button>
        </div>
      )}
    </section>
  )
}
