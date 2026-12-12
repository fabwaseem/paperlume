"use client"

import { Check, Grid3x3, Ruler, ShieldCheck, Trash2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import type { Design } from "@/lib/design"
import { uid } from "@/lib/design"
import { BASE_WIDTH, baseHeight, formatOf } from "@/lib/formats"
import { zonesForAspect, type SafeZone } from "@/lib/safe-zones"
import { cx, justClosed, Popover } from "./ui"

/**
 * The canvas overlays: rulers, guides, the pixel grid and the
 * safe-zone overlay. They are editor chrome, never part of the design:
 * they sit fixed over the page, positioned from the rendered fit box
 * (the same box the marquee and the handles measure), so they stay
 * aligned when the page is letterboxed or the desk scrolls. Guides
 * live for the session only, and belong to the design on screen: a
 * different design starts clean.
 */

type CanvasGuide = { id: string; axis: "x" | "y"; at: number }

/** Follows the fit box on screen, so layout pixels turn into screen pixels. */
function useFitRect() {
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
  return rect
}

const RULER = 24
const MAJOR = 100
const MINOR = 50

function RulerTicks({ length, scale, vertical }: { length: number; scale: number; vertical?: boolean }) {
  const ticks = []
  for (let at = 0; at <= length; at += MINOR) {
    const major = at % MAJOR === 0
    const p = at * scale
    // Edge labels anchor inward, or half the number hangs off the ruler.
    const anchor = at === 0 ? "start" : at === length ? "end" : "middle"
    ticks.push(
      <g key={at}>
        <line
          x1={vertical ? (major ? 14 : 19) : p}
          y1={vertical ? p : major ? 14 : 19}
          x2={vertical ? RULER : p}
          y2={vertical ? p : RULER}
          stroke="currentColor"
          strokeWidth="1"
          opacity={major ? 0.7 : 0.35}
        />
        {major &&
          (vertical ? (
            <text
              x={12}
              y={p}
              textAnchor={at === 0 ? "end" : at === length ? "start" : "middle"}
              dominantBaseline="central"
              fontSize={9}
              fill="currentColor"
              transform={`rotate(-90 12 ${p})`}
            >
              {at}
            </text>
          ) : (
            <text x={anchor === "start" ? p + 2 : anchor === "end" ? p - 2 : p} y={10} textAnchor={anchor} fontSize={9} fill="currentColor">
              {at}
            </text>
          ))}
      </g>,
    )
  }
  return <>{ticks}</>
}

export function CanvasOverlays({ design }: { design: Design }) {
  const [rulers, setRulers] = useState(false)
  const [grid, setGrid] = useState(false)
  const [zoneId, setZoneId] = useState<string | null>(null)
  const [zoneOpen, setZoneOpen] = useState(false)
  const zoneBtn = useRef<HTMLButtonElement>(null)
  const [guides, setGuides] = useState<CanvasGuide[]>([])
  const fitRect = useFitRect()
  const pageH = baseHeight(formatOf(design))
  // The zones are keyed by width over height; the formats helper
  // reports height over width, so this divides the other way round.
  const designAspect = formatOf(design).w / formatOf(design).h
  const zones = zonesForAspect(designAspect)
  const zone: SafeZone | null = zones.find((z) => z.id === zoneId) ?? null
  const fitScale = fitRect ? fitRect.width / BASE_WIDTH : 0

  // Guides belong to the design on screen: a different design starts
  // clean. Adjusted during render, the way React documents for state
  // that follows a prop.
  const [guidesFor, setGuidesFor] = useState(design.id)
  if (guidesFor !== design.id) {
    setGuidesFor(design.id)
    if (guides.length > 0) setGuides([])
  }

  /** Drags a guide along its axis; a new one starts where the ruler was pressed. A guide dropped off the page goes away. */
  const startGuideDrag = (axis: "x" | "y", at: number, id?: string) => {
    const gid = id ?? uid()
    if (!id) setGuides((g) => [...g, { id: gid, axis, at }])
    const onMove = (e: PointerEvent) => {
      const fit = document.querySelector(".desk .pl-fit")?.getBoundingClientRect()
      if (!fit) return
      const next =
        axis === "x" ? Math.round(((e.clientX - fit.left) * BASE_WIDTH) / fit.width) : Math.round(((e.clientY - fit.top) * pageH) / fit.height)
      setGuides((g) => g.map((gd) => (gd.id === gid ? { ...gd, at: next } : gd)))
    }
    const onUp = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      setGuides((g) => g.filter((gd) => gd.id !== gid || (gd.at >= 0 && gd.at <= (gd.axis === "x" ? BASE_WIDTH : pageH))))
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
  }

  const onRulerDown = (axis: "x" | "y", clientX: number, clientY: number) => {
    const fit = document.querySelector(".desk .pl-fit")?.getBoundingClientRect()
    if (!fit) return
    const at =
      axis === "x" ? Math.round(((clientX - fit.left) * BASE_WIDTH) / fit.width) : Math.round(((clientY - fit.top) * pageH) / fit.height)
    startGuideDrag(axis, at)
  }

  const toggle =
    "press grid size-8 place-items-center rounded-full transition-colors duration-150"
  const toggleOn = "bg-fg text-bg"
  const toggleOff = "text-fg-2 hover:bg-card-2 hover:text-fg"

  return (
    <>
      {/* View controls, in the desk's left margin as a narrow column:
          a row here would reach the page and cover its corner, which
          the visual baselines photograph. The safe zone opens as a
          popover, so the column stays one button wide. */}
      <div data-view className="absolute left-2 top-2 z-30 flex flex-col items-center gap-0.5 rounded-full bg-card/95 p-1 text-fg shadow-pop ring-1 ring-hair backdrop-blur-xl">
        <button
          type="button"
          aria-pressed={rulers}
          aria-label="Rulers"
          title="Rulers"
          onClick={() => setRulers(!rulers)}
          className={cx(toggle, rulers ? toggleOn : toggleOff)}
        >
          <Ruler size={15} />
        </button>
        <button
          type="button"
          aria-pressed={grid}
          aria-label="Pixel grid"
          title="Pixel grid"
          onClick={() => setGrid(!grid)}
          className={cx(toggle, grid ? toggleOn : toggleOff)}
        >
          <Grid3x3 size={15} />
        </button>
        <button
          ref={zoneBtn}
          type="button"
          aria-pressed={!!zone}
          aria-label="Safe zone"
          title={zone ? zone.label : zones.length === 0 ? "No safe zone for this size" : "Safe zone"}
          disabled={zones.length === 0}
          onClick={() => !justClosed(zoneBtn.current) && setZoneOpen(!zoneOpen)}
          className={cx(toggle, zone ? toggleOn : toggleOff, "disabled:pointer-events-none disabled:opacity-40")}
        >
          <ShieldCheck size={15} />
        </button>
        {guides.length > 0 && (
          <button type="button" aria-label="Clear guides" title="Clear guides" onClick={() => setGuides([])} className={cx(toggle, toggleOff)}>
            <Trash2 size={15} />
          </button>
        )}
      </div>

      <Popover open={zoneOpen} onClose={() => setZoneOpen(false)} anchor={zoneBtn} width={260} title="Safe zone">
        <div className="grid gap-0.5 p-1.5" onClick={() => setZoneOpen(false)}>
          <button
            type="button"
            onClick={() => setZoneId(null)}
            className="press flex h-10 items-center gap-2.5 rounded-[12px] px-2.5 text-left text-[13.5px] font-[600] transition-colors hover:bg-card-2"
          >
            <span className="w-4 text-fg-3">{!zone && <Check size={15} />}</span>
            Off
          </button>
          {zones.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => setZoneId(z.id)}
              className="press flex h-10 items-center gap-2.5 rounded-[12px] px-2.5 text-left text-[13.5px] font-[600] transition-colors hover:bg-card-2"
            >
              <span className="w-4 text-fg-3">{zoneId === z.id && <Check size={15} />}</span>
              {z.label}
            </button>
          ))}
        </div>
      </Popover>

      {fitRect && rulers && (
        <>
          <div
            data-ruler
            className="fixed z-30 cursor-ns-resize"
            style={{ left: fitRect.left, top: fitRect.top - RULER, width: fitRect.width, height: RULER }}
            onPointerDown={(e) => onRulerDown("y", e.clientX, e.clientY)}
          >
            <svg width={fitRect.width} height={RULER} className="block bg-card text-fg-3">
              <RulerTicks length={BASE_WIDTH} scale={fitScale} />
            </svg>
          </div>
          <div
            data-ruler
            className="fixed z-30 cursor-ew-resize"
            style={{ left: fitRect.left - RULER, top: fitRect.top, width: RULER, height: fitRect.height }}
            onPointerDown={(e) => onRulerDown("x", e.clientX, e.clientY)}
          >
            <svg width={RULER} height={fitRect.height} className="block bg-card text-fg-3">
              <RulerTicks length={pageH} scale={fitScale} vertical />
            </svg>
          </div>
          <div data-ruler aria-hidden className="fixed z-30 bg-card" style={{ left: fitRect.left - RULER, top: fitRect.top - RULER, width: RULER, height: RULER }} />
        </>
      )}

      {fitRect && grid && (
        <div
          data-grid
          aria-hidden
          className="pointer-events-none fixed z-10"
          style={{
            left: fitRect.left,
            top: fitRect.top,
            width: fitRect.width,
            height: fitRect.height,
            backgroundImage: [
              "linear-gradient(to right, rgb(128 128 128 / 0.28) 1px, transparent 1px)",
              "linear-gradient(to bottom, rgb(128 128 128 / 0.28) 1px, transparent 1px)",
              "linear-gradient(to right, rgb(128 128 128 / 0.14) 1px, transparent 1px)",
              "linear-gradient(to bottom, rgb(128 128 128 / 0.14) 1px, transparent 1px)",
            ].join(", "),
            backgroundSize: `${MAJOR * fitScale}px ${MAJOR * fitScale}px, ${MAJOR * fitScale}px ${MAJOR * fitScale}px, ${MINOR * fitScale}px ${MINOR * fitScale}px, ${MINOR * fitScale}px ${MINOR * fitScale}px`,
          }}
        />
      )}

      {fitRect && zone && (
        <div data-safe-zone={zone.id} aria-hidden className="pointer-events-none fixed z-10" style={{ left: fitRect.left, top: fitRect.top, width: fitRect.width, height: fitRect.height }}>
          <div className="absolute left-0 top-0 w-full bg-black/30" style={{ height: `${zone.inset.top * 100}%` }} />
          <div className="absolute bottom-0 left-0 w-full bg-black/30" style={{ height: `${zone.inset.bottom * 100}%` }} />
          <div
            className="absolute left-0 bg-black/30"
            style={{ top: `${zone.inset.top * 100}%`, height: `${(1 - zone.inset.top - zone.inset.bottom) * 100}%`, width: `${zone.inset.left * 100}%` }}
          />
          <div
            className="absolute right-0 bg-black/30"
            style={{ top: `${zone.inset.top * 100}%`, height: `${(1 - zone.inset.top - zone.inset.bottom) * 100}%`, width: `${zone.inset.right * 100}%` }}
          />
          <div
            className="absolute rounded-[2px] border-[1.5px] border-[#f43f5e]"
            style={{
              left: `${zone.inset.left * 100}%`,
              top: `${zone.inset.top * 100}%`,
              width: `${(1 - zone.inset.left - zone.inset.right) * 100}%`,
              height: `${(1 - zone.inset.top - zone.inset.bottom) * 100}%`,
            }}
          />
          <div
            className="absolute rounded-full bg-[#f43f5e] px-2 py-0.5 text-[10px] font-[700] text-white"
            style={{ left: `${zone.inset.left * 100}%`, top: `${zone.inset.top * 100}%`, transform: "translate(6px, 6px)" }}
          >
            {zone.label} safe area
          </div>
          {zone.badge && (
            <div
              className="absolute grid place-items-center rounded-[4px] bg-black/80 px-1.5 text-[10px] font-[700] text-white"
              style={{ right: `${zone.badge.right * 100}%`, bottom: `${zone.badge.bottom * 100}%`, width: `${zone.badge.w * 100}%`, height: `${zone.badge.h * 100}%` }}
            >
              0:00
            </div>
          )}
        </div>
      )}

      {fitRect &&
        guides.map((g) => {
          const max = g.axis === "x" ? BASE_WIDTH : pageH
          if (g.at < 0 || g.at > max) return null
          const pos = g.axis === "x" ? fitRect.left + g.at * fitScale : fitRect.top + g.at * fitScale
          return (
            <div
              key={g.id}
              data-guide
              role="separator"
              aria-label={g.axis === "x" ? `Vertical guide at ${g.at}` : `Horizontal guide at ${g.at}`}
              title="Drag to move, double-click to remove"
              className={g.axis === "x" ? "fixed z-20 cursor-ew-resize" : "fixed z-20 cursor-ns-resize"}
              style={
                g.axis === "x"
                  ? { left: pos - 4, top: fitRect.top, width: 8, height: fitRect.height }
                  : { left: fitRect.left, top: pos - 4, width: fitRect.width, height: 8 }
              }
              onPointerDown={(e) => {
                e.preventDefault()
                startGuideDrag(g.axis, g.at, g.id)
              }}
              onDoubleClick={() => setGuides((prev) => prev.filter((gd) => gd.id !== g.id))}
            >
              <div className={g.axis === "x" ? "mx-auto h-full w-px bg-[#f43f5e]" : "my-auto h-px w-full bg-[#f43f5e]"} />
            </div>
          )
        })}
    </>
  )
}
