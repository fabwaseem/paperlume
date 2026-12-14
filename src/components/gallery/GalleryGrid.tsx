"use client"

import { useMemo, useSyncExternalStore } from "react"
import { createDesign, type Design } from "@/lib/design"
import { editorLink } from "@/lib/gallery"
import { getTemplate } from "@/templates/registry"
import { Thumb } from "@/components/studio/Thumb"

/** Template cards for the public gallery: a live thumbnail and a link into the editor. */
export function GalleryGrid({ templateIds }: { templateIds: string[] }) {
  // Thumbnails render in the browser; the static page carries the words
  // and links, so search engines read it without running the app.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
  const designs = useMemo<Record<string, Design>>(
    () => (mounted ? Object.fromEntries(templateIds.map((id) => [id, createDesign(id)])) : {}),
    [mounted, templateIds],
  )
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {templateIds.map((id) => {
        const t = getTemplate(id)
        return (
          <a
            key={id}
            href={editorLink(id)}
            className="group overflow-hidden rounded-[18px] border border-hair bg-card transition-shadow hover:shadow-[0_16px_40px_-20px_rgb(0_0_0/0.35)]"
          >
            <div className="grid place-items-center bg-card-2/60 p-3">
              {designs[id] ? <Thumb design={designs[id]} width={220} /> : <div className="h-[180px] w-[220px] animate-pulse rounded-[8px] bg-card-2" aria-hidden />}
            </div>
            <div className="px-3.5 py-3">
              <p className="text-[14px] font-[750]">{t.name}</p>
              <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-[1.45] text-fg-3">{t.description}</p>
              <p className="mt-1.5 text-[12.5px] font-[700] text-fg-2 group-hover:text-fg">Use this template →</p>
            </div>
          </a>
        )
      })}
    </div>
  )
}
