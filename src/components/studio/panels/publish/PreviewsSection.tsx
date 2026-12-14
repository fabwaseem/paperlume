"use client"

import { Eye, Heart, MessageCircle, MoreHorizontal, Send } from "lucide-react"
import { useState } from "react"
import type { Design } from "@/lib/design"
import { useT } from "@/lib/i18n"
import { formatOf } from "@/lib/formats"
import { cropWarning, foldedCaption, PREVIEWS, STORY_SAFE, type PreviewKind } from "@/lib/previews"
import { captionFor, PLATFORMS, platformOf, type PlatformId } from "@/lib/schedule"
import { useCurrent } from "@/lib/store"
import { Thumb } from "../../Thumb"
import { Chip, Section, Segmented } from "../../ui"

/**
 * Platform previews (Stage 9): feed, grid and story, close to how each
 * platform shows the design, so a crop or a covered word is caught
 * before posting rather than after.
 */
export function PreviewsSection() {
  const t = useT()
  const design = useCurrent()
  const [platform, setPlatform] = useState<PlatformId>("instagram")
  const [kind, setKind] = useState<PreviewKind>("feed")
  const spec = PREVIEWS[platform]
  const kinds: { value: PreviewKind; label: string }[] = [
    { value: "feed", label: "Feed" },
    ...(spec.grid ? [{ value: "grid" as PreviewKind, label: "Grid" }] : []),
    ...(spec.story ? [{ value: "story" as PreviewKind, label: "Story" }] : []),
  ]
  const shown = kinds.some((k) => k.value === kind) ? kind : "feed"
  const f = formatOf(design)
  const warning = shown === "feed" ? cropWarning(f.w / f.h, platform) : null

  return (
    <Section title={t("publish.previews")} icon={<Eye size={15} />}>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Preview platform">
        {PLATFORMS.map((p) => (
          <Chip key={p.id} on={platform === p.id} onClick={() => setPlatform(p.id)}>
            {p.name}
          </Chip>
        ))}
      </div>
      <Segmented<PreviewKind> label="Preview kind" value={shown} onChange={setKind} options={kinds} />
      {shown === "feed" && <FeedPreview design={design} platform={platform} />}
      {shown === "grid" && <GridPreview design={design} platform={platform} />}
      {shown === "story" && <StoryPreview design={design} platform={platform} />}
      {warning && <p className="text-[12px] leading-[1.45] text-amber-700 dark:text-amber-400">{warning}</p>}
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Close to how {platformOf(platform).name} shows it today. Platforms change their apps, so treat this as a
        rehearsal, not a promise.
      </p>
    </Section>
  )
}

const HANDLE = (design: Design) =>
  design.content.socials.instagram.replace(/^@/, "") || design.content.brand.name.toLowerCase().replace(/[^a-z0-9]+/g, "") || "yourname"

/** The design centre-cropped into a box of the given aspect, as feeds crop it. */
function Cropped({ design, aspect, width }: { design: Design; aspect: number; width: number }) {
  const f = formatOf(design)
  const designAspect = f.w / f.h
  const height = width / aspect
  // Render the thumb at whichever size covers the box, then centre it.
  const thumbW = designAspect > aspect ? height * designAspect : width
  const thumbH = thumbW / designAspect
  return (
    <div className="relative overflow-hidden bg-card-2" style={{ width, height }}>
      <div className="absolute" style={{ left: (width - thumbW) / 2, top: (height - thumbH) / 2 }}>
        <Thumb design={design} width={Math.round(thumbW)} />
      </div>
    </div>
  )
}

function FeedPreview({ design, platform }: { design: Design; platform: PlatformId }) {
  const width = 300
  const caption = foldedCaption(captionFor(design), platform)
  return (
    <div className="mx-auto w-[300px] overflow-hidden rounded-[18px] border border-hair bg-card" aria-label={`${platformOf(platform).name} feed preview`}>
      <div className="flex items-center gap-2 px-3 py-2.5">
        <span className="grid size-8 place-items-center rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-violet-600 text-[11px] font-[800] text-white">
          {design.content.brand.name.slice(0, 1) || "P"}
        </span>
        <span className="flex-1 truncate text-[13px] font-[700]">{HANDLE(design)}</span>
        <MoreHorizontal size={16} className="text-fg-3" />
      </div>
      <Cropped design={design} aspect={PREVIEWS[platform].feedAspect} width={width} />
      <div className="flex items-center gap-3.5 px-3 pt-2.5 text-fg-2">
        <Heart size={19} />
        <MessageCircle size={19} />
        <Send size={18} />
      </div>
      <p className="whitespace-pre-line px-3 pb-3 pt-1.5 text-[12.5px] leading-[1.45]">
        <span className="font-[700]">{HANDLE(design)}</span> {caption.text}
        {caption.folded && <span className="text-fg-3"> … more</span>}
      </p>
    </div>
  )
}

function GridPreview({ design, platform }: { design: Design; platform: PlatformId }) {
  const cell = 98
  const aspect = platform === "pinterest" ? 2 / 3 : 3 / 4
  return (
    <div className="mx-auto w-[300px]" aria-label={`${platformOf(platform).name} grid preview`}>
      <div className="flex items-center gap-3 px-1 pb-2.5">
        <span className="grid size-12 place-items-center rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-violet-600 text-[15px] font-[800] text-white">
          {design.content.brand.name.slice(0, 1) || "P"}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[13.5px] font-[750]">{HANDLE(design)}</p>
          <p className="text-[11.5px] text-fg-3">Your newest post lands first, top left.</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-[3px] overflow-hidden rounded-[14px]">
        <Cropped design={design} aspect={aspect} width={cell} />
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            className="bg-card-2"
            style={{ width: cell, height: cell / aspect, opacity: 0.45 + (i % 3) * 0.18 }}
            aria-hidden
          />
        ))}
      </div>
    </div>
  )
}

function StoryPreview({ design, platform }: { design: Design; platform: PlatformId }) {
  const width = 220
  const height = (width * 16) / 9
  return (
    <div
      className="relative mx-auto overflow-hidden rounded-[22px] border border-hair bg-black"
      style={{ width, height }}
      aria-label={`${platformOf(platform).name} story preview`}
    >
      <div className="absolute inset-0 grid place-items-center">
        <Cropped design={design} aspect={9 / 16} width={width} />
      </div>
      {/* The interface overlay: progress bar, profile row, reply box. */}
      <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/45 to-transparent px-3 pb-6 pt-2.5">
        <div className="h-[3px] overflow-hidden rounded-full bg-white/35">
          <div className="h-full w-1/3 rounded-full bg-white" />
        </div>
        <div className="mt-2.5 flex items-center gap-2 text-white">
          <span className="grid size-7 place-items-center rounded-full bg-white/25 text-[10px] font-[800]">
            {design.content.brand.name.slice(0, 1) || "P"}
          </span>
          <span className="truncate text-[12px] font-[700]">{HANDLE(design)}</span>
          <span className="text-[11px] text-white/70">2h</span>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent px-3 pb-3 pt-8">
        <div className="flex items-center gap-2.5">
          <span className="flex-1 rounded-full border border-white/60 px-3 py-2 text-[11.5px] text-white/85">
            Reply to {HANDLE(design)}…
          </span>
          <Heart size={20} className="text-white" />
          <Send size={18} className="text-white" />
        </div>
      </div>
      {/* Safe-zone guides: words under the overlay are hard to read. */}
      <div
        className="pointer-events-none absolute inset-x-0 border-y border-dashed border-white/50"
        style={{ top: `${STORY_SAFE.top * 100}%`, bottom: `${STORY_SAFE.bottom * 100}%` }}
        aria-hidden
      />
      <p className="absolute right-2 top-[15%] rounded bg-black/55 px-1.5 py-0.5 text-[9.5px] font-[650] text-white">
        keep words inside
      </p>
    </div>
  )
}
