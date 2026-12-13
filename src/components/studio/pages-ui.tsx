"use client"

import { ArrowDown, ArrowUp, BookOpen, Copy, Link2, Link2Off, Plus, Trash2 } from "lucide-react"
import { useState } from "react"
import { FORMATS, formatOf, panoramaSlides } from "@/lib/formats"
import { linkSizes, linkedSizeRefs, sizeKey, unlinkSizes } from "@/lib/linked-sizes"
import { addPage, allPages, deletePage, goToPage, makeDoubleSided, MAX_PAGES, movePage, pageCount, pageDesign, pageIndexOf, renamePage } from "@/lib/pages"
import { useCurrent, useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import { getTemplate } from "@/templates/registry"
import { KINDS } from "@/templates/types"
import { Thumb } from "./Thumb"
import { Button, Chip, cx, fieldCls, Section } from "./ui"

const edit = (recipe: Parameters<ReturnType<typeof useStudio.getState>["update"]>[0], key?: string) => useStudio.getState().update(recipe, key)

/** The pages of the design: a list to open, reorder, rename and delete, and ways to make more. */
export function PagesSection() {
  const design = useCurrent()
  const n = pageCount(design)
  const at = pageIndexOf(design)
  const pages = allPages(design)
  const slides = panoramaSlides(formatOf(design))

  return (
    <Section title="Pages" count={n} defaultOpen={n > 1}>
      <p className="-mt-1 text-[12px] leading-[1.45] text-fg-3">
        Carousels, double-sided print and booklets. Style and size are shared; each page has its own layout and words.
      </p>
      {n > 1 && (
        <ul className="grid gap-1.5" aria-label="Pages">
          {pages.map((p, i) => (
            <li
              key={p.id}
              className={cx("flex items-center gap-1 rounded-[14px] bg-card-2/70 p-1.5 pl-3", i === at && "shadow-[inset_0_0_0_2px_var(--fg)]")}
              aria-current={i === at ? "page" : undefined}
            >
              <button
                type="button"
                className="min-w-0 flex-1 truncate text-left text-[13px] font-[700]"
                aria-label={`Open ${p.name}`}
                onClick={() => edit((d) => void goToPage(d, i), "page")}
              >
                {i + 1}
              </button>
              <input
                aria-label={`Name of page ${i + 1}`}
                defaultValue={p.name}
                key={p.name}
                onBlur={(e) => e.currentTarget.value.trim() !== p.name && edit((d) => renamePage(d, i, e.currentTarget.value), `page-name:${i}`)}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                className={cx(fieldCls, "h-8 min-w-0 flex-[3] px-2 text-[12.5px]")}
              />
              <Button size="icon-sm" variant="ghost" aria-label={`Move ${p.name} earlier`} disabled={i === 0} onClick={() => edit((d) => void movePage(d, i, -1))}>
                <ArrowUp size={14} />
              </Button>
              <Button size="icon-sm" variant="ghost" aria-label={`Move ${p.name} later`} disabled={i === n - 1} onClick={() => edit((d) => void movePage(d, i, 1))}>
                <ArrowDown size={14} />
              </Button>
              <Button size="icon-sm" variant="ghost" aria-label={`Delete ${p.name}`} onClick={() => edit((d) => void deletePage(d, i))}>
                <Trash2 size={14} />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button disabled={n >= MAX_PAGES} onClick={() => edit((d) => void addPage(d, "blank"))}>
          <Plus size={15} /> Add page
        </Button>
        <Button disabled={n >= MAX_PAGES} onClick={() => edit((d) => void addPage(d, "duplicate"))}>
          <Copy size={15} /> Duplicate page
        </Button>
      </div>
      {n === 1 && (
        <Button
          onClick={() => {
            edit((d) => void makeDoubleSided(d))
            toast("Front and back ready. The PDF export has one page for each.", { tone: "success" })
          }}
        >
          <BookOpen size={15} /> Make it double-sided
        </Button>
      )}
      <div className="grid gap-1.5">
        <p className="text-[12px] leading-[1.45] text-fg-3">
          A carousel panorama is one wide canvas that is cut into seamless slides on export. It replaces the layout with a blank page.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {[2, 3].map((count) => (
            <Button
              key={count}
              disabled={n > 1}
              onClick={() => {
                const s = useStudio.getState()
                s.applyTemplate("blank", false)
                s.setPageSize(`panorama-${count}`)
              }}
              aria-pressed={slides === count}
              className={cx(slides === count && "ring-2 ring-fg")}
            >
              Panorama, {count} slides
            </Button>
          ))}
        </div>
      </div>
    </Section>
  )
}

/** Magic resize: sizes kept in step with a master, each remembering its own changes. */
export function LinkedSizesSection() {
  const design = useCurrent()
  const kind = getTemplate(design.templateId).kind
  const [picked, setPicked] = useState<string[]>([])
  const refs = linkedSizeRefs(design)
  const linked = !!design.linked
  const here = sizeKey({ format: design.format, custom: design.custom })
  const multi = pageCount(design) > 1
  const choices = KINDS[kind].formats.map((id) => FORMATS.find((f) => f.id === id)!).filter((f) => f && f.id !== design.format)
  const label = (ref: { format: string; custom?: { w: number; h: number; unit: string } | null }) =>
    FORMATS.find((f) => f.id === ref.format)?.label ?? (ref.custom ? `${ref.custom.w} × ${ref.custom.h} ${ref.custom.unit}` : "Custom size")

  return (
    <Section title="Linked sizes" count={linked ? refs.length : undefined} defaultOpen={linked}>
      {linked ? (
        <>
          <p className="-mt-1 text-[12px] leading-[1.45] text-fg-3">
            Edits to the main size ({label(design.linked!.sizes[design.linked!.master])}) reach every linked size. What you change in one size stays in that size.
          </p>
          <ul className="grid gap-1.5" aria-label="Linked sizes">
            {refs.map((r) => {
              const key = sizeKey(r)
              const on = key === here
              const master = key === design.linked!.master
              return (
                <li key={key}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => useStudio.getState().setPageSize(r.format, r.custom)}
                    className={cx("press flex w-full items-center justify-between gap-2 rounded-[14px] px-3 py-2 text-left text-[13px] font-[700]", on ? "bg-fg text-bg" : "bg-card-2/70 hover:bg-card-2")}
                  >
                    <span className="truncate">{label(r)}</span>
                    {master && <span className="flex-none rounded-full bg-volt px-1.5 py-0.5 text-[10px] font-[800] uppercase tracking-wide text-ink">Main</span>}
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="text-[12px] leading-[1.45] text-fg-3">Pick any size in the Size list to open it. It joins the link.</p>
          <Button
            onClick={() => {
              edit((d) => unlinkSizes(d))
              toast("Sizes unlinked. The open size stays as it is.")
            }}
          >
            <Link2Off size={15} /> Unlink sizes
          </Button>
        </>
      ) : (
        <>
          <p className="-mt-1 text-[12px] leading-[1.45] text-fg-3">
            Make one design in many sizes. Pick the sizes to keep in step; each one remembers what you move or change in it, even after the main size is edited.
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sizes to link">
            {choices.map((f) => (
              <Chip key={f.id} on={picked.includes(f.id)} onClick={() => setPicked((p) => (p.includes(f.id) ? p.filter((x) => x !== f.id) : [...p, f.id]))}>
                {f.label}
              </Chip>
            ))}
          </div>
          <Button
            variant="primary"
            disabled={picked.length === 0 || multi}
            onClick={() => {
              edit((d) => void linkSizes(d, picked.map((format) => ({ format }))))
              setPicked([])
              toast("Sizes linked", { tone: "success" })
            }}
          >
            <Link2 size={15} /> Link {picked.length || ""} size{picked.length === 1 ? "" : "s"}
          </Button>
          {multi && <p className="text-[12px] leading-[1.45] text-fg-3">Pages and linked sizes can’t be combined yet. Link sizes on a single-page design.</p>}
        </>
      )}
    </Section>
  )
}

/** A strip under the canvas for multi-page designs: every page as a thumbnail, and a way to add one. */
export function PagesBar() {
  const design = useCurrent()
  const n = pageCount(design)
  if (n < 2) return null
  const at = pageIndexOf(design)
  return (
    <nav aria-label="Pages" className="scroll-thin flex flex-none items-center gap-2 overflow-x-auto border-t border-hair bg-card/70 px-3 py-2">
      {allPages(design).map((p, i) => (
        <button
          key={p.id}
          type="button"
          aria-label={`Page ${i + 1}: ${p.name}`}
          aria-current={i === at ? "page" : undefined}
          onClick={() => edit((d) => void goToPage(d, i), "page")}
          className={cx("press flex-none rounded-[10px] p-1 transition-shadow", i === at ? "shadow-[0_0_0_2px_var(--fg)]" : "shadow-[0_0_0_1px_var(--hair)] hover:shadow-[0_0_0_1px_var(--hair-2)]")}
        >
          <span className="block overflow-hidden rounded-[6px]">
            <Thumb design={pageDesign(design, i)} width={64} />
          </span>
          <span className="mt-1 block max-w-16 truncate text-center text-[10.5px] font-[650]">{p.name}</span>
        </button>
      ))}
      <Button size="icon" variant="ghost" aria-label="Add page" disabled={n >= MAX_PAGES} onClick={() => edit((d) => void addPage(d, "blank"))}>
        <Plus size={18} />
      </Button>
    </nav>
  )
}
