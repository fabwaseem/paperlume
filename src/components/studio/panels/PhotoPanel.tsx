"use client"

import { ArrowUpFromLine, Circle, ClipboardPaste, Eraser, FlipHorizontal, ImageUp, Loader2, RotateCcw, Scissors, Shuffle, Sparkles, Trash2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { removeBackground } from "@/lib/bg-remove"
import { displayPhotoSrc, freshPhoto, type Photo, type PhotoShape, type Style } from "@/lib/design"
import { scheduleBake } from "@/lib/adjust"
import { eraseRegion } from "@/lib/erase"
import { imageToDataUrl, randomPhoto } from "@/lib/images"
import { getStockKey, searchStock, setStockKey, STOCK_SOURCES, type StockPhoto, type StockSource } from "@/lib/stock"
import { upscaleImage } from "@/lib/upscale"
import { useCurrent, useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import { Button, cx, Label, PanelHeader, Section, Segmented, Slider, Toggle } from "../ui"
import { AdjustControls } from "../adjust-ui"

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
  const [cutStage, setCutStage] = useState<string | null>(null)
  const [upscaleStage, setUpscaleStage] = useState<string | null>(null)
  const [erasing, setErasing] = useState(false)
  const [brush, setBrush] = useState(40)
  const [hasMask, setHasMask] = useState(false)
  const eraseCanvas = useRef<HTMLCanvasElement>(null)
  const painting = useRef(false)
  const [stockSource, setStockSource] = useState<StockSource>("unsplash")
  const [stockKey, setStockKeyState] = useState<string | null>(() => getStockKey("unsplash"))
  const [keyInput, setKeyInput] = useState("")
  const [stockQuery, setStockQuery] = useState("")
  const [stockResults, setStockResults] = useState<StockPhoto[]>([])
  const [stockSearching, setStockSearching] = useState(false)
  const [stockError, setStockError] = useState<string | null>(null)

  const set = (key: string, patch: Partial<Photo>) => update((d) => Object.assign(d.content.photo, patch), key)
  const setStyle = (key: string, patch: Partial<Style>) => update((d) => Object.assign(d.style, patch), key)
  const frame = useRef<HTMLDivElement>(null)
  const [aiming, setAiming] = useState(false)

  // Drag on the preview to choose the focal point.
  const aim = (e: React.PointerEvent) => {
    const r = frame.current!.getBoundingClientRect()
    set("photo.xy", {
      x: Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))),
      y: Math.round(Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100))),
    })
  }

  // Re-bakes the adjustments for a new photo, or clears the baked image when there is no photo.
  const bakePhoto = (src: string) => {
    if (!src) return set("photo.adjusted", { adjustedSrc: undefined })
    scheduleBake(`photo-${design.id}`, src, p.adjust ?? {}, p.cutoutFx, (url) => set("photo.adjusted", { adjustedSrc: url }))
  }

  const load = async (fn: () => Promise<string>) => {
    setBusy(true)
    setError(null)
    try {
      const src = await fn()
      set("photo.src", { src, x: 50, y: 35, zoom: 1, attribution: undefined })
      bakePhoto(src)
      toast("Photo updated", { tone: "success" })
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn’t load that image")
    } finally {
      setBusy(false)
    }
  }

  // Upscales the photo 4x with a local model, on this device.
  const upscale = async () => {
    if (!p.src || busy) return
    setBusy(true)
    setError(null)
    try {
      const src = await upscaleImage(p.src, (pr) =>
        setUpscaleStage(pr.stage === "model" ? "Downloading the upscaler…" : pr.total ? `Upscaling… ${pr.done}/${pr.total}` : "Upscaling…"),
      )
      set("photo.src", { src, x: 50, y: 35, zoom: 1 })
      bakePhoto(src)
      toast("Photo upscaled 4x", { tone: "success" })
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn’t upscale the photo")
    } finally {
      setBusy(false)
      setUpscaleStage(null)
    }
  }

  // Paints the erase mask on the overlay canvas.
  const paintErase = (e: React.PointerEvent) => {
    const c = eraseCanvas.current
    if (!c) return
    const ctx = c.getContext("2d")
    if (!ctx) return
    const r = c.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * c.width
    const y = ((e.clientY - r.top) / r.height) * c.height
    const rad = (brush / r.width) * c.width
    ctx.fillStyle = "rgba(239, 68, 68, 0.55)"
    ctx.beginPath()
    ctx.arc(x, y, rad, 0, Math.PI * 2)
    ctx.fill()
    setHasMask(true)
  }

  const clearErase = () => {
    const c = eraseCanvas.current
    if (!c) return
    c.getContext("2d")?.clearRect(0, 0, c.width, c.height)
    setHasMask(false)
  }

  // Fills the painted region in from what is around it, and makes that the photo.
  const applyErase = async () => {
    const c = eraseCanvas.current
    if (!c || !p.src || busy) return
    const ctx = c.getContext("2d")
    if (!ctx) return
    const data = ctx.getImageData(0, 0, c.width, c.height).data
    const mask = new Uint8Array(c.width * c.height)
    let any = false
    for (let i = 0; i < c.width * c.height; i++) {
      if (data[i * 4 + 3] > 0) {
        mask[i] = 1
        any = true
      }
    }
    if (!any) return
    setBusy(true)
    setError(null)
    try {
      const src = await eraseRegion(p.src, mask, c.width, c.height)
      set("photo.src", { src, x: 50, y: 35, zoom: 1 })
      bakePhoto(src)
      toast("Erased", { tone: "success" })
      clearErase()
      setErasing(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn’t erase that")
    } finally {
      setBusy(false)
    }
  }

  // Searches stock photos with the user's own key for the provider.
  const searchStockPhotos = async () => {
    if (!stockQuery.trim() || !stockKey) return
    setStockSearching(true)
    setStockError(null)
    try {
      const photos = await searchStock(stockSource, stockQuery.trim(), stockKey)
      setStockResults(photos)
      if (!photos.length) setStockError("Nothing found for that search.")
    } catch (e) {
      setStockError(e instanceof Error ? e.message : "Couldn’t search")
    } finally {
      setStockSearching(false)
    }
  }

  // Downloads a stock photo as the design's photo, and keeps its credit.
  const pickStock = async (photo: StockPhoto) => {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(photo.full)
      if (!res.ok) throw new Error("Couldn’t fetch that photo")
      const src = await imageToDataUrl(await res.blob())
      set("photo.src", { src, x: 50, y: 35, zoom: 1, attribution: photo.attribution })
      bakePhoto(src)
      toast("Photo added", { tone: "success" })
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn’t add that photo")
    } finally {
      setBusy(false)
    }
  }

  // Paste an image from the clipboard while this panel is open.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith("image/"))
      if (!f) return
      e.preventDefault()
      void load(() => imageToDataUrl(f))
    }
    window.addEventListener("paste", onPaste)
    return () => window.removeEventListener("paste", onPaste)
  })

  // Cuts the subject out of the photo, on this device. The first run downloads the cutout model.
  const removeBg = async () => {
    if (!p.src || busy) return
    setBusy(true)
    setError(null)
    try {
      const src = await removeBackground(p.src, (pr) => setCutStage(pr.stage === "model" ? "Downloading the cutout model…" : "Cutting out the subject…"))
      set("photo.src", { src, x: 50, y: 35, zoom: 1 })
      bakePhoto(src)
      toast("Background removed", { tone: "success" })
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn’t remove the background")
    } finally {
      setBusy(false)
      setCutStage(null)
    }
  }

  return (
    <div>
      <PanelHeader title="Photo" sub="Upload your own, pull a random stock photo, or keep the generated art." />
      <div className="px-5">
        <div
          ref={frame}
          onPointerDown={(e) => {
            if (!p.src) return
            e.currentTarget.setPointerCapture(e.pointerId)
            setAiming(true)
            aim(e)
          }}
          onPointerMove={(e) => aiming && aim(e)}
          onPointerUp={() => setAiming(false)}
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
            "relative grid aspect-[4/3] touch-none place-items-center overflow-hidden rounded-[20px] border border-dashed transition-colors",
            p.src && "cursor-crosshair",
            dragging ? "border-fg bg-card-2" : "border-hair-2 bg-card-2/50",
          )}
        >
          {p.src ? (
            // eslint-disable-next-line @next/next/no-img-element -- local data URL preview
            <img src={displayPhotoSrc(p)} alt="" className="absolute inset-0 size-full object-cover" style={{ objectPosition: `${p.x}% ${p.y}%` }} />
          ) : (
            <div className="grid justify-items-center gap-1 text-center text-fg-3">
              <Sparkles size={22} />
              <span className="text-[12.5px]">Generated art from your colours</span>
            </div>
          )}
          {erasing && p.src && (
            <canvas
              ref={eraseCanvas}
              width={480}
              height={360}
              className="absolute inset-0 size-full cursor-crosshair touch-none"
              onPointerDown={(e) => {
                e.stopPropagation()
                e.currentTarget.setPointerCapture(e.pointerId)
                painting.current = true
                paintErase(e)
              }}
              onPointerMove={(e) => painting.current && paintErase(e)}
              onPointerUp={() => {
                painting.current = false
              }}
            />
          )}
          {busy && (
            <div className="absolute inset-0 grid place-items-center bg-bg/60 backdrop-blur-sm">
              <Loader2 className="animate-spin" size={22} />
            </div>
          )}
          {/* focal point marker */}
          {p.src && (
            <span
              className={cx(
                "round pointer-events-none absolute size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.4),0_4px_12px_rgb(0_0_0/0.4)] transition-[scale] duration-200",
                aiming && "scale-125",
              )}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            />
          )}
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[12px] text-fg-3">
          {p.src ? "Drag on the photo to set its focus." : "Drop or paste an image here, or:"}
          <ClipboardPaste size={12} className="hidden md:block" />
        </p>
        {p.attribution && (
          <p className="mt-1 text-[12px] text-fg-3">
            {p.attribution}
            <button type="button" className="press ml-2 underline" onClick={() => set("photo.attribution", { attribution: undefined })}>
              Clear credit
            </button>
          </p>
        )}
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button variant="primary" onClick={() => input.current?.click()}>
            <ImageUp size={15} /> Upload
          </Button>
          <Button onClick={() => load(() => randomPhoto())}>
            <Shuffle size={15} /> Random photo
          </Button>
          <Button onClick={() => set("photo.seed", { src: "", seed: Math.floor(Math.random() * 1e5), adjustedSrc: undefined, attribution: undefined })}>
            <Sparkles size={15} /> New art
          </Button>
          <Button onClick={() => set("photo.src", { src: "", adjustedSrc: undefined, attribution: undefined })} disabled={!p.src}>
            <Trash2 size={15} /> Remove
          </Button>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button onClick={() => void removeBg()} disabled={!p.src || busy}>
            <Scissors size={15} /> {cutStage ?? "Remove background"}
          </Button>
          <Button onClick={() => void upscale()} disabled={!p.src || busy}>
            <ArrowUpFromLine size={15} /> {upscaleStage ?? "Upscale 4x"}
          </Button>
        </div>
        {erasing ? (
          <div className="mt-2 grid gap-2">
            <Slider label="Brush size" min={8} max={120} step={2} defaultValue={40} value={brush} format={(v) => `${v}px`} onChange={setBrush} />
            <div className="grid grid-cols-3 gap-2">
              <Button variant="primary" size="sm" onClick={() => void applyErase()} disabled={!hasMask || busy}>
                Apply erase
              </Button>
              <Button size="sm" onClick={clearErase} disabled={!hasMask}>
                Clear
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  clearErase()
                  setErasing(false)
                }}
              >
                Done
              </Button>
            </div>
            <p className="text-[12px] leading-snug text-fg-3">Paint over the thing to remove, then Apply. It is filled in from what is around it.</p>
          </div>
        ) : (
          <Button className="mt-2 w-full" onClick={() => setErasing(true)} disabled={!p.src || busy}>
            <Eraser size={15} /> Erase an object
          </Button>
        )}
        <p className="mt-2 text-[12px] leading-snug text-fg-3">Background removal and upscaling run on your device, nothing is uploaded. The cutout model is 4.4 MB and the upscaler 2.3 MB, both download the first time, then they work offline.</p>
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
          <Section title="Shape">
            <Segmented<PhotoShape>
              value={design.style.photoShape}
              onChange={(v) => setStyle("ps", { photoShape: v })}
              size="sm"
              options={[
                { value: "template", label: "Design" },
                { value: "rounded", label: "Rounded" },
                { value: "circle", label: "Circle" },
                { value: "arch", label: "Arch" },
                { value: "blob", label: "Blob" },
                { value: "square", label: "Square" },
              ]}
            />
            <Toggle label="Accent ring" hint="An outline in your accent colour" icon={<Circle size={16} />} checked={design.style.photoRing} onChange={(v) => setStyle("pr", { photoRing: v })} />
            <Toggle
              label="Show photo"
              checked={!design.hidden.includes("photo")}
              onChange={(on) => update((d) => void (d.hidden = on ? d.hidden.filter((x) => x !== "photo") : [...d.hidden, "photo"]))}
            />
          </Section>

          <Section title="Framing">
            <Slider label="Zoom" min={1} max={3} step={0.01} defaultValue={1} value={p.zoom} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set("photo.zoom", { zoom: v })} />
            <Slider label="Horizontal focus" min={0} max={100} defaultValue={50} value={p.x} format={(v) => `${v}%`} onChange={(v) => set("photo.x", { x: v })} />
            <Slider label="Vertical focus" min={0} max={100} defaultValue={35} value={p.y} format={(v) => `${v}%`} onChange={(v) => set("photo.y", { y: v })} />
            <div className="flex gap-2">
              <Button size="sm" onClick={() => set("photo.flip", { flip: !p.flip })} variant={p.flip ? "primary" : "soft"}>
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
                      className={cx("press h-9 rounded-[12px] text-[12.5px] font-[650] transition-colors", on ? "bg-fg text-bg" : "bg-card-2 text-fg-2 hover:text-fg")}
                    >
                      {f.name}
                    </button>
                  )
                })}
              </div>
            </div>
            <Slider label="Brightness" min={0.5} max={1.5} step={0.01} defaultValue={1} value={p.brightness} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set("photo.b", { brightness: v })} />
            <Slider label="Contrast" min={0.5} max={1.6} step={0.01} defaultValue={1} value={p.contrast} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set("photo.c", { contrast: v })} />
            <Slider label="Saturation" min={0} max={2} step={0.01} defaultValue={1} value={p.saturate} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set("photo.s", { saturate: v })} />
            <Slider label="Black and white" min={0} max={1} step={0.01} defaultValue={0} value={p.grayscale} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set("photo.g", { grayscale: v })} />
            <Button size="sm" variant="ghost" onClick={() => set("photo.reset", { ...freshPhoto(p.seed), src: p.src })}>
              <RotateCcw size={14} /> Reset photo
            </Button>
          </Section>

          <Section title="Adjust">
            {p.src ? (
              <AdjustControls
                value={p.adjust}
                cutoutFx={p.cutoutFx}
                src={p.src}
                bakeKey={`photo-${design.id}`}
                onChange={(adjust) => set("photo.adjust", { adjust })}
                onCutoutFxChange={(cutoutFx) => set("photo.cutoutFx", { cutoutFx })}
                onBaked={(url) => set("photo.adjusted", { adjustedSrc: url })}
              />
            ) : (
              <p className="text-[13px] leading-snug text-fg-2">Add a photo to adjust it: curves, levels, colour, vignette, sharpen and blur, LUTs and duotone.</p>
            )}
          </Section>

          <Section title="Stock photos">
            <Segmented<StockSource>
              value={stockSource}
              onChange={(v) => {
                setStockSource(v)
                setStockKeyState(getStockKey(v))
                setStockResults([])
                setStockError(null)
              }}
              options={STOCK_SOURCES.map((s) => ({ value: s.id, label: s.name }))}
            />
            {!stockKey ? (
              <div className="grid gap-2">
                <p className="text-[13px] leading-snug text-fg-2">
                  Search {STOCK_SOURCES.find((s) => s.id === stockSource)?.name} with your own free API key. The key stays in this browser and is only sent to{" "}
                  {STOCK_SOURCES.find((s) => s.id === stockSource)?.name}.
                </p>
                <input
                  type="password"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder={`${STOCK_SOURCES.find((s) => s.id === stockSource)?.name} API key`}
                  aria-label={`${STOCK_SOURCES.find((s) => s.id === stockSource)?.name} API key`}
                  className="h-11 w-full rounded-[12px] border border-line bg-card px-3 text-[14px] outline-none placeholder:text-fg-3 focus:border-fg/35"
                />
                <Button
                  size="sm"
                  disabled={!keyInput.trim()}
                  onClick={() => {
                    setStockKey(stockSource, keyInput.trim())
                    setStockKeyState(keyInput.trim())
                    setKeyInput("")
                  }}
                >
                  Save key
                </Button>
                <p className="text-[12px] leading-snug text-fg-3">
                  Get a free key at {STOCK_SOURCES.find((s) => s.id === stockSource)?.keyUrl}. No key is stored anywhere else.
                </p>
              </div>
            ) : (
              <div className="grid gap-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={stockQuery}
                    onChange={(e) => setStockQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && void searchStockPhotos()}
                    placeholder="Search photos…"
                    aria-label="Search stock photos"
                    className="h-11 min-w-0 flex-1 rounded-[12px] border border-line bg-card px-3 text-[14px] outline-none placeholder:text-fg-3 focus:border-fg/35"
                  />
                  <Button size="sm" onClick={() => void searchStockPhotos()} disabled={!stockQuery.trim() || stockSearching}>
                    Search
                  </Button>
                </div>
                <button
                  type="button"
                  className="press w-fit text-[13px] text-fg-2 underline"
                  onClick={() => {
                    setStockKey(stockSource, "")
                    setStockKeyState(null)
                    setStockResults([])
                  }}
                >
                  Change key
                </button>
                {stockSearching && <p className="text-[13px] text-fg-2">Searching…</p>}
                {stockError && <p className="text-[12.5px] text-red-500">{stockError}</p>}
                {stockResults.length > 0 && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      {stockResults.map((photo) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => void pickStock(photo)}
                          className="press group overflow-hidden rounded-[14px] border border-line bg-card-2 text-left"
                          title={photo.attribution}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element -- remote stock thumbnail */}
                          <img src={photo.thumb} alt={photo.alt} className="aspect-[4/3] w-full object-cover" loading="lazy" />
                          <span className="block truncate px-2 py-1.5 text-[12px] text-fg-2">{photo.photographer}</span>
                        </button>
                      ))}
                    </div>
                    <p className="text-[12px] leading-snug text-fg-3">Picking a photo adds it to the design and saves its credit with it.</p>
                  </>
                )}
              </div>
            )}
          </Section>
        </div>
      </div>
    </div>
  )
}
