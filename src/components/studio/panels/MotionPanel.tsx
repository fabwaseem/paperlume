"use client"

import { Download, Music, Play, RotateCcw, Sparkles, Trash2, Volume2, VolumeX } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { kindOfKey, pathLabel, useEditor } from "@/lib/editor"
import { elementName, findElement, newElement, updateElement, type CanvasElement } from "@/lib/elements"
import { isLottieData, playSticker, stickerCover } from "@/lib/lottie"
import { BUILTIN_STICKERS } from "@/lib/stickers"
import { BASE_WIDTH, baseHeight, formatOf } from "@/lib/formats"
import { download, fileNameFor } from "@/lib/exporter"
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
import { MUSIC_LOOPS, decodeAudio, detectBpm } from "@/lib/music"
import { captureFrame } from "@/lib/video"
import { allPages, goToPage, pageCount, pageDesign, pageIndexOf, pageMotionOf, setPageMotion } from "@/lib/pages"
import { useCurrent, useStudio } from "@/lib/store"
import { MotionPreview } from "../MotionPreview"
import { Button, Chip, cx, NumberField, PanelHeader, Section, Segmented, Select, Slider, Toggle } from "../ui"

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

        {selectedEl?.type === "video" && <VideoSection el={selectedEl} />}

        <StickersSection selected={selectedEl?.type === "sticker" ? selectedEl : null} />

        <MusicSection />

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

/**
 * The picked video's own settings: where it starts and ends in the
 * clip, its sound, looping, and the still that stands in for it.
 */
function VideoSection({ el }: { el: CanvasElement }) {
  const settings = el.video ?? { trimStart: 0, duration: 0 }
  const duration = settings.duration || 0
  const patch = (p: Partial<typeof settings>, key?: string) =>
    edit((d) => {
      d.elements = updateElement(d.elements, el.id, (e) => ({ ...e, video: { ...(e.video ?? settings), ...p } }))
    }, key)

  const useCurrentFrame = async () => {
    const video = document.querySelector<HTMLVideoElement>(`.desk [data-el-id="${el.id}"] video`)
    if (!video) return
    const cover = await captureFrame(video, video.currentTime)
    patch({ cover })
  }

  return (
    <Section title="Video">
      <p className="-mt-1 text-[12.5px] leading-[1.45] text-fg-3">
        {elementName(el)} — {secondsLabel(duration)} of clip. Trim it to the part that plays on this page.
      </p>
      <Slider
        label="Trim start"
        value={settings.trimStart}
        min={0}
        max={Math.max(0.1, duration - 0.1)}
        step={0.1}
        format={secondsLabel}
        defaultValue={0}
        onChange={(v) => patch({ trimStart: Math.min(v, (settings.trimEnd ?? duration) - 0.1) }, "video-trim-start")}
      />
      <Slider
        label="Trim end"
        value={settings.trimEnd ?? duration}
        min={0.1}
        max={Math.max(0.2, duration)}
        step={0.1}
        format={secondsLabel}
        defaultValue={duration}
        onChange={(v) => patch({ trimEnd: v >= duration ? undefined : Math.max(v, settings.trimStart + 0.1) }, "video-trim-end")}
      />
      <Toggle
        label={settings.muted ? "Muted" : "Sound on"}
        hint={settings.muted ? "The clip plays silently" : "The clip's sound joins the export"}
        icon={settings.muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        checked={!settings.muted}
        onChange={(on) => patch({ muted: !on })}
      />
      <Toggle
        label="Loop the clip"
        hint="Start again when the trim ends, until the page is done"
        checked={settings.loop !== false}
        onChange={(on) => patch({ loop: on })}
      />
      <Button onClick={useCurrentFrame}>Use current frame as cover</Button>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        The cover is the still shown in thumbnails and still exports. The clip itself plays in the preview and motion exports.
      </p>
    </Section>
  )
}

/**
 * Background music for the whole story. The built-in tracks are
 * generated in the browser — no library to fetch, nothing to licence —
 * and a person's own audio file works too. The tempo drives the
 * beat-synced cut: page durations snapped to whole beats.
 */
function MusicSection() {
  const design = useCurrent()
  const music = design.music
  const fileInput = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [snapped, setSnapped] = useState<string | null>(null)

  const setMusic = (m: typeof music) =>
    edit((d) => {
      d.music = m
    })

  const addFile = async (file: File) => {
    setError(null)
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error("That audio file is over 20 MB. A smaller file fits in a design.")
      const src = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = () => reject(new Error("That file could not be read."))
        reader.readAsDataURL(file)
      })
      const buffer = await decodeAudio(src)
      setMusic({
        kind: "file",
        name: file.name.replace(/\.[^.]+$/, ""),
        src,
        bpm: detectBpm(buffer) ?? 100,
        volume: 0.8,
        fadeIn: 0.3,
        fadeOut: 0.6,
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : "That audio could not be added.")
    }
  }

  /** Page durations to whole beats, so every cut lands on the music. */
  const snapToBeat = () => {
    if (!music) return
    const beat = 60 / music.bpm
    edit((d) => {
      const pages = allPages(d)
      pages.forEach((_, i) => {
        const current = pageDuration(pageDesign(d, i))
        const beats = Math.max(2, Math.round(current / beat))
        setPageMotion(d, i, { duration: round2(beats * beat) })
      })
    })
    setSnapped(`Cuts snapped to the beat at ${music.bpm} bpm. Undo brings the old durations back.`)
  }

  return (
    <Section title="Music">
      <p className="-mt-1 text-[12.5px] leading-[1.45] text-fg-3">
        A track under the whole story, in the preview and in MP4/WebM exports. The built-in tracks are made here in the browser, free to use
        anywhere.
      </p>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Background music">
        <Chip on={!music} onClick={() => setMusic(undefined)}>
          None
        </Chip>
        {MUSIC_LOOPS.map((loop) => (
          <Chip
            key={loop.id}
            on={music?.kind === "loop" && music.loopId === loop.id}
            title={`${loop.hint} · ${loop.bpm} bpm`}
            onClick={() =>
              setMusic({
                kind: "loop",
                loopId: loop.id,
                name: loop.name,
                bpm: loop.bpm,
                volume: music?.volume ?? 0.8,
                fadeIn: music?.fadeIn ?? 0.3,
                fadeOut: music?.fadeOut ?? 0.6,
              })
            }
          >
            {loop.name}
          </Chip>
        ))}
        <Chip on={music?.kind === "file"} onClick={() => fileInput.current?.click()}>
          <Music size={13} /> {music?.kind === "file" ? music.name : "Your own track"}
        </Chip>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="audio/*"
        className="hidden"
        aria-label="Choose an audio file"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ""
          if (file) void addFile(file)
        }}
      />
      {error && <p className="text-[12px] leading-[1.45] text-fg-3">{error}</p>}
      {music && (
        <>
          <Slider
            label="Volume"
            value={music.volume}
            min={0}
            max={1}
            step={0.05}
            format={(v) => `${Math.round(v * 100)}%`}
            defaultValue={0.8}
            onChange={(v) => edit((d) => void (d.music && (d.music = { ...d.music, volume: v })), "music-volume")}
          />
          <Slider
            label="Fade in"
            value={music.fadeIn}
            min={0}
            max={3}
            step={0.1}
            format={secondsLabel}
            defaultValue={0.3}
            onChange={(v) => edit((d) => void (d.music && (d.music = { ...d.music, fadeIn: v })), "music-fade-in")}
          />
          <Slider
            label="Fade out"
            value={music.fadeOut}
            min={0}
            max={3}
            step={0.1}
            format={secondsLabel}
            defaultValue={0.6}
            onChange={(v) => edit((d) => void (d.music && (d.music = { ...d.music, fadeOut: v })), "music-fade-out")}
          />
          <div className="flex items-center gap-2">
            <span className="flex-1 text-[12.5px] font-[600] text-fg-3">Tempo</span>
            <div className="w-[128px] flex-none">
              <NumberField
                ariaLabel="Music tempo in beats per minute"
                value={music.bpm}
                min={40}
                max={220}
                step={1}
                suffix="bpm"
                onChange={(v) => edit((d) => void (d.music && (d.music = { ...d.music, bpm: v })), "music-bpm")}
              />
            </div>
          </div>
          <Button onClick={snapToBeat}>Snap cuts to the beat</Button>
          {snapped && (
            <p className="text-[12px] leading-[1.45] text-fg-3" role="status">
              {snapped}
            </p>
          )}
        </>
      )}
    </Section>
  )
}

/** A sticker playing small in the panel grid. */
function StickerThumb({ data }: { data: unknown }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const container = ref.current
    if (!container) return
    let anim: { destroy: () => void } | null = null
    let dropped = false
    void playSticker(container, data).then((a) => {
      if (dropped) a.destroy()
      else anim = a
    })
    return () => {
      dropped = true
      anim?.destroy()
      container.replaceChildren()
    }
  }, [data])
  return <div ref={ref} className="pointer-events-none h-14 w-14" aria-hidden />
}

/**
 * Animated stickers: the built-in set, authored as Lottie data in the
 * app, plus a person's own Lottie JSON. Picking one drops it in the
 * middle of the page, playing.
 */
function StickersSection({ selected }: { selected: CanvasElement | null }) {
  const design = useCurrent()
  const fileInput = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  const add = async (name: string, data: unknown) => {
    setError(null)
    const cover = await stickerCover(data).catch(() => undefined)
    const el = newElement("sticker")
    el.name = name
    el.sticker = { name, data, speed: 1, loop: true, cover }
    const pageH = baseHeight(formatOf(design))
    el.x = Math.round((BASE_WIDTH - el.w) / 2)
    el.y = Math.round((pageH - el.h) / 2)
    edit((d) => {
      d.elements = [...d.elements, el]
    }, "add:sticker")
    useEditor.getState().select(`el:${el.id}`, "element")
  }

  const addFile = async (file: File) => {
    try {
      const data: unknown = JSON.parse(await file.text())
      if (!isLottieData(data)) throw new Error("That file is not a Lottie animation.")
      await add(file.name.replace(/\.[^.]+$/, "") || "Sticker", data)
    } catch (e) {
      setError(e instanceof Error ? e.message : "That sticker could not be added.")
    }
  }

  const patch = (p: Partial<NonNullable<CanvasElement["sticker"]>>, key?: string) => {
    if (!selected) return
    edit((d) => {
      d.elements = updateElement(d.elements, selected.id, (e) => ({ ...e, sticker: { ...e.sticker!, ...p } }))
    }, key)
  }

  return (
    <Section title="Stickers">
      <p className="-mt-1 text-[12.5px] leading-[1.45] text-fg-3">
        Animated stickers for the page. The built-in set is made here in the app; your own Lottie JSON works too.
      </p>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Animated stickers">
        {BUILTIN_STICKERS.map((sticker) => (
          <button
            key={sticker.id}
            type="button"
            aria-label={`Add ${sticker.name} sticker`}
            title={sticker.name}
            onClick={() => void add(sticker.name, sticker.data)}
            className="press grid place-items-center rounded-[14px] bg-card-2/70 py-2 transition-colors hover:bg-card-2"
          >
            <StickerThumb data={sticker.data} />
            <span className="px-1 text-center text-[11px] font-[600] leading-tight text-fg-3">{sticker.name}</span>
          </button>
        ))}
      </div>
      <Button onClick={() => fileInput.current?.click()}>Add your own Lottie sticker</Button>
      <input
        ref={fileInput}
        type="file"
        accept=".json,application/json"
        className="hidden"
        aria-label="Choose a Lottie JSON file"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ""
          if (file) void addFile(file)
        }}
      />
      {error && <p className="text-[12px] leading-[1.45] text-fg-3">{error}</p>}
      {selected?.sticker && (
        <>
          <Slider
            label="Sticker speed"
            value={selected.sticker.speed ?? 1}
            min={0.25}
            max={2.5}
            step={0.25}
            format={(v) => `${v}×`}
            defaultValue={1}
            onChange={(v) => patch({ speed: v }, "sticker-speed")}
          />
          <Toggle
            label="Loop the sticker"
            hint="Play it again when it ends, until the page is done"
            checked={selected.sticker.loop !== false}
            onChange={(on) => patch({ loop: on })}
          />
        </>
      )}
    </Section>
  )
}
