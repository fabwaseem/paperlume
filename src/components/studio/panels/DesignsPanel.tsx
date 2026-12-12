"use client"

import { Copy, FileDown, FileUp, Plus, Trash2 } from "lucide-react"
import { useRef, useState } from "react"
import type { Design } from "@/lib/design"
import { download, fileNameFor } from "@/lib/exporter"
import { useCurrent, useStudio } from "@/lib/store"
import { getTemplate } from "@/templates/registry"
import { Thumb } from "../Thumb"
import { Button, cx, PanelHeader } from "../ui"

const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  return new Date(t).toLocaleDateString()
}

export function DesignsPanel() {
  const designs = useStudio((s) => s.designs)
  const current = useCurrent()
  const { add, duplicate, remove, open, importDesign } = useStudio.getState()
  const [confirm, setConfirm] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const file = useRef<HTMLInputElement>(null)

  return (
    <div>
      <PanelHeader title="Designs" sub="Saved in this browser automatically. Export a file to keep a backup or move it." />
      <div className="grid grid-cols-2 gap-2 px-5">
        <Button variant="primary" onClick={() => add(current.templateId)}>
          <Plus size={15} /> New design
        </Button>
        <Button onClick={() => duplicate(current.id)}>
          <Copy size={15} /> Duplicate
        </Button>
        <Button onClick={() => download(new Blob([JSON.stringify(current, null, 2)], { type: "application/json" }), `${fileNameFor(current.name)}.paperlume.json`)}>
          <FileDown size={15} /> Save file
        </Button>
        <Button onClick={() => file.current?.click()}>
          <FileUp size={15} /> Open file
        </Button>
        <input
          ref={file}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ""
            if (!f) return
            try {
              const d = JSON.parse(await f.text()) as Design
              if (!d || typeof d !== "object" || !d.content || !d.templateId) throw new Error()
              importDesign(d)
              setError(null)
            } catch {
              setError("That file isn’t a Paperlume design.")
            }
          }}
        />
      </div>
      {error && <p className="px-5 pt-2 text-[12.5px] text-red-500">{error}</p>}

      <ul className="grid gap-1 px-3 py-4">
        {designs.map((d) => {
          const on = d.id === current.id
          return (
            <li key={d.id}>
              <div className={cx("sq group flex items-center gap-3 rounded-[14px] p-2 transition-colors", on ? "bg-card-2" : "hover:bg-card-2/60")}>
                <button type="button" onClick={() => open(d.id)} className="flex flex-1 items-center gap-3 text-left">
                  <span className="sq overflow-hidden rounded-[8px] shadow-[0_0_0_1px_var(--hair)]">
                    <Thumb design={d} width={46} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-[700]">{d.name}</span>
                    <span className="block text-[11.5px] text-fg-3">
                      {getTemplate(d.templateId).name} · {ago(d.updatedAt)}
                    </span>
                  </span>
                </button>
                {confirm === d.id ? (
                  <span className="flex gap-1">
                    <Button size="sm" variant="primary" className="!bg-red-500 !text-white" onClick={() => (remove(d.id), setConfirm(null))}>
                      Delete
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setConfirm(null)}>
                      Keep
                    </Button>
                  </span>
                ) : (
                  <Button size="icon" variant="ghost" title="Delete design" className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100" onClick={() => setConfirm(d.id)}>
                    <Trash2 size={15} />
                  </Button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
