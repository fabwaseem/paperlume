"use client"

import { Archive, ArchiveRestore, Copy, FileDown, FileUp, Plus, Search, Trash2 } from "lucide-react"
import { useMemo, useRef, useState } from "react"
import { backupFileName, buildBackup, readAllVersions, totalVersions, validateBackup, writeBackupVersions, type BackupFile } from "@/lib/backup"
import type { Design } from "@/lib/design"
import { download, fileNameFor } from "@/lib/exporter"
import { useCurrent, useStudio } from "@/lib/store"
import { ago } from "@/lib/time"
import { toast } from "@/lib/toast"
import { useVersions } from "@/lib/versions"
import { getTemplate } from "@/templates/registry"
import { Thumb } from "../Thumb"
import { StorageMeter } from "../StorageMeter"
import { VersionHistory } from "../VersionHistory"
import { Button, cx, fieldCls, Modal, PanelHeader, Segmented } from "../ui"

export function DesignsPanel() {
  const designs = useStudio((s) => s.designs)
  const current = useCurrent()
  const { add, duplicate, remove, open, importDesign, restore, replaceAll } = useStudio.getState()
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<"recent" | "name">("recent")
  const [pendingBackup, setPendingBackup] = useState<BackupFile | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const backupFile = useRef<HTMLInputElement>(null)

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

  const backUpAll = async () => {
    const { designs: all, currentId } = useStudio.getState()
    const versions = await readAllVersions(all)
    const backup = buildBackup(all, currentId, versions)
    download(new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }), backupFileName())
    toast(`Backed up ${all.length} design${all.length === 1 ? "" : "s"}`, { tone: "success" })
  }

  const confirmRestore = async () => {
    const backup = pendingBackup
    if (!backup) return
    setPendingBackup(null)
    await writeBackupVersions(backup)
    replaceAll(backup.designs, backup.currentId)
    const openId = backup.designs.find((d) => d.id === backup.currentId)?.id ?? backup.designs[0]?.id
    if (openId) await useVersions.getState().load(openId)
    toast(`Restored ${backup.designs.length} design${backup.designs.length === 1 ? "" : "s"} from backup`, { tone: "success" })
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
        <Button onClick={() => void backUpAll()}>
          <Archive size={15} /> Back up all
        </Button>
        <Button onClick={() => backupFile.current?.click()}>
          <ArchiveRestore size={15} /> Restore backup
        </Button>
        <input
          ref={backupFile}
          type="file"
          accept=".json,application/json"
          data-testid="restore-backup-input"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ""
            if (!f) return
            try {
              const checked = validateBackup(JSON.parse(await f.text()))
              if (!checked.ok) return toast(checked.error, { tone: "error" })
              setPendingBackup(checked.backup)
            } catch {
              toast("That file isn’t a Paperlume backup.", { tone: "error" })
            }
          }}
        />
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

      <VersionHistory />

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

      <Modal open={pendingBackup != null} onClose={() => setPendingBackup(null)} label="Restore backup" className="w-[min(420px,calc(100vw-32px))] rounded-[20px]">
        {pendingBackup && (
          <div className="grid gap-4 p-5">
            <div className="grid gap-1">
              <h2 className="text-[17px] font-[800] tracking-[-0.01em]">Restore this backup?</h2>
              <p className="text-[13.5px] leading-[1.5] text-fg-2">
                Made {ago(pendingBackup.exportedAt)} · {pendingBackup.designs.length} design
                {pendingBackup.designs.length === 1 ? "" : "s"} · {totalVersions(pendingBackup)} saved version
                {totalVersions(pendingBackup) === 1 ? "" : "s"}
              </p>
              <p className="text-[13.5px] leading-[1.5] text-fg-2">
                This replaces your current library of {designs.length} design{designs.length === 1 ? "" : "s"}. Back up
                first if anything here is not saved elsewhere.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="primary" className="flex-1 justify-center" onClick={() => void confirmRestore()}>
                Restore backup
              </Button>
              <Button className="flex-1 justify-center" onClick={() => setPendingBackup(null)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
