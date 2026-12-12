"use client"

import { Check, History, Pencil, RotateCcw, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"
import { useCurrent, useStudio } from "@/lib/store"
import { ago } from "@/lib/time"
import { toast } from "@/lib/toast"
import { putVersion, useVersions, type DesignVersion } from "@/lib/versions"
import { Button, cx, fieldCls } from "./ui"

/**
 * Version history for the design being edited: save a snapshot, give it a
 * name, restore one, or delete one. Restoring first saves the current state
 * as an automatic snapshot, and restoring itself is undoable, so nothing is
 * lost by going back.
 */
export function VersionHistory() {
  const design = useCurrent()
  const { versions, load, save, rename, remove } = useVersions()
  const [saving, setSaving] = useState(false)
  const [draft, setDraft] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState("")

  useEffect(() => {
    void load(design.id)
  }, [design.id, load])

  const suggest = `Version ${versions.length + 1}`

  const doSave = async () => {
    const v = await save(design, draft.trim() || suggest)
    if (!v) return toast("Couldn’t save that version", { tone: "error" })
    toast(`Saved “${v.name}”`, { tone: "success" })
    setSaving(false)
    setDraft("")
  }

  const doRestore = async (v: DesignVersion) => {
    await save(design, `Before restoring ${v.name}`, true)
    useStudio.getState().update((d) => {
      Object.assign(d, structuredClone(v.design))
    })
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
      <div className="mb-2 flex items-center justify-between">
        <h3 className="flex items-center gap-1.5 text-[13px] font-[700]">
          <History size={14} className="text-fg-3" /> Version history
        </h3>
        <span className="text-[11px] text-fg-3">{versions.length} saved</span>
      </div>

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

      {versions.length === 0 ? (
        <p className="pt-2 text-[12px] leading-[1.45] text-fg-3">
          No versions yet. Save one before a big change; one is also saved automatically before you switch templates or
          restore a version.
        </p>
      ) : (
        <ul className="grid gap-1 pt-2">
          {versions.map((v) => (
            <li key={v.id} className="flex items-center gap-1 rounded-[10px] border border-line bg-surface-2 px-2.5 py-1.5">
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
                    className={cx(fieldCls, "h-7 min-w-0 flex-1 px-2 text-[12.5px]")}
                  />
                  <button
                    type="button"
                    onClick={() => void doRename(v)}
                    aria-label={`Save name for ${v.name}`}
                    className="rounded-md p-1.5 text-fg-2 hover:bg-line"
                  >
                    <Check size={14} />
                  </button>
                </span>
              ) : (
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-[600]">{v.name}</span>
                  <span className="block text-[11px] text-fg-3">
                    {ago(v.createdAt)}
                    {v.auto ? " · automatic" : ""}
                  </span>
                </span>
              )}
              <button
                type="button"
                onClick={() => void doRestore(v)}
                aria-label={`Restore ${v.name}`}
                title="Restore this version"
                className="rounded-md p-1.5 text-fg-2 hover:bg-line"
              >
                <RotateCcw size={14} />
              </button>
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
                <Pencil size={14} />
              </button>
              <button
                type="button"
                onClick={() => void doDelete(v)}
                aria-label={`Delete ${v.name}`}
                title="Delete this version"
                className="rounded-md p-1.5 text-fg-2 hover:bg-line hover:text-red-600"
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="pt-2 text-[11.5px] leading-[1.45] text-fg-3">
        Restoring is undoable. When there are more than 20 versions, automatic snapshots are pruned first.
      </p>
    </section>
  )
}
