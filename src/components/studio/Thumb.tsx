"use client"

import { memo } from "react"
import { DesignCanvas } from "@/components/DesignCanvas"
import type { Design } from "@/lib/design"
import { BASE_WIDTH, baseHeight, getFormat } from "@/lib/formats"

/** A live, scaled-down render of a design. */
export const Thumb = memo(function Thumb({ design, width }: { design: Design; width: number }) {
  const scale = width / BASE_WIDTH
  const h = baseHeight(getFormat(design.format)) * scale
  return (
    <div className="pointer-events-none relative overflow-hidden" style={{ width, height: h }} aria-hidden inert>
      <div style={{ transform: `scale(${scale})`, transformOrigin: "0 0", position: "absolute", left: 0, top: 0 }}>
        <DesignCanvas design={design} loadFonts={false} />
      </div>
    </div>
  )
})
