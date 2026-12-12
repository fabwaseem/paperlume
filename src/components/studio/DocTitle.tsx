"use client"

import { ChevronDown, Copy, PenLine } from "lucide-react"
import { useState } from "react"
import { formatOf } from "@/lib/formats"
import { useCurrent, useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import { getTemplate } from "@/templates/registry"
import { KINDS } from "@/templates/types"
import { Button, cx, Modal, TextField } from "./ui"

/** The design's name in the header. Opens a dialog to rename or duplicate it. */
export function DocTitle({ compact }: { compact?: boolean }) {
  const design = useCurrent()
  const [open, setOpen] = useState(false)
  const t = getTemplate(design.templateId)
  const format = formatOf(design)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Rename"
        className="press group flex h-10 min-w-0 items-center gap-2 rounded-[14px] px-2.5 text-left transition-colors hover:bg-card-2"
      >
        <span className="min-w-0">
          <span className="block truncate text-[14px] font-[700] leading-tight">{design.name || "Untitled"}</span>
          {!compact && (
            <span className="block truncate text-[11.5px] leading-tight text-fg-3">
              {t.name} · {format.label}
            </span>
          )}
        </span>
        <ChevronDown size={14} className="flex-none text-fg-3 transition-transform duration-200 group-hover:translate-y-0.5" />
      </button>
      <Modal open={open} onClose={() => setOpen(false)} label="Rename design" className="w-[min(440px,calc(100vw-32px))] rounded-[28px]">
        <RenameForm onDone={() => setOpen(false)} />
      </Modal>
    </>
  )
}

function RenameForm({ onDone }: { onDone: () => void }) {
  const design = useCurrent()
  const { renameDesign, duplicateDesign } = useStudio.getState()
  const [name, setName] = useState(design.name)
  const t = getTemplate(design.templateId)
  const format = formatOf(design)
  const brand = design.content.brand.name.trim()
  const month = new Date().toLocaleDateString(undefined, { month: "long", year: "numeric" })
  const ideas = [
    ...new Set(
      [
        `${t.name} ${KINDS[t.kind].short.toLowerCase().replace(/s$/, "")}`,
        brand && `${brand} · ${format.label}`,
        brand && `${brand} ${KINDS[t.kind].short.toLowerCase().replace(/s$/, "")}`,
        `${format.label} · ${month}`,
      ].filter(Boolean) as string[],
    ),
  ].filter((x) => x !== name)

  const save = () => {
    const next = name.trim() || "Untitled"
    if (next !== design.name) {
      renameDesign(next)
      toast(`Renamed to “${next}”`, { tone: "success" })
    }
    onDone()
  }

  return (
    <form
      className="grid gap-4 p-6 max-sm:p-5"
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
    >
      <span className="mx-auto -mt-2 block h-1.5 w-11 rounded-full bg-hair-2 sm:hidden" aria-hidden />
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-[14px] bg-volt text-ink">
          <PenLine size={18} />
        </span>
        <div>
          <h2 className="text-[19px] font-[750] tracking-[-0.02em]">Rename design</h2>
          <p className="text-[12.5px] text-fg-3">
            {t.name} · {format.label}
          </p>
        </div>
      </div>
      <TextField label="Name" value={name} onChange={setName} maxLength={80} autoFocus />
      {ideas.length > 0 && (
        <div>
          <p className="mb-1.5 text-[12px] font-[650] text-fg-3">Suggestions</p>
          <div className="flex flex-wrap gap-1.5">
            {ideas.map((x) => (
              <button
                key={x}
                type="button"
                onClick={() => setName(x)}
                className="press h-8 rounded-[11px] bg-card-2 px-2.5 text-[12.5px] font-[600] text-fg-2 transition-colors hover:text-fg"
              >
                {x}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className={cx("mt-1 flex items-center gap-2")}>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            duplicateDesign()
            toast("Duplicated. You’re now editing the copy.", { tone: "success" })
            onDone()
          }}
        >
          <Copy size={15} /> Duplicate
        </Button>
        <span className="flex-1" />
        <Button type="button" variant="soft" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          Save
        </Button>
      </div>
    </form>
  )
}
