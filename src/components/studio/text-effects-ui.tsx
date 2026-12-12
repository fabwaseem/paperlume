"use client"

import { Upload } from "lucide-react"
import { useRef, useState } from "react"
import { GRADIENT_PRESETS, gradientCss } from "@/lib/elements"
import { imageToDataUrl } from "@/lib/images"
import { pruneEffect, type TextEffect } from "@/lib/text-effects"
import { Button, ColorPicker, cx, justClosed, Label, Popover, Slider } from "./ui"

/** Returns a style with the text effect set or removed. */
export function withTextEffect<T extends { effect?: TextEffect }>(style: T | undefined, effect: TextEffect | undefined): T | undefined {
  if (!style && !effect) return undefined
  const next = { ...(style ?? {}) } as T
  if (effect) next.effect = effect
  else delete next.effect
  return next
}

/** A colour dot that opens the full picker. */
function ColorDot({ label, value, onChange, swatches }: { label: string; value: string; onChange: (v: string) => void; swatches: string[] }) {
  const btn = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        ref={btn}
        type="button"
        title={label}
        aria-label={label}
        onClick={() => !justClosed(btn.current) && setOpen(!open)}
        className="press round size-8 shrink-0 rounded-full ring-2 ring-hair"
        style={{ background: value }}
      />
      <Popover open={open} onClose={() => setOpen(false)} anchor={btn} width={260} title={label}>
        <div className="p-3">
          <ColorPicker value={value} onChange={onChange} swatches={swatches} />
        </div>
      </Popover>
    </>
  )
}

/**
 * The text effect controls, shared by the free-text toolbar and the
 * template-text style popover. Curve is only offered for free text:
 * template text flows in the template's layout and cannot follow a path.
 */
export function TextEffectsControls({
  value,
  onChange,
  allowCurve = false,
  swatches,
}: {
  value: TextEffect | undefined
  onChange: (next: TextEffect | undefined) => void
  allowCurve?: boolean
  swatches: string[]
}) {
  const set = (patch: Partial<TextEffect>) => onChange(pruneEffect({ ...(value ?? {}), ...patch }))
  const clear = (key: keyof TextEffect) => {
    const next = { ...(value ?? {}) }
    delete next[key]
    onChange(pruneEffect(next))
  }
  const maskInput = useRef<HTMLInputElement>(null)
  return (
    <div className="grid gap-4 p-3.5">
      {allowCurve && (
        <Slider
          label="Curve"
          value={value?.curve ?? 0}
          min={-600}
          max={600}
          step={10}
          defaultValue={0}
          format={(v) => (v === 0 ? "Straight" : v > 0 ? `Arch ${v}` : `Smile ${-v}`)}
          onChange={(curve) => (curve === 0 ? clear("curve") : set({ curve }))}
        />
      )}
      <div>
        <Slider
          label="Outline width"
          value={value?.stroke?.width ?? 0}
          min={0}
          max={6}
          step={0.5}
          defaultValue={0}
          format={(v) => `${v}px`}
          onChange={(width) => (width === 0 ? clear("stroke") : set({ stroke: { color: value?.stroke?.color ?? "#111214", width } }))}
        />
        {value?.stroke && (
          <div className="mt-2 flex items-center gap-2">
            <ColorDot label="Outline colour" value={value.stroke.color} swatches={swatches} onChange={(color) => set({ stroke: { ...value.stroke!, color } })} />
            <span className="font-mono text-[12px] text-fg-3">{value.stroke.color}</span>
          </div>
        )}
      </div>
      <div>
        <Slider
          label="3D depth"
          value={value?.extrude?.depth ?? 0}
          min={0}
          max={12}
          step={1}
          defaultValue={0}
          format={(v) => `${v}px`}
          onChange={(depth) => (depth === 0 ? clear("extrude") : set({ extrude: { color: value?.extrude?.color ?? "#111214", depth } }))}
        />
        {value?.extrude && (
          <div className="mt-2 flex items-center gap-2">
            <ColorDot label="3D colour" value={value.extrude.color} swatches={swatches} onChange={(color) => set({ extrude: { ...value.extrude!, color } })} />
            <span className="font-mono text-[12px] text-fg-3">{value.extrude.color}</span>
          </div>
        )}
      </div>
      <div>
        <Label>Gradient fill</Label>
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            title="No gradient"
            aria-label="No gradient"
            aria-pressed={!value?.gradient}
            onClick={() => clear("gradient")}
            className={cx(
              "press relative grid size-9 place-items-center overflow-hidden rounded-[10px] bg-card-2 ring-2 transition-shadow",
              !value?.gradient ? "ring-fg" : "ring-transparent",
            )}
          >
            <span className="absolute h-[2px] w-10 rotate-45 bg-red-500/80" />
          </button>
          {GRADIENT_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              title={p.name}
              aria-label={`${p.name} gradient`}
              aria-pressed={value?.gradient?.from === p.from && value?.gradient?.to === p.to}
              onClick={() => set({ gradient: { from: p.from, to: p.to, angle: p.angle } })}
              className={cx("press size-9 rounded-[10px] ring-2 transition-shadow", value?.gradient?.from === p.from && value?.gradient?.to === p.to ? "ring-fg" : "ring-transparent")}
              style={{ background: gradientCss(p) }}
            />
          ))}
        </div>
        {value?.gradient && (
          <div className="mt-3 grid gap-4">
            <div className="flex items-center gap-2">
              <ColorDot label="Gradient from" value={value.gradient.from} swatches={swatches} onChange={(from) => set({ gradient: { ...value.gradient!, from } })} />
              <span className="text-[12px] font-[650]">From</span>
              <span className="font-mono text-[12px] text-fg-3">{value.gradient.from}</span>
            </div>
            <div className="flex items-center gap-2">
              <ColorDot label="Gradient to" value={value.gradient.to} swatches={swatches} onChange={(to) => set({ gradient: { ...value.gradient!, to } })} />
              <span className="text-[12px] font-[650]">To</span>
              <span className="font-mono text-[12px] text-fg-3">{value.gradient.to}</span>
            </div>
            <Slider
              label="Angle"
              value={value.gradient.angle}
              min={0}
              max={360}
              step={15}
              defaultValue={135}
              format={(v) => `${v}°`}
              onChange={(angle) => set({ gradient: { ...value.gradient!, angle } })}
            />
          </div>
        )}
      </div>
      <div>
        <Label>Image fill</Label>
        {value?.mask ? (
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- local data URL thumbnail */}
            <img src={value.mask} alt="" className="size-9 shrink-0 rounded-[10px] object-cover" />
            <Button size="sm" variant="ghost" onClick={() => clear("mask")}>
              Remove image
            </Button>
          </div>
        ) : (
          <Button size="sm" variant="soft" onClick={() => maskInput.current?.click()}>
            <Upload size={14} /> Fill with an image
          </Button>
        )}
        <input
          ref={maskInput}
          type="file"
          accept="image/*"
          hidden
          aria-label="Fill text with an image"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            if (!f) return
            set({ mask: await imageToDataUrl(f) })
            e.target.value = ""
          }}
        />
        <p className="mt-1.5 text-[12px] leading-[1.45] text-fg-3">The image fills the letters. It wins over the gradient.</p>
      </div>
      {!allowCurve && <p className="text-[12px] leading-[1.45] text-fg-3">Curved text is only for free text boxes, from the Add panel. The other effects work here too.</p>}
    </div>
  )
}
