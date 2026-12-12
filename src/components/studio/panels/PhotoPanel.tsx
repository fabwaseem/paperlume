"use client"

import { FlipHorizontal, ImageUp, Loader2, RotateCcw, Shuffle, Sparkles, Trash2 } from "lucide-react"
import { useRef, useState } from "react"
import { freshPhoto, type Photo } from "@/lib/design"
import { imageToDataUrl, randomPhoto } from "@/lib/images"
import { useCurrent, useStudio } from "@/lib/store"
import { Button, cx, Label, PanelHeader, Section, Slider } from "../ui"

const FILTERS: { name: string; v: Pick<Photo, "grayscale" | "brightness" | "contrast" | "saturate"> }[] = [
  { name: "Original", v: { grayscale: 0, brightness: 1, contrast: 1, saturate: 1 } },
  { name: "Mono", v: { grayscale: 1, brightness: 1.05, contrast: 1.1, saturate: 1 } },
  { name: "Punchy", v: { grayscale: 0, brightness: 1.02, contrast: 1.18, saturate: 1.3 } },
  { name: "Soft", v: { grayscale: 0, brightness: 1.08, contrast: 0.9, saturate: 0.85 } },
  { name: "Muted", v: { grayscale: 0.35, brightness: 1, contrast: 0.95, saturate: 0.7 } },
  { name: "Noir", v: { grayscale: 1, brightness: 0.9, contrast: 1.45, saturate: 1 } },
]

export function PhotoPanel() {
  const design = useCurrent()
  const update = useStudio((s) => s.update)
  const p = design.content.photo
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  const set = (key: string, patch: Partial<Photo>) => update((d) => Object.assign(d.content.photo, patch), key)

  const load = async (fn: () => Promise<string>) => {
    setBusy(true)
    setError(null)
    try {
      const src = await fn()
      set("photo.src", { src, x: 50, y: 35, zoom: 1 })
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn’t load that image")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <PanelHeader title="Photo" sub="Upload your own, pull a random stock photo, or keep the generated art." />
      <div className="px-5">
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            const f = e.dataTransfer.files[0]
            if (f?.type.startsWith("image/")) void load(() => imageToDataUrl(f))
          }}
          className={cx(
            "sq relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[16px] border border-dashed transition-colors",
            dragging ? "border-fg bg-card-2" : "border-hair-2 bg-card-2/50",
          )}
        >
          {p.src ? (
            // eslint-disable-next-line @next/next/no-img-element -- local data URL preview
            <img src={p.src} alt="" className="absolute inset-0 size-full object-cover" style={{ objectPosition: `${p.x}% ${p.y}%` }} />
          ) : (
            <div className="grid justify-items-center gap-1 text-center text-fg-3">
              <Sparkles size={22} />
              <span className="text-[12.5px]">Generated art from your colours</span>
            </div>
          )}
          {busy && (
            <div className="absolute inset-0 grid place-items-center bg-bg/60 backdrop-blur-sm">
              <Loader2 className="animate-spin" size={22} />
            </div>
          )}
          {/* focal point marker */}
          {p.src && (
            <span
              className="absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.4)]"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            />
          )}
        </div>
        <p className="mt-2 text-[12px] text-fg-3">Drop an image here, or:</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button variant="primary" onClick={() => input.current?.click()}>
            <ImageUp size={15} /> Upload
          </Button>
          <Button onClick={() => load(() => randomPhoto())}>
            <Shuffle size={15} /> Random photo
          </Button>
          <Button onClick={() => set("photo.seed", { src: "", seed: Math.floor(Math.random() * 1e5) })}>
            <Sparkles size={15} /> New art
          </Button>
          <Button onClick={() => set("photo.src", { src: "" })} disabled={!p.src}>
            <Trash2 size={15} /> Remove
          </Button>
        </div>
        {error && <p className="mt-2 text-[12.5px] text-red-500">{error}</p>}
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void load(() => imageToDataUrl(f))
            e.target.value = ""
          }}
        />

        <div className="mt-4">
          <Section title="Framing">
            <Slider label="Zoom" min={1} max={2.5} step={0.01} value={p.zoom} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set("photo.zoom", { zoom: v })} />
            <Slider label="Horizontal focus" min={0} max={100} value={p.x} format={(v) => `${v}%`} onChange={(v) => set("photo.x", { x: v })} />
            <Slider label="Vertical focus" min={0} max={100} value={p.y} format={(v) => `${v}%`} onChange={(v) => set("photo.y", { y: v })} />
            <div className="flex gap-2">
              <Button size="sm" onClick={() => set("photo.flip", { flip: !p.flip })} className={p.flip ? "bg-fg text-bg" : ""}>
                <FlipHorizontal size={14} /> Mirror
              </Button>
              <Button size="sm" variant="ghost" onClick={() => set("photo.reset", { x: 50, y: 30, zoom: 1, flip: false })}>
                <RotateCcw size={14} /> Reset framing
              </Button>
            </div>
          </Section>

          <Section title="Look">
            <div>
              <Label>Presets</Label>
              <div className="grid grid-cols-3 gap-1.5">
                {FILTERS.map((f) => {
                  const on = Object.entries(f.v).every(([k, v]) => p[k as keyof typeof f.v] === v)
                  return (
                    <button
                      key={f.name}
                      type="button"
                      onClick={() => set("photo.filter", f.v)}
                      className={cx("sq h-8 rounded-[10px] text-[12.5px] font-[650] transition-colors", on ? "bg-fg text-bg" : "bg-card-2 text-fg-2 hover:text-fg")}
                    >
                      {f.name}
                    </button>
                  )
                })}
              </div>
            </div>
            <Slider label="Brightness" min={0.5} max={1.5} step={0.01} value={p.brightness} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set("photo.b", { brightness: v })} />
            <Slider label="Contrast" min={0.5} max={1.6} step={0.01} value={p.contrast} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set("photo.c", { contrast: v })} />
            <Slider label="Saturation" min={0} max={2} step={0.01} value={p.saturate} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set("photo.s", { saturate: v })} />
            <Slider label="Black and white" min={0} max={1} step={0.01} value={p.grayscale} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set("photo.g", { grayscale: v })} />
            <Button size="sm" variant="ghost" onClick={() => set("photo.reset", { ...freshPhoto(p.seed), src: p.src })}>
              <RotateCcw size={14} /> Reset photo
            </Button>
          </Section>
        </div>
      </div>
    </div>
  )
}
