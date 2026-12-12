"use client"

import { Check, History, Pencil, RotateCcw, Trash2, X } from "lucide-react"
import { useEffect, useState } from "react"
import { useCurrent, useStudio } from "@/lib/store"
import { ago } from "@/lib/time"
import { toast } from "@/lib/toast"
import { putVersion, useVersions, type DesignVersion } from "@/lib/versions"
import { Thumb } from "./Thumb"
import { Button, cx, fieldCls, Modal } from "./ui"

/** Only this many versions are shown; older ones stay stored and pruned as before. */
const SHOWN = 15

/**
 * Version history for the design being edited. The panel holds a single
 * button with the saved count; the list itself lives in a modal, newest
 * first, each row with a real preview of the design so versions are
 * picked by sight. Restoring first saves the current state as an
 * automatic snapshot, and restoring itself is undoable, so nothing is
 * lost by going back.
 *
 * Auto-version names come from the design name, never from another
 * version's name: naming one "Before restoring <version>" stacked the
 * prefix on every restore.
 */
export function VersionHistory() {
  const design = useCurrent()
  const { versions, load, save, rename, remove } = useVersions()
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [draft, setDraft] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState("")

  useEffect(() => {
    void load(design.id)
  }, [design.id, load])

  const suggest = `Version ${versions.length + 1}`
  const shown = versions.slice(0, SHOWN)

  const doSave = async () => {
    const v = await save(design, draft.trim() || suggest)
    if (!v) return toast("Couldn’t save that version", { tone: "error" })
    toast(`Saved “${v.name}”`, { tone: "success" })
    setSaving(false)
    setDraft("")
  }

  const doRestore = async (v: DesignVersion) => {
    await save(design, `Before restoring ${design.name}`, true)
    useStudio.getState().update((d) => {
      Object.assign(d, structuredClone(v.design))
    })
    setOpen(false)
    toast(`Restored “${v.name}”`, { tone: "success" })
  }

  const doRename = async (v: DesignVersion) => {
    const name = editDraft.trim()
    if (!name || name === v.name) return setEditingId(null)
    await rename(v.id, name)
    setEditingId(null)
  }

  const doDelete = async (v: DesignVersion) => {
    const removed = await remove(v.id)
    if (!removed) return
    toast(`Deleted “${v.name}”`, {
      action: {
        label: "Undo",
        run: () => {
          void putVersion(removed).then(() => load(design.id))
        },
      },
    })
  }

  return (
    <section aria-label="Version history" className="border-b border-line px-5 pb-4 pt-4">
      <Button variant="soft" className="w-full justify-between" onClick={() => setOpen(true)}>
        <span className="flex items-center gap-2">
          <History size={15} className="text-fg-3" />
          Version history
        </span>
        <span className="text-[11px] font-normal text-fg-3">{versions.length} saved</span>
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} label="Version history" className="max-h-[85dvh] w-[min(560px,calc(100vw-32px))] rounded-[28px]">
        <div className="flex items-center justify-between gap-3 px-5 pt-5">
          <div>
            <h2 className="text-[19px] font-[750] tracking-[-0.02em]">Version history</h2>
            <p className="mt-0.5 text-[13px] text-fg-3">
              {versions.length} saved · {design.name}
            </p>
          </div>
          <Button size="icon" variant="ghost" onClick={() => setOpen(false)} aria-label="Close">
            <X size={16} />
          </Button>
        </div>

        <div className="px-5 pt-4">
          {saving ? (
            <div className="grid gap-2">
              <input
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void doSave()
                  if (e.key === "Escape") setSaving(false)
                }}
                placeholder={suggest}
                aria-label="Version name"
                className={fieldCls}
              />
              <div className="flex gap-2">
                <Button size="sm" variant="primary" onClick={() => void doSave()}>
                  Save version
                </Button>
                <Button size="sm" onClick={() => setSaving(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="soft"
              className="w-full justify-center"
              onClick={() => {
                setDraft("")
                setSaving(true)
              }}
            >
              Save a version
            </Button>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {versions.length === 0 ? (
            <p className="text-[13px] leading-[1.5] text-fg-3">
              No versions yet. Save one before a big change; one is also saved automatically before you switch
              templates or restore a version.
            </p>
          ) : (
            <ul className="grid gap-2">
              {shown.map((v) => (
                <li key={v.id} className="flex items-center gap-3 rounded-[16px] border border-line bg-surface-2 p-2.5">
                  <span className="grid flex-none place-items-center overflow-hidden rounded-[10px] bg-card-2 p-1.5">
                    <span className="overflow-hidden rounded-[6px] shadow-[0_2px_8px_-2px_rgb(0_0_0/0.25)]">
                      <Thumb design={v.design} width={96} />
                    </span>
                  </span>
                  {editingId === v.id ? (
                    <span className="flex min-w-0 flex-1 items-center gap-1">
                      <input
                        autoFocus
                        value={editDraft}
                        onChange={(e) => setEditDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") void doRename(v)
                          if (e.key === "Escape") setEditingId(null)
                        }}
                        aria-label="Version name"
                        className={cx(fieldCls, "h-8 min-w-0 flex-1 px-2 text-[13px]")}
                      />
                      <button
                        type="button"
                        onClick={() => void doRename(v)}
                        aria-label={`Save name for ${v.name}`}
                        className="rounded-md p-1.5 text-fg-2 hover:bg-line"
                      >
                        <Check size={15} />
                      </button>
                    </span>
                  ) : (
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-[650]">{v.name}</span>
                      <span className="block text-[11.5px] text-fg-3">
                        {ago(v.createdAt)}
                        {v.auto ? " · automatic" : ""}
                      </span>
                      <Button size="sm" variant="primary" className="mt-2" aria-label={`Restore ${v.name}`} onClick={() => void doRestore(v)}>
                        <RotateCcw size={13} /> Restore
                      </Button>
                    </span>
                  )}
                  <span className="flex flex-none flex-col">
                    <button
                      type="button"
                      onClick={() => {
                        setEditDraft(v.name)
                        setEditingId(v.id)
                      }}
                      aria-label={`Rename ${v.name}`}
                      title="Rename this version"
                      className="rounded-md p-1.5 text-fg-2 hover:bg-line"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => void doDelete(v)}
                      aria-label={`Delete ${v.name}`}
                      title="Delete this version"
                      className="rounded-md p-1.5 text-fg-2 hover:bg-line hover:text-red-600"
                    >
                      <Trash2 size={15} />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {versions.length > SHOWN && (
            <p className="pt-3 text-center text-[12px] text-fg-3">
              Showing the latest {SHOWN} of {versions.length} versions.
            </p>
          )}
          <p className="pt-3 text-[11.5px] leading-[1.45] text-fg-3">
            Restoring is undoable. When there are more than 20 versions, automatic snapshots are pruned first.
          </p>
        </div>
      </Modal>
    </section>
  )
}
