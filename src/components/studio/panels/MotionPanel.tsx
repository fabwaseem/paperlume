"use client"

import { Play, Sparkles, Trash2 } from "lucide-react"
import { useState } from "react"
import { kindOfKey, pathLabel, useEditor } from "@/lib/editor"
import { elementName, findElement, updateElement, type CanvasElement } from "@/lib/elements"
import { defaultAnimation, EASES, ENTER_PRESETS, secondsLabel, type EaseName, type ElementAnimation, type EnterPreset } from "@/lib/motion"
import { allPages, pageCount, pageIndexOf } from "@/lib/pages"
import { useCurrent, useStudio } from "@/lib/store"
import { MotionPreview } from "../MotionPreview"
import { Button, Chip, PanelHeader, Section, Segmented, Slider } from "../ui"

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

const round2 = (v: number) => Math.round(v * 100) / 100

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
