"use client"

import { MessageCircle } from "lucide-react"
import { useEffect, useState } from "react"
import { useComments } from "@/lib/comments"
import { pageIndexOf } from "@/lib/pages"
import { useCurrent } from "@/lib/store"
import { cx } from "./ui"

/**
 * Comment pins on the canvas (Stage 8, Feature 3): editor chrome, never
 * part of the design. Pins sit fixed over the rendered page, positioned
 * from the same fit box the handles measure, so they track zoom, scroll
 * and letterboxing. Only the open page's pins show.
 */
export function CommentPins({ onPick }: { onPick: () => void }) {
  const design = useCurrent()
  const loadedId = useComments((s) => s.designId)
  const allThreads = useComments((s) => s.threads)
  const threads = loadedId === design.id ? allThreads : []
  const activeId = useComments((s) => s.activeId)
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
  const pins = threads.filter((t) => t.page === page)
  if (!rect || pins.length === 0) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-30" aria-label="Comment pins">
      {pins.map((t, i) => (
        <button
          key={t.id}
          type="button"
          title={`${t.author}: ${t.body}`}
          aria-label={`Comment ${i + 1} by ${t.author}${t.resolved ? ", resolved" : ""}`}
          onClick={() => {
            useComments.getState().setActive(t.id)
            onPick()
          }}
          className={cx(
            "press pointer-events-auto absolute grid size-7 -translate-x-1/2 -translate-y-full place-items-center rounded-full rounded-bl-[4px] text-[11px] font-[800] shadow-[0_4px_14px_rgb(0_0_0/0.35)] ring-2 ring-bg",
            t.resolved
              ? "bg-card-2 text-fg-3"
              : activeId === t.id
                ? "bg-volt text-black"
                : "bg-fg text-bg",
          )}
          style={{ left: rect.left + (t.x / 100) * rect.width, top: rect.top + (t.y / 100) * rect.height }}
        >
          {t.resolved ? <MessageCircle size={13} /> : i + 1}
        </button>
      ))}
    </div>
  )
}
