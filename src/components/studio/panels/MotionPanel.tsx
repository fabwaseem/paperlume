"use client"

import { Download, Play, RotateCcw, Sparkles, Trash2 } from "lucide-react"
import { useState } from "react"
import { kindOfKey, pathLabel, useEditor } from "@/lib/editor"
import { elementName, findElement, updateElement, type CanvasElement } from "@/lib/elements"
import { download, fileNameFor } from "@/lib/exporter"
import { formatOf } from "@/lib/formats"
import {
  DEFAULT_TRANSITION,
  DEFAULT_TRANSITION_DURATION,
  defaultAnimation,
  EASES,
  ENTER_PRESETS,
  secondsLabel,
  TRANSITIONS,
  type EaseName,
  type ElementAnimation,
  type EnterPreset,
  type TransitionKind,
} from "@/lib/motion"
import { GIF_MAX_FPS, GIF_MAX_WIDTH, MOTION_FORMATS, type MotionFormat } from "@/lib/motion-export"
import { pageDuration } from "@/lib/motion-scene"
import { allPages, goToPage, pageCount, pageDesign, pageIndexOf, pageMotionOf, setPageMotion } from "@/lib/pages"
import { useCurrent, useStudio } from "@/lib/store"
import { MotionPreview } from "../MotionPreview"
import { Button, Chip, cx, NumberField, PanelHeader, Section, Segmented, Select, Slider } from "../ui"

const edit = (recipe: Parameters<ReturnType<typeof useStudio.getState>["update"]>[0], key?: string) => useStudio.getState().update(recipe, key)

/** Slots a one-click stagger animates, in reading order, when they hold words. */
const STAGGER_SLOTS = [
  "badge",
  "greeting.title",
  "greeting.subtitle",
  "headline.lead",
  "headline.accent",
  "lede",
  "areasTitle",
  "statement.lead",
  "statement.accent",
  "cta.title",
  "cta.body",
  "cta.button",
  "photo",
]

/** The animation a selection key carries, if any. */
function animationOf(design: ReturnType<typeof useCurrent>, key: string): ElementAnimation | undefined {
  if (key.startsWith("el:")) return findElement(design.elements, key.slice(3))?.animation
  return design.overrides?.[key]?.animation
}

/** Sets or clears the animation on every picked key, in one undo step. */
function applyToKeys(keys: string[], anim: ElementAnimation | null) {
  edit((d) => {
    for (const key of keys) {
      if (key.startsWith("el:")) {
        d.elements = updateElement(d.elements, key.slice(3), (el) => ({ ...el, animation: anim ?? undefined }))
      } else {
        d.overrides = { ...d.overrides, [key]: { ...d.overrides?.[key], animation: anim ?? undefined } }
      }
    }
  })
}

/**
 * The Motion panel (Stage 7): elements entering their page with presets
 * and timing, the page itself arriving, and a preview that composites
 * frames exactly as the exports will. It loads on demand like Smart
 * help and Bulk, so the first-load budget holds.
 */
export function MotionPanel() {
  const design = useCurrent()
  const selected = useEditor((s) => s.selected)
  const multi = useEditor((s) => s.multi)
  const [previewOpen, setPreviewOpen] = useState(false)

  const keys = multi.length ? multi : selected ? [selected] : []
  const primary = selected ? animationOf(design, selected) : undefined
  const selectedEl = selected?.startsWith("el:") ? findElement(design.elements, selected.slice(3)) : null
  const isText = selected ? kindOfKey(selected) === "text" || selectedEl?.type === "text" : false
  const selectionName = !selected
    ? null
    : selectedEl
      ? elementName(selectedEl)
      : selected === "photo"
        ? "Photo"
        : pathLabel(selected)
  const pageEnter = design.motion?.enter
  const pages = pageCount(design)
  const pageName = pages > 1 ? allPages(design)[pageIndexOf(design)].name : null

  const stagger = () => {
    const preset = primary?.preset ?? "fade"
    edit((d) => {
      const slots = STAGGER_SLOTS.filter((path) => path === "photo" || slotHasWords(d, path))
      const els = d.elements.filter((el) => !el.hidden)
      const total = slots.length + els.length
      const step = total > 1 ? Math.min(0.12, 1.8 / (total - 1)) : 0
      let i = 0
      for (const path of slots) {
        // A slot a free element is bound to is animated as the element.
        if (els.some((el) => el.binding === path)) continue
        d.overrides = { ...d.overrides, [path]: { ...d.overrides?.[path], animation: defaultAnimation(preset, round2(i++ * step)) } }
      }
      const ids = new Set(els.map((el) => el.id))
      d.elements = d.elements.map((el) =>
        ids.has(el.id) ? { ...el, animation: defaultAnimation(preset, round2(i++ * step)) } : el,
      )
    })
  }

  const clearAll = () => {
    edit((d) => {
      const strip = (list: CanvasElement[]): CanvasElement[] =>
        list.map((el) => ({ ...el, animation: undefined, children: el.children ? strip(el.children) : undefined }))
      d.elements = strip(d.elements)
      if (d.overrides) {
        d.overrides = Object.fromEntries(Object.entries(d.overrides).map(([k, o]) => [k, { ...o, animation: undefined }]))
      }
      if (d.motion) d.motion = { ...d.motion, enter: undefined }
    })
  }

  return (
    <div>
      <PanelHeader title="Motion" sub="Posts and stories that move. Pick an element, choose how it enters, then play it." />
      <div className="px-5">
        <Section title="Animate element">
          {selectionName ? (
            <p className="-mt-1 text-[12.5px] leading-[1.45] text-fg-3">
              <span className="font-[700] text-fg">{selectionName}</span>
              {keys.length > 1 ? ` and ${keys.length - 1} more` : ""} — how {keys.length > 1 ? "they enter" : "it enters"} the page.
            </p>
          ) : (
            <p className="-mt-1 text-[12.5px] leading-[1.45] text-fg-3">
              Click an element or a piece of text on the canvas, then choose how it enters. Shift-click picks several at once.
            </p>
          )}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Enter preset">
            <Chip on={!!selected && !primary} onClick={() => keys.length && applyToKeys(keys, null)}>
              None
            </Chip>
            {ENTER_PRESETS.map((p) => (
              <Chip
                key={p.id}
                on={primary?.preset === p.id}
                title={p.id === "typewriter" && selected && !isText ? "Typewriter is for text" : p.hint}
                onClick={() => {
                  if (!keys.length) return
                  if (p.id === "typewriter" && !isText) return
                  applyToKeys(keys, { ...defaultAnimation(p.id), delay: primary?.delay ?? 0 })
                }}
              >
                {p.label}
              </Chip>
            ))}
          </div>
          {primary && (
            <>
              <Slider
                label="Delay"
                value={primary.delay}
                min={0}
                max={3}
                step={0.05}
                format={secondsLabel}
                defaultValue={0}
                onChange={(v) => patchKeys(keys, { delay: v }, "anim-delay")}
              />
              <Slider
                label="Duration"
                value={primary.duration}
                min={0.2}
                max={3}
                step={0.05}
                format={secondsLabel}
                defaultValue={ENTER_PRESETS.find((p) => p.id === primary.preset)?.duration}
                onChange={(v) => patchKeys(keys, { duration: v }, "anim-duration")}
              />
              <Segmented
                label="Ease"
                size="sm"
                value={primary.ease ?? "ease-out"}
                options={EASES.map((e) => ({ value: e.id, label: e.label }))}
                onChange={(v: EaseName) => patchKeys(keys, { ease: v })}
              />
            </>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={stagger}>
              <Sparkles size={15} /> Stagger all
            </Button>
            <Button onClick={clearAll}>
              <Trash2 size={15} /> Clear all
            </Button>
          </div>
          <p className="text-[12px] leading-[1.45] text-fg-3">
            Stagger all gives every element the picked preset, one after another. Clear all takes the animation off this page.
          </p>
        </Section>

        <Section title="Page">
          <p className="-mt-1 text-[12.5px] leading-[1.45] text-fg-3">
            The page as a whole arriving{pageName ? ` — this is ${pageName}` : ""}, under the elements&apos; own enters.
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Page enter preset">
            <Chip
              on={!pageEnter}
              onClick={() =>
                edit((d) => {
                  d.motion = { ...d.motion, enter: undefined }
                })
              }
            >
              None
            </Chip>
            {ENTER_PRESETS.filter((p) => p.id !== "typewriter").map((p) => (
              <Chip
                key={p.id}
                on={pageEnter?.preset === p.id}
                title={p.hint}
                onClick={() =>
                  edit((d) => {
                    d.motion = {
                      ...d.motion,
                      enter: { preset: p.id as Exclude<EnterPreset, "typewriter">, duration: pageEnter?.duration ?? p.duration, ease: p.ease },
                    }
                  })
                }
              >
                {p.label}
              </Chip>
            ))}
          </div>
          {pageEnter && (
            <Slider
              label="Page duration"
              value={pageEnter.duration}
              min={0.2}
              max={2}
              step={0.05}
              format={secondsLabel}
              defaultValue={0.6}
              onChange={(v) =>
                edit((d) => {
                  if (d.motion?.enter) d.motion = { ...d.motion, enter: { ...d.motion.enter, duration: v } }
                }, "page-enter-duration")
              }
            />
          )}
        </Section>

        <TimelineSection />

        <ExportSection />

        <div className="grid gap-2 pb-6 pt-4">
          <Button variant="primary" onClick={() => setPreviewOpen(true)}>
            <Play size={15} /> Play preview
          </Button>
          <p className="text-center text-[12px] leading-[1.45] text-fg-3">The preview plays exactly what a motion export will hold.</p>
        </div>
      </div>
      <MotionPreview open={previewOpen} onClose={() => setPreviewOpen(false)} />
    </div>
  )
}

/**
 * The story timeline: how long each page stays and how it arrives
 * from the one before. Durations left alone follow the page's own
 * animation; setting one pins it.
 */
function TimelineSection() {
  const design = useCurrent()
  const pages = allPages(design)
  const at = pageIndexOf(design)
  const durations = pages.map((_, i) => pageDuration(pageDesign(design, i)))
  const total = durations.reduce((a, b) => a + b, 0)
  const openMotion = pageMotionOf(design, at)
  const openTransition = at > 0 ? (openMotion?.transition ?? DEFAULT_TRANSITION) : "none"

  return (
    <Section title="Timeline" count={pages.length > 1 ? pages.length : undefined}>
      <p className="-mt-1 text-[12.5px] leading-[1.45] text-fg-3">
        {pages.length > 1
          ? `The whole story plays ${secondsLabel(total)}. Each page stays for its duration, then the next arrives.`
          : "How long the page plays. Add pages in the Size panel to make a story, each with its own duration and transition."}
      </p>
      <ul className="grid gap-1.5" aria-label="Story timeline">
        {pages.map((p, i) => {
          const motion = pageMotionOf(design, i)
          const explicit = motion?.duration != null
          return (
            <li
              key={p.id}
              className={cx("grid gap-1.5 rounded-[14px] bg-card-2/70 p-2 pl-3", i === at && pages.length > 1 && "shadow-[inset_0_0_0_2px_var(--fg)]")}
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="min-w-0 flex-1 truncate text-left text-[13px] font-[700]"
                  aria-label={`Open ${p.name}`}
                  onClick={() => edit((d) => void goToPage(d, i), "page")}
                >
                  {pages.length > 1 ? `${i + 1}. ${p.name}` : p.name}
                </button>
                {explicit && (
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Automatic duration for ${p.name}`}
                    title="Back to the automatic duration"
                    onClick={() => edit((d) => setPageMotion(d, i, { duration: undefined }))}
                  >
                    <RotateCcw size={13} />
                  </Button>
                )}
                <div className="w-[128px] flex-none">
                  <NumberField
                    ariaLabel={`Duration of ${p.name} in seconds`}
                    value={durations[i]}
                    min={0.5}
                    max={30}
                    step={0.5}
                    suffix="s"
                    onChange={(v) => edit((d) => setPageMotion(d, i, { duration: v }), `page-duration:${i}`)}
                  />
                </div>
              </div>
              {i > 0 && (
                <div className="flex items-center gap-2">
                  <span className="flex-1 text-[12px] font-[600] text-fg-3">Arrives by</span>
                  <div className="w-[132px] flex-none">
                    <Select
                      ariaLabel={`Transition into ${p.name}`}
                      value={motion?.transition ?? DEFAULT_TRANSITION}
                      options={TRANSITIONS.map((t) => ({ value: t.id, label: t.label, hint: t.hint }))}
                      onChange={(v: TransitionKind) => edit((d) => setPageMotion(d, i, { transition: v }))}
                    />
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {openTransition !== "none" && (
        <Slider
          label="Transition time"
          value={openMotion?.transitionDuration ?? DEFAULT_TRANSITION_DURATION}
          min={0.2}
          max={1.5}
          step={0.05}
          format={secondsLabel}
          defaultValue={DEFAULT_TRANSITION_DURATION}
          onChange={(v) => edit((d) => setPageMotion(d, at, { transitionDuration: v }), "transition-duration")}
        />
      )}
    </Section>
  )
}

const round2 = (v: number) => Math.round(v * 100) / 100

const EXPORT_WIDTHS = [540, 720, 1080]

/**
 * Export the story as a moving file, encoded in the browser: MP4 and
 * WebM through WebCodecs, GIF/APNG/animated WebP from still frames.
 * The encoder code loads only when an export starts.
 */
function ExportSection() {
  const design = useCurrent()
  const [format, setFormat] = useState<MotionFormat>("mp4")
  const [width, setWidth] = useState(720)
  const [fps, setFps] = useState(30)
  const [quality, setQuality] = useState(0.7)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<string | null>(null)

  const shape = formatOf(design)
  const outWidth = format === "gif" ? Math.min(width, GIF_MAX_WIDTH) : width
  const outHeight = Math.round((outWidth * shape.h) / shape.w / 2) * 2
  const pages = allPages(design)
  const total = pages.reduce((sum, _, i) => sum + pageDuration(pageDesign(design, i)), 0)
  const picked = MOTION_FORMATS.find((f) => f.id === format)!

  const run = async () => {
    setBusy(true)
    setProgress(0)
    setResult(null)
    try {
      const { exportMotion } = await import("@/lib/motion-export")
      const out = await exportMotion(design, { format, width, fps, quality, onProgress: setProgress })
      download(out.blob, `${fileNameFor(design.name)}.${out.ext}`)
      const size = out.blob.size > 1024 * 1024 ? `${(out.blob.size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(out.blob.size / 1024))} KB`
      setResult(
        `${out.ext.toUpperCase()} saved — ${size}, ${secondsLabel(total)} long, made in ${out.seconds.toFixed(1)}s.${out.note ? ` ${out.note}` : ""}`,
      )
    } catch (e) {
      setResult(e instanceof Error ? e.message : "The export could not be made.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Section title="Export">
      <p className="-mt-1 text-[12.5px] leading-[1.45] text-fg-3">
        The whole story as a moving file, made here in the browser. {picked.hint}.
      </p>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Motion export format">
        {MOTION_FORMATS.map((f) => (
          <Chip key={f.id} on={format === f.id} title={f.hint} onClick={() => setFormat(f.id)}>
            {f.label}
          </Chip>
        ))}
      </div>
      <Select
        label="Size"
        value={String(width)}
        options={EXPORT_WIDTHS.map((w) => ({
          value: String(w),
          label: `${format === "gif" ? Math.min(w, GIF_MAX_WIDTH) : w} × ${Math.round(((format === "gif" ? Math.min(w, GIF_MAX_WIDTH) : w) * shape.h) / shape.w / 2) * 2}`,
          hint: w === 540 ? "Lightest" : w === 720 ? "Good for stories" : "Sharpest",
        }))}
        onChange={(v: string) => setWidth(Number(v))}
      />
      <Segmented
        label="Frames"
        size="sm"
        value={String(fps)}
        options={[
          { value: "24", label: "24 fps" },
          { value: "30", label: "30 fps" },
        ]}
        onChange={(v: string) => setFps(Number(v))}
      />
      {format === "gif" && (
        <p className="text-[12px] leading-[1.45] text-fg-3">GIFs are capped at {GIF_MAX_WIDTH}px wide and {GIF_MAX_FPS} fps so the file stays sendable.</p>
      )}
      {format !== "apng" && format !== "gif" && (
        <Slider label="Quality" value={quality} min={0.2} max={1} step={0.05} format={(v) => `${Math.round(v * 100)}%`} defaultValue={0.7} onChange={setQuality} />
      )}
      <Button variant="primary" onClick={run} disabled={busy}>
        <Download size={15} /> {busy ? `Making ${picked.label}… ${Math.round(progress * 100)}%` : `Export ${picked.label} · ${outWidth} × ${outHeight}`}
      </Button>
      {result && (
        <p className="text-[12px] leading-[1.45] text-fg-3" role="status">
          {result}
        </p>
      )}
    </Section>
  )
}

/** Patches timing fields on every picked key that is animated. */
function patchKeys(keys: string[], patch: Partial<ElementAnimation>, coalesce?: string) {
  edit((d) => {
    for (const key of keys) {
      if (key.startsWith("el:")) {
        d.elements = updateElement(d.elements, key.slice(3), (el) =>
          el.animation ? { ...el, animation: { ...el.animation, ...patch } } : el,
        )
      } else if (d.overrides?.[key]?.animation) {
        d.overrides = { ...d.overrides, [key]: { ...d.overrides[key], animation: { ...d.overrides[key].animation!, ...patch } } }
      }
    }
  }, coalesce)
}

/** True when a content slot holds words worth animating. */
function slotHasWords(design: ReturnType<typeof useCurrent>, path: string): boolean {
  const value = path.split(".").reduce<unknown>((o, k) => (o == null ? o : (o as Record<string, unknown>)[k]), design.content)
  return typeof value === "string" && value.trim().length > 0
}
