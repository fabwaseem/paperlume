"use client"

import { useEffect, useRef, useState } from "react"
import type { Design } from "@/lib/design"
import { BASE_WIDTH, baseHeight, formatOf } from "@/lib/formats"
import { getThumb, thumbKey } from "@/lib/thumbs"
import { useInView } from "@/lib/useInView"

/**
 * A cached raster thumbnail. The image is rendered once and kept;
 * reopening a panel reuses it. Cards off screen don't render at all until
 * they come near the viewport, so a long list stays fast. While a thumbnail
 * renders, the space holds its shape with a quiet placeholder.
 */
export function Thumb({ design, width }: { design: Design; width: number }) {
  const scale = width / BASE_WIDTH
  const h = baseHeight(formatOf(design)) * scale
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const [src, setSrc] = useState<string | null>(null)
  const key = thumbKey(design, width)

  useEffect(() => {
    if (!inView) return
    let live = true
    getThumb(design, width)
      .then((url) => {
        if (live) setSrc(url)
      })
      .catch(() => {})
    return () => {
      live = false
    }
    // The key carries the whole design; the object identity must not re-fire it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, key])

  return (
    <div ref={ref} className="pointer-events-none relative overflow-hidden" style={{ width, height: h }} aria-hidden inert>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- a cached raster, not a remote image
        <img src={src} alt="" draggable={false} className="block" style={{ width, height: h }} />
      ) : (
        <div className="h-full w-full animate-pulse bg-card-2" />
      )}
    </div>
  )
}
