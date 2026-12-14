"use client"

import { Archive, ArchiveRestore, Copy, FileDown, FileUp, Plus, Search, Star, Trash2 } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { backupFileName, buildBackup, readAllVersions, totalVersions, validateBackup, writeBackupVersions, type BackupFile } from "@/lib/backup"
import type { Design } from "@/lib/design"
import { download, fileNameFor } from "@/lib/exporter"
import { clearLibrary, readLibrary, useLibrary, writeLibrary } from "@/lib/library"
import {
  cleanTags,
  foldersOf,
  purgeTrash,
  searchDesigns,
  tagsOf,
  trashDaysLeft,
  trashStamp,
  trashedDesigns,
} from "@/lib/organize"
import { useCurrent, useStudio } from "@/lib/store"
import { ago } from "@/lib/time"
import { toast } from "@/lib/toast"
import { useVersions } from "@/lib/versions"
import { getTemplate } from "@/templates/registry"
import { Thumb } from "../Thumb"
import { StorageMeter } from "../StorageMeter"
import { VersionHistory } from "../VersionHistory"
import { Button, Chip, cx, fieldCls, Modal, PanelHeader, Segmented, TextField } from "../ui"

/**
 * The saved library. The list is read when this panel opens, never on page
 * load, and only an explicit Save, a download, or a backup restore writes
 * to it. Picking a design opens it in the editor; the editor holds it in
 * memory until it is saved again.
 */
export function DesignsPanel() {
  const current = useCurrent()
  const { newDesign, duplicateDesign, openDesign, importDesign, save, markUnsaved } = useStudio.getState()
  const library = useLibrary()
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<"recent" | "name">("recent")
  const [filter, setFilter] = useState<{ kind: "all" | "starred" | "folder" | "tag" | "trash"; value?: string }>({
    kind: "all",
  })
  const [now] = useState(() => Date.now())
  const [pendingBackup, setPendingBackup] = useState<BackupFile | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const backupFile = useRef<HTMLInputElement>(null)

  useEffect(() => {
    void (async () => {
      // Trash older than 30 days is purged for good when the panel opens.
      const lib = await readLibrary().catch(() => null)
      if (lib) {
        const kept = purgeTrash(lib.designs)
        if (kept.length !== lib.designs.length)
          await writeLibrary({ designs: kept, currentId: lib.currentId })
      }
      await library.load()
    })()
    // The panel mounts fresh each time its tab opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const designs = library.designs
  const kept = useMemo(() => designs.filter((d) => d.deletedAt == null), [designs])
  const trash = useMemo(() => trashedDesigns(designs, now), [designs, now])
  const folders = useMemo(() => foldersOf(kept), [kept])
  const tags = useMemo(() => tagsOf(kept), [kept])
  const list = useMemo(() => {
    const found = searchDesigns(
      designs,
      {
        query,
        folder: filter.kind === "folder" ? filter.value : undefined,
        tag: filter.kind === "tag" ? filter.value : undefined,
        starredOnly: filter.kind === "starred",
      },
      (id) => getTemplate(id).name,
    )
    return sort === "name" ? [...found].sort((a, b) => a.name.localeCompare(b.name)) : [...found].sort((a, b) => b.updatedAt - a.updatedAt)
  }, [designs, query, sort, filter])

  /** Writes one design back into the library, organisation and trash included. */
  const writeDesign = async (next: Design) => {
    const lib = await readLibrary().catch(() => null)
    if (!lib) return toast("Couldn't read your saved designs.", { tone: "error" })
    await writeLibrary({
      designs: lib.designs.map((d) => (d.id === next.id ? next : d)),
      currentId: lib.currentId,
    })
    await useLibrary.getState().load()
  }

  /** Organises the open design: the editor copy and its saved copy move together. */
  const organise = (patch: Partial<Design>) => {
    useStudio.getState().update((d) => Object.assign(d, patch))
    const saved = designs.find((d) => d.id === current.id)
    if (saved) void writeDesign({ ...saved, ...patch })
  }

  const del = async (d: Design) => {
    // Delete is the trash now: kept 30 days, restorable, then purged.
    await writeDesign({ ...d, deletedAt: trashStamp() })
    if (d.id === current.id) markUnsaved()
    toast(`Moved “${d.name}” to the trash`, {
      action: {
        label: "Undo",
        run: () => void writeDesign({ ...d, deletedAt: undefined }),
      },
    })
  }

  const restore = async (d: Design) => {
    await writeDesign({ ...d, deletedAt: undefined })
    toast(`Restored “${d.name}”`, { tone: "success" })
  }

  const deleteForever = async (d: Design) => {
    const lib = await readLibrary().catch(() => null)
    if (!lib) return toast("Couldn't read your saved designs.", { tone: "error" })
    await writeLibrary({
      designs: lib.designs.filter((x) => x.id !== d.id),
      currentId: lib.currentId === d.id ? null : lib.currentId,
    })
    await useLibrary.getState().load()
    toast(`Deleted “${d.name}” for good`, { tone: "success" })
  }

  const backUpAll = async () => {
    // A backup is a download, so the open design is saved first.
    await save()
    const lib = await readLibrary().catch(() => null)
    if (!lib) return toast("Couldn't read your saved designs.", { tone: "error" })
    const versions = await readAllVersions(lib.designs)
    const backup = buildBackup(lib.designs, current.id, versions)
    download(new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }), backupFileName())
    toast(`Backed up ${lib.designs.length} design${lib.designs.length === 1 ? "" : "s"}`, { tone: "success" })
  }

  const confirmRestore = async () => {
    const backup = pendingBackup
    if (!backup) return
    setPendingBackup(null)
    await writeBackupVersions(backup)
    await writeLibrary({ designs: backup.designs, currentId: backup.currentId })
    await useLibrary.getState().load()
    const openId = backup.designs.find((d) => d.id === backup.currentId)?.id ?? backup.designs[0]?.id
    const open = backup.designs.find((d) => d.id === openId)
    if (open) {
      useStudio.getState().openDesign(open)
      await useVersions.getState().load(openId)
    }
    toast(`Restored ${backup.designs.length} design${backup.designs.length === 1 ? "" : "s"} from backup`, { tone: "success" })
  }

  return (
    <div>
      <PanelHeader title="Designs" sub="Saved in this browser only when you press Save. Pick one to open it." />
      <div className="grid grid-cols-2 gap-2 px-5">
        <Button variant="primary" onClick={() => newDesign(current.templateId, `Untitled ${designs.length + 1}`)}>
          <Plus size={15} /> New design
        </Button>
        <Button
          onClick={() => {
            duplicateDesign()
            toast("Duplicated", { tone: "success" })
          }}
        >
          <Copy size={15} /> Duplicate
        </Button>
        <Button
          onClick={async () => {
            // A download saves the design too.
            await save()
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

      {library.status === "error" ? (
        <div className="grid gap-2 px-5 pt-4">
          <p className="text-[13px] leading-[1.5] text-red-600">{library.error}</p>
          <Button
            variant="soft"
            onClick={async () => {
              await clearLibrary()
              await useLibrary.getState().load()
              toast("Saved designs cleared", { tone: "success" })
            }}
          >
            Clear saved designs
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-2 px-5 pt-4">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={() => organise({ starred: current.starred ? undefined : true })}
                aria-pressed={!!current.starred}
              >
                <Star size={14} fill={current.starred ? "currentColor" : "none"} />
                {current.starred ? "Starred" : "Star this design"}
              </Button>
              <span className="text-[12px] text-fg-3">Organise the open design; it travels with it.</span>
            </div>
            <OrganiseFields
              key={`${current.id}:${current.folder ?? ""}:${(current.tags ?? []).join(",")}`}
              folder={current.folder ?? ""}
              tags={(current.tags ?? []).join(", ")}
              onFolder={(folder) => organise({ folder: folder || undefined })}
              onTags={(tags) => organise({ tags: cleanTags(tags.split(",")) })}
            />
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-3" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${kept.length} designs`} className={cx(fieldCls, "h-10 pl-9")} />
            </div>
            <div className="flex flex-wrap gap-1.5" aria-label="Library filters">
              <Chip on={filter.kind === "all"} onClick={() => setFilter({ kind: "all" })}>
                All designs
              </Chip>
              <Chip on={filter.kind === "starred"} onClick={() => setFilter({ kind: "starred" })}>
                Starred
              </Chip>
              {folders.map((f) => (
                <Chip key={f} on={filter.kind === "folder" && filter.value === f} onClick={() => setFilter({ kind: "folder", value: f })}>
                  {f}
                </Chip>
              ))}
              {tags.map((t) => (
                <Chip key={t} on={filter.kind === "tag" && filter.value === t} onClick={() => setFilter({ kind: "tag", value: t })}>
                  #{t}
                </Chip>
              ))}
              <Chip on={filter.kind === "trash"} onClick={() => setFilter({ kind: "trash" })}>
                Trash{trash.length ? ` (${trash.length})` : ""}
              </Chip>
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

          {library.status === "loading" ? (
            <p className="px-5 py-6 text-center text-[13px] text-fg-3">Loading saved designs…</p>
          ) : filter.kind === "trash" ? (
            <>
              <p className="px-5 pt-4 text-[12.5px] leading-[1.5] text-fg-3">
                Deleted designs stay here for 30 days, then they are purged for good.
              </p>
              <ul className="grid gap-2 px-5 py-4">
                {trash.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 rounded-[16px] border border-hair p-2.5">
                    <span className="overflow-hidden rounded-[8px]">
                      <Thumb design={d} width={56} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-[700]">{d.name}</span>
                      <span className="block text-[11.5px] text-fg-3">
                        {trashDaysLeft(d, now)} days left · deleted {d.deletedAt ? ago(d.deletedAt) : ""}
                      </span>
                    </span>
                    <Button size="sm" onClick={() => void restore(d)} aria-label={`Restore ${d.name}`}>
                      Restore
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => void deleteForever(d)} aria-label={`Delete ${d.name} forever`}>
                      Delete forever
                    </Button>
                  </li>
                ))}
              </ul>
              {trash.length === 0 && <p className="px-5 pb-6 text-center text-[13px] text-fg-3">The trash is empty.</p>}
            </>
          ) : (
            <ul className="stagger grid grid-cols-2 gap-3 px-5 py-4">
              {list.map((d, i) => {
                const on = d.id === current.id
                return (
                  <li key={d.id} style={{ "--i": i } as React.CSSProperties} className="group relative">
                    <button type="button" onClick={() => openDesign(d)} className="press block w-full text-left">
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
                      <span className="mt-2 flex items-center gap-1 truncate text-[13px] font-[700]">
                        {d.starred && <Star size={12} fill="currentColor" className="flex-none" />}
                        <span className="truncate">{d.name}</span>
                      </span>
                      <span className="block truncate text-[11.5px] text-fg-3">
                        {getTemplate(d.templateId).name} · {ago(d.updatedAt)}
                        {d.folder ? ` · ${d.folder}` : ""}
                        {d.tags?.length ? ` · ${d.tags.map((t) => `#${t}`).join(" ")}` : ""}
                      </span>
                    </button>
                    <button
                      type="button"
                      title="Move to trash"
                      aria-label={`Delete ${d.name}`}
                      onClick={() => void del(d)}
                      className="press absolute right-2 top-2 grid size-8 place-items-center rounded-[11px] bg-card/90 text-fg-2 opacity-0 shadow-[0_2px_8px_rgb(0_0_0/0.15)] backdrop-blur transition-opacity hover:text-red-500 focus-visible:opacity-100 group-hover:opacity-100 max-md:opacity-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          {library.status === "ready" && filter.kind !== "trash" && list.length === 0 && (
            <p className="px-5 pb-6 text-center text-[13px] text-fg-3">
              {kept.length === 0 ? "No saved designs yet. Press Save in the header to save this one." : `No designs match “${query}”.`}
            </p>
          )}
        </>
      )}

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

/** Folder and tags for the open design, committed on blur. Keyed by the design, so drafts never leak across. */
function OrganiseFields({
  folder,
  tags,
  onFolder,
  onTags,
}: {
  folder: string
  tags: string
  onFolder: (folder: string) => void
  onTags: (tags: string) => void
}) {
  const [folderDraft, setFolderDraft] = useState(folder)
  const [tagsDraft, setTagsDraft] = useState(tags)
  return (
    <div className="grid grid-cols-2 gap-2">
      <div onBlur={() => folderDraft.trim() !== folder && onFolder(folderDraft.trim())}>
        <TextField label="Folder" value={folderDraft} onChange={setFolderDraft} placeholder="e.g. Clients" />
      </div>
      <div onBlur={() => tagsDraft !== tags && onTags(tagsDraft)}>
        <TextField label="Tags" value={tagsDraft} onChange={setTagsDraft} placeholder="food, sale" />
      </div>
    </div>
  )
}
