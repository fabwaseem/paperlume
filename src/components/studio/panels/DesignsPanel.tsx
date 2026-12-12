"use client"

import { Copy, FileDown, FileUp, Plus, Search, Trash2 } from "lucide-react"
import { useMemo, useRef, useState } from "react"
import type { Design } from "@/lib/design"
import { download, fileNameFor } from "@/lib/exporter"
import { useCurrent, useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import { getTemplate } from "@/templates/registry"
import { Thumb } from "../Thumb"
import { StorageMeter } from "../StorageMeter"
import { Button, cx, fieldCls, PanelHeader, Segmented } from "../ui"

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
  const { add, duplicate, remove, open, importDesign, restore } = useStudio.getState()
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<"recent" | "name">("recent")
  const file = useRef<HTMLInputElement>(null)

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const found = designs.filter((d) => !q || d.name.toLowerCase().includes(q) || getTemplate(d.templateId).name.toLowerCase().includes(q))
    return sort === "name" ? [...found].sort((a, b) => a.name.localeCompare(b.name)) : [...found].sort((a, b) => b.updatedAt - a.updatedAt)
  }, [designs, query, sort])

  const del = (d: Design) => {
    const index = designs.findIndex((x) => x.id === d.id)
    remove(d.id)
    toast(`Deleted “${d.name}”`, { action: { label: "Undo", run: () => restore(d, index) } })
  }

  return (
    <div>
      <PanelHeader title="Designs" sub="Saved in this browser as you work, and available offline. Save a file to back one up or move it." />
      <div className="grid grid-cols-2 gap-2 px-5">
        <Button variant="primary" onClick={() => add(current.templateId)}>
          <Plus size={15} /> New design
        </Button>
        <Button
          onClick={() => {
            duplicate(current.id)
            toast("Duplicated", { tone: "success" })
          }}
        >
          <Copy size={15} /> Duplicate
        </Button>
        <Button
          onClick={() => {
            download(new Blob([JSON.stringify(current, null, 2)], { type: "application/json" }), `${fileNameFor(current.name)}.paperlume.json`)
            toast("Design file saved", { tone: "success" })
          }}
        >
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
              toast(`Opened “${d.name}”`, { tone: "success" })
            } catch {
              toast("That file isn’t a Paperlume design.", { tone: "error" })
            }
          }}
        />
      </div>

      <StorageMeter />

      <div className="grid gap-2 px-5 pt-4">
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-3" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${designs.length} designs`} className={cx(fieldCls, "h-10 pl-9")} />
        </div>
        <Segmented
          size="sm"
          value={sort}
          onChange={setSort}
          options={[
            { value: "recent", label: "Recent" },
            { value: "name", label: "A–Z" },
          ]}
        />
      </div>

      <ul className="stagger grid grid-cols-2 gap-3 px-5 py-4">
        {list.map((d, i) => {
          const on = d.id === current.id
          return (
            <li key={d.id} style={{ "--i": i } as React.CSSProperties} className="group relative">
              <button type="button" onClick={() => open(d.id)} className="press block w-full text-left">
                <span
                  className={cx(
                    "grid place-items-center overflow-hidden rounded-[18px] bg-card-2 p-2 transition-shadow duration-300",
                    on ? "shadow-[0_0_0_2px_var(--fg)]" : "shadow-[0_0_0_1px_var(--hair)] group-hover:shadow-[0_0_0_1px_var(--hair-2),0_14px_28px_-16px_rgb(0_0_0/0.45)]",
                  )}
                >
                  <span className="overflow-hidden rounded-[8px] shadow-[0_2px_8px_-2px_rgb(0_0_0/0.25)]">
                    <Thumb design={d} width={124} />
                  </span>
                </span>
                <span className="mt-2 block truncate text-[13px] font-[700]">{d.name}</span>
                <span className="block truncate text-[11.5px] text-fg-3">
                  {getTemplate(d.templateId).name} · {ago(d.updatedAt)}
                </span>
              </button>
              <button
                type="button"
                title="Delete design"
                aria-label={`Delete ${d.name}`}
                onClick={() => del(d)}
                className="press absolute right-2 top-2 grid size-8 place-items-center rounded-[11px] bg-card/90 text-fg-2 opacity-0 shadow-[0_2px_8px_rgb(0_0_0/0.15)] backdrop-blur transition-opacity hover:text-red-500 focus-visible:opacity-100 group-hover:opacity-100 max-md:opacity-100"
              >
                <Trash2 size={14} />
              </button>
            </li>
          )
        })}
      </ul>
      {list.length === 0 && <p className="px-5 pb-6 text-center text-[13px] text-fg-3">No designs match “{query}”.</p>}
    </div>
  )
}
