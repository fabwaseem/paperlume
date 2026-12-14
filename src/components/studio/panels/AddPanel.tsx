"use client"

import { Clapperboard, Minus, QrCode, Type } from "lucide-react"
import { useRef, useState } from "react"
import { BASE_WIDTH, baseHeight, formatOf } from "@/lib/formats"
import { newElement, type CanvasElement, type ElementKind } from "@/lib/elements"
import { useEditor } from "@/lib/editor"
import { useCurrent, useStudio } from "@/lib/store"
import { probeVideo } from "@/lib/video"
import { PanelHeader, Section } from "../ui"
import { EmojiPicker, IconPicker, LinePicker, ShapePicker } from "../element-pickers"

/**
 * The Add panel: everything that can go on the page as a free element.
 * Picking one drops it in the middle of the page and selects it, so the
 * handles and the toolbar are there straight away. A text box also puts
 * the caret in it, ready to type. Icons come from the design's Lucide
 * set, the same icons the service areas use.
 */
export function AddPanel() {
  const design = useCurrent()
  const videoInput = useRef<HTMLInputElement>(null)
  const [videoError, setVideoError] = useState<string | null>(null)
  const [videoBusy, setVideoBusy] = useState(false)

  /** A clip from the person's files, sized to its shape, playing muted. */
  const addVideo = async (file: File) => {
    setVideoBusy(true)
    setVideoError(null)
    try {
      const probe = await probeVideo(file)
      const scale = Math.min(720 / probe.width, 720 / probe.height, 1)
      const el = newElement("video")
      el.w = Math.round(probe.width * scale)
      el.h = Math.round(probe.height * scale)
      el.src = probe.src
      el.name = file.name.replace(/\.[^.]+$/, "") || "Video"
      el.video = { trimStart: 0, duration: probe.duration, muted: true, loop: true, cover: probe.cover }
      const pageH = baseHeight(formatOf(design))
      el.x = Math.round((BASE_WIDTH - el.w) / 2)
      el.y = Math.round((pageH - el.h) / 2)
      useStudio.getState().update((d) => {
        d.elements = [...d.elements, el]
      }, "add:video")
      useEditor.getState().select(`el:${el.id}`, "element")
    } catch (e) {
      setVideoError(e instanceof Error ? e.message : "That video could not be added.")
    } finally {
      setVideoBusy(false)
    }
  }

  const add = (type: ElementKind, patch?: Partial<CanvasElement>) => {
    const el = newElement(type)
    if (patch) Object.assign(el, patch)
    if (type === "text") el.text = ""
    const pageH = baseHeight(formatOf(design))
    el.x = Math.round((BASE_WIDTH - el.w) / 2)
    el.y = Math.round((pageH - el.h) / 2)
    useStudio.getState().update((d) => {
      d.elements = [...d.elements, el]
    }, `add:${type}`)
    useEditor.getState().select(`el:${el.id}`, "element")
    if (type === "text") {
      // Let React render the node first, then put the caret in it.
      setTimeout(() => {
        document.querySelector<HTMLElement>(`.desk [data-k="el:${el.id}"]`)?.focus()
      }, 0)
    }
  }

  const rowBtn =
    "press flex h-11 w-full items-center gap-2.5 rounded-[12px] px-3 text-left text-[13.5px] font-[600] text-fg transition-colors hover:bg-card-2"

  return (
    <div>
      <PanelHeader title="Add" sub="Put something new on the page. It lands in the middle, selected, ready to move." />

      <Section title="Text">
        <div className="px-3 pb-1">
          <button type="button" onClick={() => add("text")} className={rowBtn}>
            <Type size={16} className="text-fg-3" />
            Text box
            <span className="ml-auto text-[11.5px] font-[600] text-fg-3">Tap to type</span>
          </button>
        </div>
      </Section>

      <Section title="Shapes">
        <div className="px-3 pb-1">
          <ShapePicker onPick={(shape) => add("shape", { shape })} label={(name) => `Add ${name} shape`} />
        </div>
      </Section>

      <Section title="Lines and arrows">
        <div className="px-3 pb-1">
          <LinePicker onPick={(line) => add("line", { line })} label={(name) => `Add ${name}`} />
        </div>
      </Section>

      <Section title="Icons">
        <div className="px-3 pb-1">
          <IconPicker onPick={(icon) => add("icon", { icon })} label={(name) => `Add ${name} icon`} />
        </div>
      </Section>

      <Section title="Emoji">
        <div className="px-3 pb-1">
          <EmojiPicker onPick={(emoji) => add("emoji", { text: emoji })} label={(e) => `Add ${e} emoji`} />
        </div>
      </Section>

      <Section title="Video">
        <div className="px-3 pb-1">
          <button type="button" onClick={() => videoInput.current?.click()} className={rowBtn} disabled={videoBusy}>
            <Clapperboard size={16} className="text-fg-3" />
            {videoBusy ? "Opening the clip…" : "Video clip"}
            <span className="ml-auto text-[11.5px] font-[600] text-fg-3">Trim it in Motion</span>
          </button>
          <input
            ref={videoInput}
            type="file"
            accept="video/*"
            className="hidden"
            aria-label="Choose a video clip"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ""
              if (file) void addVideo(file)
            }}
          />
          {videoError && <p className="px-3 pt-1 text-[12px] leading-[1.45] text-fg-3">{videoError}</p>}
        </div>
      </Section>

      <Section title="QR code">
        <div className="px-3 pb-1">
          <button type="button" onClick={() => add("qr")} className={rowBtn}>
            <QrCode size={16} className="text-fg-3" />
            QR code
            <span className="ml-auto text-[11.5px] font-[600] text-fg-3">Links to your site</span>
          </button>
        </div>
      </Section>

      <Section title="Divider">
        <div className="px-3 pb-1">
          <button type="button" onClick={() => add("divider")} className={rowBtn}>
            <Minus size={16} className="text-fg-3" />
            Divider
            <span className="ml-auto text-[11.5px] font-[600] text-fg-3">A line across</span>
          </button>
        </div>
      </Section>

      <p className="px-5 pb-5 pt-3 text-[12px] leading-[1.5] text-fg-3">
        Added elements sit above the template. Move, resize and rotate them on the canvas, or change their order in the Layers panel.
      </p>
    </div>
  )
}
