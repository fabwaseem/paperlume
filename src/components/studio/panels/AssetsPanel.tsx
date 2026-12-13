"use client"

import { FolderPlus, ImageUp, Plus, Star, Trash2, X } from "lucide-react"
import { useMemo, useRef, useState } from "react"
import { useAssets, type Asset } from "@/lib/assets"
import { BASE_WIDTH, baseHeight, formatOf } from "@/lib/formats"
import { newElement } from "@/lib/elements"
import { reBakePhoto } from "@/lib/photo-bake"
import { useCurrent, useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import { useEditor } from "@/lib/editor"
import { Button, cx, Label, PanelHeader, Popover } from "../ui"

type Filter = "all" | "recent" | "favourites"

/**
 * The asset library: images the user uploaded, kept in this browser
 * so they can be reused across designs. Uploads, recently used,
 * favourites and folders. Clicking an image makes it the design's
 * photo; the menu inserts it as an element, moves it to a folder, or
 * deletes it.
 */
export function AssetsPanel() {
  const design = useCurrent()
  const assets = useAssets((s) => s.assets)
  const folders = useAssets((s) => s.folders)
  const loaded = useAssets((s) => s.loaded)
  const add = useAssets((s) => s.add)
  const remove = useAssets((s) => s.remove)
  const toggleFavourite = useAssets((s) => s.toggleFavourite)
  const moveToFolder = useAssets((s) => s.moveToFolder)
  const addFolder = useAssets((s) => s.addFolder)
  const removeFolder = useAssets((s) => s.removeFolder)
  const markUsed = useAssets((s) => s.markUsed)
  const input = useRef<HTMLInputElement>(null)
  const [filter, setFilter] = useState<Filter>("all")
  const [folder, setFolder] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [newFolder, setNewFolder] = useState("")
  const [menu, setMenu] = useState<Asset | null>(null)
  const menuBtn = useRef<HTMLButtonElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = assets
    if (filter === "recent") list = [...list].filter((a) => a.usedAt != null).sort((a, b) => (b.usedAt ?? 0) - (a.usedAt ?? 0))
    else if (filter === "favourites") list = list.filter((a) => a.favourite)
    else if (folder) list = list.filter((a) => a.folder === folder)
    else list = [...list].sort((a, b) => b.createdAt - a.createdAt)
    if (q) list = list.filter((a) => a.name.toLowerCase().includes(q))
    return list
  }, [assets, filter, folder, query])

  const setAsPhoto = (asset: Asset) => {
    useStudio.getState().update((d) => Object.assign(d.content.photo, { src: asset.src, x: 50, y: 35, zoom: 1, attribution: undefined }), "photo.src")
    reBakePhoto(design.id, asset.src, design.content.photo.adjust, design.content.photo.cutoutFx)
    markUsed(asset.id)
    toast("Photo set from your library", { tone: "success" })
  }

  const insertAsElement = (asset: Asset) => {
    const el = newElement("image")
    el.src = asset.src
    const pageH = baseHeight(formatOf(design))
    el.x = Math.round((BASE_WIDTH - el.w) / 2)
    el.y = Math.round((pageH - el.h) / 2)
    useStudio.getState().update((d) => {
      d.elements = [...d.elements, el]
    }, "add:image")
    useEditor.getState().select(`el:${el.id}`, "element")
    markUsed(asset.id)
    toast("Image added", { tone: "success" })
  }

  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy(true)
    setError(null)
    try {
      for (const file of [...files]) await add(file)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn’t add that image")
    } finally {
      setBusy(false)
    }
  }

  const filterBtn = (id: Filter, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => {
        setFilter(id)
        setFolder(null)
      }}
      className={cx("press h-8 rounded-[11px] px-3 text-[12.5px] font-[650] transition-colors", filter === id && !folder ? "bg-fg text-bg" : "bg-card-2 text-fg-2 hover:text-fg")}
    >
      {label}
    </button>
  )

  return (
    <div>
      <PanelHeader title="Assets" sub="Your uploads, ready to reuse in any design." />
      <div className="px-5">
        <div className="grid gap-2">
          <Button variant="primary" onClick={() => input.current?.click()} disabled={busy}>
            <ImageUp size={15} /> Upload images
          </Button>
          <input
            ref={input}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              void upload(e.target.files)
              e.target.value = ""
            }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your library…"
            aria-label="Search assets"
            className="h-10 w-full rounded-[12px] border border-line bg-card px-3 text-[14px] outline-none placeholder:text-fg-3 focus:border-fg/35"
          />
          {error && <p className="text-[12.5px] text-red-500">{error}</p>}
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {filterBtn("all", "All")}
          {filterBtn("recent", "Recent")}
          {filterBtn("favourites", "Favourites")}
          {folders.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFilter("all")
                setFolder(f.id)
              }}
              className={cx("press h-8 rounded-[11px] px-3 text-[12.5px] font-[650] transition-colors", folder === f.id ? "bg-fg text-bg" : "bg-card-2 text-fg-2 hover:text-fg")}
            >
              {f.name}
            </button>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            value={newFolder}
            onChange={(e) => setNewFolder(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && newFolder.trim()) {
                addFolder(newFolder.trim())
                setNewFolder("")
              }
            }}
            placeholder="New folder name"
            aria-label="New folder name"
            className="h-9 min-w-0 flex-1 rounded-[11px] border border-line bg-card px-3 text-[13px] outline-none placeholder:text-fg-3 focus:border-fg/35"
          />
          <Button
            size="sm"
            disabled={!newFolder.trim()}
            onClick={() => {
              addFolder(newFolder.trim())
              setNewFolder("")
            }}
          >
            <FolderPlus size={14} /> Add
          </Button>
        </div>
        {folder && (
          <button
            type="button"
            className="press mt-2 flex items-center gap-1 text-[13px] text-fg-2 underline"
            onClick={() => {
              removeFolder(folder)
              setFolder(null)
            }}
          >
            <Trash2 size={13} /> Delete this folder (its images stay)
          </button>
        )}

        {!loaded ? (
          <p className="mt-4 text-[13px] text-fg-2">Loading your library…</p>
        ) : shown.length === 0 ? (
          <p className="mt-4 text-[13px] leading-snug text-fg-2">
            {assets.length === 0 ? "Nothing here yet. Upload an image and it will be kept for every design." : "Nothing matches. Try another folder or search."}
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {shown.map((asset) => (
              <div key={asset.id} className="group relative overflow-hidden rounded-[14px] border border-line bg-card-2">
                <button type="button" onClick={() => setAsPhoto(asset)} title={`${asset.name} — use as the photo`} aria-label={`Use ${asset.name} as the photo`} className="block w-full text-left">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local data URL thumbnail */}
                  <img src={asset.src} alt={asset.name} className="aspect-square w-full object-cover" loading="lazy" />
                  <span className="block truncate px-2 py-1.5 text-[12px] text-fg-2">{asset.name}</span>
                </button>
                <button
                  type="button"
                  title={asset.favourite ? "Remove from favourites" : "Add to favourites"}
                  aria-label={asset.favourite ? `Unfavourite ${asset.name}` : `Favourite ${asset.name}`}
                  onClick={() => toggleFavourite(asset.id)}
                  className={cx("press absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-black/45 text-white", !asset.favourite && "opacity-0 transition-opacity group-hover:opacity-100")}
                >
                  <Star size={14} fill={asset.favourite ? "currentColor" : "none"} />
                </button>
                <button
                  ref={menu?.id === asset.id ? menuBtn : undefined}
                  type="button"
                  title="More"
                  aria-label={`More for ${asset.name}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    setMenu(menu?.id === asset.id ? null : asset)
                  }}
                  className="press absolute bottom-9 left-1.5 grid size-7 place-items-center rounded-full bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <Plus size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 text-[12px] leading-snug text-fg-3">Images stay in this browser, downscaled to 1800px. Click one to make it the photo.</p>
      </div>

      <Popover open={menu != null} onClose={() => setMenu(null)} anchor={menuBtn} width={280} title={menu?.name}>
        {menu && (
          <div className="grid gap-3 p-3.5">
            <Button size="sm" onClick={() => {
              setAsPhoto(menu)
              setMenu(null)
            }}>
              Use as the photo
            </Button>
            <Button
              size="sm"
              onClick={() => {
                insertAsElement(menu)
                setMenu(null)
              }}
            >
              Insert as an element
            </Button>
            <div>
              <Label>Folder</Label>
              <div className="grid gap-1">
                {[{ value: null as string | null, label: "No folder" }, ...folders.map((f) => ({ value: f.id as string | null, label: f.name }))].map((o) => (
                  <button
                    key={String(o.value)}
                    type="button"
                    onClick={() => {
                      moveToFolder(menu.id, o.value)
                      setMenu(null)
                    }}
                    className={cx("press h-9 rounded-[11px] px-3 text-left text-[13px] font-[650] transition-colors", menu.folder === o.value ? "bg-fg text-bg" : "bg-card-2 text-fg-2 hover:text-fg")}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                remove(menu.id)
                setMenu(null)
              }}
            >
              <X size={14} /> Delete from the library
            </Button>
          </div>
        )}
      </Popover>
    </div>
  )
}
