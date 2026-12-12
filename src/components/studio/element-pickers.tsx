"use client"

import { useId } from "react"
import type { IconName } from "@/lib/design"
import { ICON_NAMES, Icon } from "@/lib/icons"
import type { CanvasElement } from "@/lib/elements"
import { ShapeBody } from "@/components/ElementNode"
import { cx } from "./ui"

/**
 * The pickers for adding and changing free elements: the same grids serve
 * the Add panel and the selection toolbar's popovers, so a shape, icon or
 * emoji looks the same wherever it is picked.
 */

export const SHAPES: { shape: NonNullable<CanvasElement["shape"]>; label: string }[] = [
  { shape: "rect", label: "Rectangle" },
  { shape: "ellipse", label: "Ellipse" },
  { shape: "triangle", label: "Triangle" },
  { shape: "star", label: "Star" },
  { shape: "diamond", label: "Diamond" },
  { shape: "arch", label: "Arch" },
  { shape: "blob", label: "Blob" },
]

export const LINES: { kind: NonNullable<NonNullable<CanvasElement["line"]>["kind"]>; dashed: boolean; label: string }[] = [
  { kind: "line", dashed: false, label: "Line" },
  { kind: "arrow", dashed: false, label: "Arrow" },
  { kind: "arrow-both", dashed: false, label: "Double arrow" },
  { kind: "line", dashed: true, label: "Dashed line" },
]

/** A small set of emoji that reads at poster size; the full keyboard stays in the OS. */
export const EMOJIS = [
  "🎉", "✨", "❤️", "⭐", "🔥", "🚀", "💡", "🎨",
  "📣", "🛍️", "☕", "🎵", "📷", "🎬", "💬", "📍",
  "🗓️", "✅", "⚡", "🌿", "🎁", "👑", "💎", "🍕",
  "✈️", "🏆", "🎯", "🧡",
]

const cell =
  "press grid aspect-square place-items-center rounded-[12px] bg-card-2/60 text-fg-2 transition-colors hover:bg-card-2 hover:text-fg"

export function ShapePicker({ onPick, label }: { onPick: (shape: NonNullable<CanvasElement["shape"]>) => void; label?: (label: string) => string }) {
  return (
    <div className="grid grid-cols-4 gap-1.5 p-1">
      {SHAPES.map(({ shape, label: name }) => (
        <button key={shape} type="button" title={name} aria-label={label ? label(name) : name} onClick={() => onPick(shape)} className={cx(cell, "p-2")}>
          <span className="block size-full max-h-[34px] max-w-[34px]">
            <ShapeBody el={{ id: "preview", name, type: "shape", x: 0, y: 0, w: 34, h: 34, shape, style: { fill: "var(--accent)" } }} />
          </span>
        </button>
      ))}
    </div>
  )
}

export function LinePicker({ onPick, label }: { onPick: (line: { kind: "line" | "arrow" | "arrow-both"; dashed?: boolean }) => void; label?: (label: string) => string }) {
  const uid = useId()
  return (
    <div className="grid grid-cols-2 gap-1.5 p-1">
      {LINES.map(({ kind, dashed, label: name }, i) => {
        const id = `${uid}-${i}`
        return (
          <button
            key={name}
            type="button"
            title={name}
            aria-label={label ? label(name) : name}
            onClick={() => onPick(dashed ? { kind, dashed: true } : { kind })}
            className={cx(cell, "aspect-auto h-11 px-3")}
          >
            <svg width="100%" height="10" aria-hidden>
              <defs>
                <marker id={id} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto-start-reverse">
                  <path d="M0 0 L7 3.5 L0 7 z" fill="currentColor" />
                </marker>
              </defs>
              <line
                x1="2"
                y1="5"
                x2="98%"
                y2="5"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeDasharray={dashed ? "6 4" : undefined}
                markerStart={kind === "arrow-both" ? `url(#${id})` : undefined}
                markerEnd={kind === "line" ? undefined : `url(#${id})`}
              />
            </svg>
          </button>
        )
      })}
    </div>
  )
}

export function IconPicker({ onPick, label }: { onPick: (name: IconName) => void; label?: (label: string) => string }) {
  return (
    <div className="grid grid-cols-5 gap-1.5 p-1">
      {ICON_NAMES.map((name) => (
        <button key={name} type="button" title={name} aria-label={label ? label(name) : name} onClick={() => onPick(name)} className={cell}>
          <Icon name={name} size={19} />
        </button>
      ))}
    </div>
  )
}

export function EmojiPicker({ onPick, label }: { onPick: (emoji: string) => void; label?: (label: string) => string }) {
  return (
    <div className="grid grid-cols-7 gap-1 p-1">
      {EMOJIS.map((e) => (
        <button key={e} type="button" aria-label={label ? label(e) : e} onClick={() => onPick(e)} className={cx(cell, "text-[21px] leading-none")}>
          {e}
        </button>
      ))}
    </div>
  )
}
