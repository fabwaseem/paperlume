"use client"

import { useRef, useState } from "react"
import { ADJUST_PRESETS, normalizeAdjust, parseCube, scheduleBake, type AdjustParams, type CurvePoints, type CutoutFx } from "@/lib/adjust"
import { Button, ColorField, Label, Section, Segmented, Slider } from "./ui"

/** A tone curve: click to add a point, drag to move it, double-click a point to remove it. */
function CurveEditor({ value, onChange }: { value: CurvePoints; onChange: (pts: CurvePoints) => void }) {
  const ref = useRef<SVGSVGElement>(null)
  const [drag, setDrag] = useState<number | null>(null)
  const pts = [...value].sort((a, b) => a[0] - b[0])
  const toPoint = (e: { clientX: number; clientY: number }) => {
    const r = ref.current!.getBoundingClientRect()
    const x = Math.round(Math.min(255, Math.max(0, ((e.clientX - r.left) / r.width) * 255)))
    const y = Math.round(Math.min(255, Math.max(0, (1 - (e.clientY - r.top) / r.height) * 255)))
    return [x, y] as [number, number]
  }
  const move = (e: React.PointerEvent, i: number) => {
    const [x, y] = toPoint(e)
    const next = pts.map((p, j) => (j === i ? [x, y] : p)) as CurvePoints
    onChange(next.sort((a, b) => a[0] - b[0]))
  }
  const path = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${255 - y}`).join(" ")
  return (
    <svg
      ref={ref}
      viewBox="0 0 255 255"
      className="aspect-square w-full touch-none rounded-[14px] border border-line bg-card-2"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        const [x, y] = toPoint(e)
        // A press near a point grabs it; anywhere else adds one.
        const near = pts.findIndex(([px, py]) => Math.abs(px - x) < 18 && Math.abs(py - y) < 18)
        if (near >= 0) {
          setDrag(near)
          return
        }
        const next = [...pts, [x, y] as [number, number]].sort((a, b) => a[0] - b[0])
        onChange(next)
        setDrag(next.findIndex(([px, py]) => px === x && py === y))
      }}
      onPointerMove={(e) => {
        if (drag == null) return
        move(e, drag)
      }}
      onPointerUp={() => setDrag(null)}
      onDoubleClick={(e) => {
        const [x, y] = toPoint(e)
        const near = pts.findIndex(([px, py]) => Math.abs(px - x) < 18 && Math.abs(py - y) < 18)
        if (near >= 0 && pts.length > 2) onChange(pts.filter((_, j) => j !== near))
      }}
    >
      <line x1="0" y1="255" x2="255" y2="0" stroke="var(--line)" strokeWidth="1" />
      <line x1="127.5" y1="0" x2="127.5" y2="255" stroke="var(--line)" strokeWidth="0.5" />
      <line x1="0" y1="127.5" x2="255" y2="127.5" stroke="var(--line)" strokeWidth="0.5" />
      <path d={path} fill="none" stroke="var(--fg)" strokeWidth="2" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={255 - y} r={drag === i ? 7 : 5} fill="var(--bg)" stroke="var(--fg)" strokeWidth="2" />
      ))}
    </svg>
  )
}

const HUE_LABELS: { id: "red" | "orange" | "yellow" | "green" | "cyan" | "blue" | "magenta"; label: string }[] = [
  { id: "red", label: "Red" },
  { id: "orange", label: "Orange" },
  { id: "yellow", label: "Yellow" },
  { id: "green", label: "Green" },
  { id: "cyan", label: "Cyan" },
  { id: "blue", label: "Blue" },
  { id: "magenta", label: "Magenta" },
]

/**
 * The adjustment controls for one photo: presets, tone, colour, finish
 * and LUT. `bakeKey` identifies the photo, so the bake is debounced
 * per photo and a newer bake always wins. `onBaked` receives the baked
 * image, or undefined when the adjustments were cleared.
 */
export function AdjustControls({
  value,
  cutoutFx,
  src,
  bakeKey,
  onChange,
  onCutoutFxChange,
  onBaked,
}: {
  value: AdjustParams | undefined
  cutoutFx: CutoutFx | undefined
  src: string
  bakeKey: string
  onChange: (v: AdjustParams | undefined) => void
  onCutoutFxChange: (v: CutoutFx | undefined) => void
  onBaked: (url: string | undefined) => void
}) {
  const [channel, setChannel] = useState<"rgb" | "r" | "g" | "b">("rgb")
  const [lutError, setLutError] = useState<string | null>(null)
  const [baking, setBaking] = useState(false)
  const lutInput = useRef<HTMLInputElement>(null)
  const bake = (next: AdjustParams | undefined, fx: CutoutFx | undefined) => {
    setBaking(true)
    scheduleBake(bakeKey, src, next ?? {}, fx, (url) => {
      onBaked(url)
      setBaking(false)
    })
  }
  const set = (patch: Partial<AdjustParams>) => {
    const next = normalizeAdjust({ ...(value ?? {}), ...patch })
    onChange(next)
    bake(next, cutoutFx)
  }
  const setFx = (patch: Partial<CutoutFx>) => {
    const next: CutoutFx = { ...(cutoutFx ?? {}), ...patch }
    const s = next.shadow
    if (s && !(s.opacity > 0 && (s.blur > 0 || s.dx !== 0 || s.dy !== 0))) delete next.shadow
    if (next.outline && next.outline.width <= 0) delete next.outline
    const fx = Object.keys(next).length ? next : undefined
    onCutoutFxChange(fx)
    bake(value, fx)
  }
  const curve = value?.curve?.[channel] ?? ([[0, 0], [255, 255]] as CurvePoints)
  return (
    <div className="grid gap-4">
      <div>
        <Label>Presets</Label>
        <div className="flex flex-wrap gap-1.5">
          {ADJUST_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => {
                const next = { ...preset.params }
                onChange(next)
                bake(next, cutoutFx)
              }}
              className="press h-9 rounded-[12px] bg-card-2 px-3 text-[12.5px] font-[650] text-fg-2 transition-colors hover:text-fg"
            >
              {preset.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => set({ curve: undefined, levels: undefined, hsl: undefined, hueSat: undefined, whiteBalance: undefined, vignette: undefined, sharpen: undefined, blur: undefined, lut: undefined, duotone: undefined })}
            className="press h-9 rounded-[12px] bg-card-2 px-3 text-[12.5px] font-[650] text-fg-2 transition-colors hover:text-fg"
          >
            Reset
          </button>
        </div>
      </div>

      <Section title="Tone" defaultOpen={false}>
        <Slider label="Black point" min={0} max={100} step={1} defaultValue={0} value={value?.levels?.black ?? 0} format={(v) => `${v}`} onChange={(black) => set({ levels: { ...value?.levels, black } })} />
        <Slider label="White point" min={155} max={255} step={1} defaultValue={255} value={value?.levels?.white ?? 255} format={(v) => `${v}`} onChange={(white) => set({ levels: { ...value?.levels, white } })} />
        <Slider label="Gamma" min={0.5} max={2} step={0.01} defaultValue={1} value={value?.levels?.gamma ?? 1} format={(v) => `${v.toFixed(2)}`} onChange={(gamma) => set({ levels: { ...value?.levels, gamma } })} />
        <Segmented<"rgb" | "r" | "g" | "b">
          label="Curve channel"
          value={channel}
          onChange={(v) => setChannel(v)}
          options={[
            { value: "rgb", label: "RGB" },
            { value: "r", label: "Red" },
            { value: "g", label: "Green" },
            { value: "b", label: "Blue" },
          ]}
        />
        <CurveEditor
          value={curve}
          onChange={(pts) => {
            const next = { ...(value?.curve ?? {}), [channel]: pts }
            // A straight line is no curve at all.
            if (pts.length === 2 && pts[0][0] === 0 && pts[0][1] === 0 && pts[1][0] === 255 && pts[1][1] === 255) delete next[channel]
            set({ curve: next })
          }}
        />
        <p className="text-[12px] leading-snug text-fg-3">Click to add a point, drag to move it, double-click a point to remove it.</p>
      </Section>

      <Section title="Colour" defaultOpen={false}>
        <Slider label="Hue" min={-180} max={180} step={1} defaultValue={0} value={value?.hsl?.hue ?? 0} format={(v) => `${v}°`} onChange={(hue) => set({ hsl: { ...value?.hsl, hue } })} />
        <Slider label="Saturation" min={-1} max={1} step={0.01} defaultValue={0} value={value?.hsl?.saturation ?? 0} format={(v) => `${Math.round(v * 100)}%`} onChange={(saturation) => set({ hsl: { ...value?.hsl, saturation } })} />
        <Slider label="Lightness" min={-1} max={1} step={0.01} defaultValue={0} value={value?.hsl?.lightness ?? 0} format={(v) => `${Math.round(v * 100)}%`} onChange={(lightness) => set({ hsl: { ...value?.hsl, lightness } })} />
        <Slider label="Temperature" min={-1} max={1} step={0.01} defaultValue={0} value={value?.whiteBalance?.temp ?? 0} format={(v) => (v > 0 ? `Warm ${Math.round(v * 100)}%` : v < 0 ? `Cool ${Math.round(-v * 100)}%` : "Neutral")} onChange={(temp) => set({ whiteBalance: { ...value?.whiteBalance, temp } })} />
        <Slider label="Tint" min={-1} max={1} step={0.01} defaultValue={0} value={value?.whiteBalance?.tint ?? 0} format={(v) => (v > 0 ? `Magenta ${Math.round(v * 100)}%` : v < 0 ? `Green ${Math.round(-v * 100)}%` : "Neutral")} onChange={(tint) => set({ whiteBalance: { ...value?.whiteBalance, tint } })} />
        <div>
          <Label>Saturation by colour</Label>
          <div className="grid gap-2">
            {HUE_LABELS.map(({ id, label }) => (
              <Slider key={id} label={label} min={-1} max={1} step={0.01} defaultValue={0} value={value?.hueSat?.[id] ?? 0} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set({ hueSat: { ...value?.hueSat, [id]: v } })} />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <ColorField label="Duotone shadows" value={value?.duotone?.shadow ?? "#1d3557"} onChange={(shadow) => set({ duotone: { shadow, highlight: value?.duotone?.highlight ?? "#f1faee" } })} />
          <ColorField label="Duotone highlights" value={value?.duotone?.highlight ?? "#f1faee"} onChange={(highlight) => set({ duotone: { shadow: value?.duotone?.shadow ?? "#1d3557", highlight } })} />
        </div>
        {value?.duotone && (
          <button type="button" className="press -mt-1 w-fit text-[13px] text-fg-2 underline" onClick={() => set({ duotone: undefined })}>
            Clear duotone
          </button>
        )}
      </Section>

      <Section title="Finish" defaultOpen={false}>
        <Slider label="Vignette" min={0} max={1} step={0.01} defaultValue={0} value={value?.vignette?.strength ?? 0} format={(v) => `${Math.round(v * 100)}%`} onChange={(strength) => set({ vignette: { ...value?.vignette, strength } })} />
        <Slider label="Vignette reach" min={0} max={1} step={0.01} defaultValue={0.5} value={value?.vignette?.size ?? 0.5} format={(v) => `${Math.round(v * 100)}%`} onChange={(size) => set({ vignette: { ...value?.vignette, size } })} />
        <Slider label="Sharpen" min={0} max={1} step={0.01} defaultValue={0} value={value?.sharpen ?? 0} format={(v) => `${Math.round(v * 100)}%`} onChange={(sharpen) => set({ sharpen })} />
        <Slider label="Blur" min={0} max={10} step={0.5} defaultValue={0} value={value?.blur ?? 0} format={(v) => `${v}px`} onChange={(blur) => set({ blur })} />
      </Section>

      <Section title="Cutout" defaultOpen={false}>
        <p className="text-[12px] leading-snug text-fg-3">A shadow and an outline that follow the subject&apos;s shape. Best on a photo with the background removed.</p>
        <ColorField
          label="Shadow colour"
          value={cutoutFx?.shadow?.color ?? "#000000"}
          onChange={(color) => setFx({ shadow: { color, blur: cutoutFx?.shadow?.blur ?? 8, dx: cutoutFx?.shadow?.dx ?? 0, dy: cutoutFx?.shadow?.dy ?? 8, opacity: cutoutFx?.shadow?.opacity ?? 0.4 } })}
        />
        <Slider label="Shadow blur" min={0} max={20} step={1} defaultValue={0} value={cutoutFx?.shadow?.blur ?? 0} format={(v) => `${v}px`} onChange={(blur) => setFx({ shadow: { color: cutoutFx?.shadow?.color ?? "#000000", blur, dx: cutoutFx?.shadow?.dx ?? 0, dy: cutoutFx?.shadow?.dy ?? 8, opacity: cutoutFx?.shadow?.opacity ?? 0.4 } })} />
        <Slider label="Shadow offset X" min={-30} max={30} step={1} defaultValue={0} value={cutoutFx?.shadow?.dx ?? 0} format={(v) => `${v}px`} onChange={(dx) => setFx({ shadow: { color: cutoutFx?.shadow?.color ?? "#000000", blur: cutoutFx?.shadow?.blur ?? 8, dx, dy: cutoutFx?.shadow?.dy ?? 8, opacity: cutoutFx?.shadow?.opacity ?? 0.4 } })} />
        <Slider label="Shadow offset Y" min={-30} max={30} step={1} defaultValue={0} value={cutoutFx?.shadow?.dy ?? 0} format={(v) => `${v}px`} onChange={(dy) => setFx({ shadow: { color: cutoutFx?.shadow?.color ?? "#000000", blur: cutoutFx?.shadow?.blur ?? 8, dx: cutoutFx?.shadow?.dx ?? 0, dy, opacity: cutoutFx?.shadow?.opacity ?? 0.4 } })} />
        <Slider label="Shadow opacity" min={0} max={1} step={0.05} defaultValue={0} value={cutoutFx?.shadow?.opacity ?? 0} format={(v) => `${Math.round(v * 100)}%`} onChange={(opacity) => setFx({ shadow: { color: cutoutFx?.shadow?.color ?? "#000000", blur: cutoutFx?.shadow?.blur ?? 8, dx: cutoutFx?.shadow?.dx ?? 0, dy: cutoutFx?.shadow?.dy ?? 8, opacity } })} />
        <ColorField label="Outline colour" value={cutoutFx?.outline?.color ?? "#ffffff"} onChange={(color) => setFx({ outline: { color, width: cutoutFx?.outline?.width ?? 4 } })} />
        <Slider label="Outline width" min={0} max={12} step={1} defaultValue={0} value={cutoutFx?.outline?.width ?? 0} format={(v) => `${v}px`} onChange={(width) => setFx({ outline: { color: cutoutFx?.outline?.color ?? "#ffffff", width } })} />
        {cutoutFx && (
          <button type="button" className="press w-fit text-[13px] text-fg-2 underline" onClick={() => setFx({ shadow: undefined, outline: undefined })}>
            Clear shadow and outline
          </button>
        )}
      </Section>

      <Section title="LUT" defaultOpen={false}>
        {value?.lut ? (
          <div className="grid gap-2">
            <p className="text-[13px] text-fg-2">
              A {value.lut.size}×{value.lut.size}×{value.lut.size} LUT is applied.
            </p>
            <button type="button" className="press w-fit text-[13px] text-fg-2 underline" onClick={() => set({ lut: undefined })}>
              Remove LUT
            </button>
          </div>
        ) : (
          <div className="grid gap-2">
            <Button
              size="sm"
              onClick={() => {
                setLutError(null)
                lutInput.current?.click()
              }}
            >
              Load a .cube file
            </Button>
            <p className="text-[12px] leading-snug text-fg-3">A 3D LUT from a .cube file, up to 32×32×32. It grades the photo after the tone and colour passes.</p>
          </div>
        )}
        {lutError && <p className="text-[12.5px] text-red-500">{lutError}</p>}
        <input
          ref={lutInput}
          type="file"
          accept=".cube"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ""
            if (!f) return
            try {
              const lut = parseCube(await f.text())
              set({ lut })
            } catch (err) {
              setLutError(err instanceof Error ? err.message : "Couldn’t read that LUT")
            }
          }}
        />
      </Section>
      {baking && <p className="text-[12px] text-fg-3">Applying…</p>}
    </div>
  )
}
