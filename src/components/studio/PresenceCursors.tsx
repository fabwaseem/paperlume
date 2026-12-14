"use client"

import { MousePointer2 } from "lucide-react"
import { useEffect, useState } from "react"
import { pageIndexOf } from "@/lib/pages"
import { usePresence } from "@/lib/presence"
import { useCurrent } from "@/lib/store"

/**
 * Other people's cursors on the canvas (Stage 8, Feature 4): editor
 * chrome over the rendered page, positioned from the same fit box the
 * comment pins measure. Only peers on the open page show a cursor.
 */
export function PresenceCursors() {
  const design = useCurrent()
  const peers = usePresence((s) => s.peers)
  const [rect, setRect] = useState<DOMRect | null>(null)

  useEffect(() => {
    let raf = 0
    let last = ""
    const tick = () => {
      const r = document.querySelector(".desk .pl-fit")?.getBoundingClientRect() ?? null
      const key = r ? `${r.x | 0},${r.y | 0},${r.width | 0},${r.height | 0}` : ""
      if (key !== last) {
        last = key
        setRect(r)
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [])

  const page = pageIndexOf(design)
  const cursors = peers.filter((p) => p.page === page && p.x != null && p.y != null)
  if (!rect || cursors.length === 0) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-30" aria-label="Collaborator cursors">
      {cursors.map((p) => (
        <div
          key={p.id}
          className="absolute transition-[left,top] duration-100 ease-linear"
          style={{ left: rect.left + ((p.x ?? 0) / 100) * rect.width, top: rect.top + ((p.y ?? 0) / 100) * rect.height }}
        >
          <MousePointer2 size={16} style={{ color: p.color, fill: p.color }} />
          <span
            className="ml-3 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10.5px] font-[750] text-white shadow"
            style={{ background: p.color }}
          >
            {p.name}
          </span>
        </div>
      ))}
    </div>
  )
}
