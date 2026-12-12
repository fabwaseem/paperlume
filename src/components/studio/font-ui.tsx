"use client"

import { Loader2, Search, Trash2, Upload, X } from "lucide-react"
import { useRef, useState } from "react"
import { ensureFont, getFont, previewFamily, previewFont, registerFontDef, type OpenTypeFeatures } from "@/lib/fonts"
import { useFontLibrary } from "@/lib/font-library"
import { fetchGoogleFontsList, fontDefFromMeta, searchGoogleFonts, type GoogleFontMeta } from "@/lib/google-fonts"
import { toast } from "@/lib/toast"
import { Button, Modal, Slider, TextField, Toggle } from "./ui"

/** Sliders for a font's variable axes, beyond weight. Nothing when the font has none. */
export function VariableAxesControls({
  fontId,
  value,
  onChange,
}: {
  fontId: string
  value: Record<string, number> | undefined
  onChange: (next: Record<string, number> | undefined) => void
}) {
  const axes = getFont(fontId).variable
  if (!axes?.length) return null
  return (
    <div className="grid gap-4">
      {axes.map((a) => (
        <Slider
          key={a.axis}
          label={a.label}
          value={value?.[a.axis] ?? a.def}
          min={a.min}
          max={a.max}
          step={1}
          defaultValue={a.def}
          format={(v) => String(v)}
          onChange={(v) => {
            const next = { ...(value ?? {}), [a.axis]: v }
            if (v === a.def) delete next[a.axis]
            onChange(Object.keys(next).length ? next : undefined)
          }}
        />
      ))}
    </div>
  )
}

/** OpenType feature toggles. Ligatures are on by default, so the toggle only writes an explicit off. */
export function OpenTypeControls({ value, onChange }: { value: OpenTypeFeatures | undefined; onChange: (next: OpenTypeFeatures | undefined) => void }) {
  const set = (patch: Partial<OpenTypeFeatures>) => {
    const next = { ...(value ?? {}), ...patch }
    for (const [k, v] of Object.entries(next)) if (v === undefined) delete next[k as keyof OpenTypeFeatures]
    onChange(Object.keys(next).length ? next : undefined)
  }
  return (
    <div className="grid gap-1">
      <Toggle label="Ligatures" hint="Joined letter pairs, on by default" checked={value?.liga !== false} onChange={(on) => set({ liga: on ? undefined : false })} />
      <Toggle label="Small caps" checked={!!value?.smcp} onChange={(on) => set({ smcp: on || undefined })} />
      <Toggle label="Tabular numbers" hint="Same-width figures, for tables and prices" checked={!!value?.tnum} onChange={(on) => set({ tnum: on || undefined })} />
      <Toggle label="Fractions" hint="1/2 as ½" checked={!!value?.frac} onChange={(on) => set({ frac: on || undefined })} />
    </div>
  )
}

/** Uploads a font file and lists the fonts saved in this browser. */
export function FontUpload() {
  const custom = useFontLibrary((s) => s.custom)
  const addCustom = useFontLibrary((s) => s.addCustom)
  const removeCustom = useFontLibrary((s) => s.removeCustom)
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="soft" disabled={busy} onClick={() => input.current?.click()}>
          <Upload size={14} /> {busy ? "Reading font…" : "Upload a font"}
        </Button>
        <span className="text-[12px] text-fg-3">woff2, woff, ttf or otf, up to 2 MB. Saved in this browser.</span>
      </div>
      <input
        ref={input}
        type="file"
        accept=".woff2,.woff,.ttf,.otf,font/*"
        hidden
        aria-label="Upload a font file"
        onChange={async (e) => {
          const f = e.target.files?.[0]
          if (!f) return
          setBusy(true)
          const done = await addCustom(f)
          setBusy(false)
          toast(done.ok ? `${done.font.family} added` : done.error, { tone: done.ok ? "success" : "error" })
          e.target.value = ""
        }}
      />
      {custom.length > 0 && (
        <div className="mt-2 grid gap-1">
          {custom.map((f) => (
            <div key={f.id} className="flex items-center gap-2 rounded-[12px] bg-card-2 px-3 py-2">
              <span className="min-w-0 flex-1 truncate text-[13px] font-[650]" style={{ fontFamily: `"${f.family}", inherit` }}>
                {f.family}
              </span>
              <span className="font-mono text-[11px] text-fg-3">{f.format}</span>
              <button
                type="button"
                title={`Remove ${f.family}`}
                aria-label={`Remove ${f.family}`}
                onClick={() => void removeCustom(f.id)}
                className="press grid size-7 shrink-0 place-items-center rounded-[10px] text-fg-3 hover:bg-red-500/10 hover:text-red-500"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * The full Google Fonts catalogue, searched in the app. A font is
 * picked for headings or body: it is registered, loaded and saved in
 * this browser, so designs using it keep working. The catalogue list
 * is cached for a week; the fonts themselves load from Google.
 */
export function GoogleFontsBrowser({ onPick }: { onPick: (id: string, target: "heading" | "body") => void }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState("")
  const [list, setList] = useState<GoogleFontMeta[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [picking, setPicking] = useState<string | null>(null)
  const openBrowser = async () => {
    setOpen(true)
    if (list) return
    setBusy(true)
    setError(null)
    try {
      setList(await fetchGoogleFontsList())
    } catch {
      setError("Couldn’t load the font list. Check your connection and try again.")
    } finally {
      setBusy(false)
    }
  }
  const results = list ? searchGoogleFonts(list, q) : []
  const pick = async (meta: GoogleFontMeta, target: "heading" | "body") => {
    const def = fontDefFromMeta(meta)
    setPicking(`${def.id}:${target}`)
    try {
      await useFontLibrary.getState().addDynamic(def)
      await ensureFont(def.id)
      onPick(def.id, target)
      setOpen(false)
      toast(`${meta.family} added`, { tone: "success" })
    } catch {
      toast(`Couldn’t load ${meta.family}`, { tone: "error" })
    } finally {
      setPicking(null)
    }
  }
  return (
    <>
      <Button size="sm" variant="soft" onClick={() => void openBrowser()}>
        <Search size={14} /> Browse all Google Fonts
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} label="Browse Google Fonts" className="max-h-[85dvh] w-[min(560px,calc(100vw-32px))] rounded-[28px]">
        <div className="flex items-center justify-between gap-3 px-5 pt-5">
          <div>
            <h2 className="text-[19px] font-[750] tracking-[-0.02em]">Google Fonts</h2>
            <p className="mt-0.5 text-[13px] text-fg-3">The full catalogue, searched in the app. Picked fonts are saved in this browser.</p>
          </div>
          <Button size="icon" variant="ghost" onClick={() => setOpen(false)} aria-label="Close">
            <X size={16} />
          </Button>
        </div>
        <div className="px-5 pt-4">
          <TextField label="Search fonts" placeholder="Try Roboto, Fraunces, Space Grotesk…" value={q} onChange={setQ} icon={<Search size={15} />} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {busy && (
            <p className="flex items-center gap-2 text-[13px] text-fg-3">
              <Loader2 size={15} className="animate-spin" /> Loading the catalogue…
            </p>
          )}
          {error && <p className="text-[13px] text-red-500">{error}</p>}
          {!busy && !error && list && results.length === 0 && <p className="text-[13px] text-fg-3">No fonts match that search.</p>}
          {!busy && !error && (
            <ul className="grid gap-2">
              {results.map((meta) => {
                const def = fontDefFromMeta(meta)
                return (
                  <li key={meta.id} className="flex items-center gap-3 rounded-[16px] border border-line bg-surface-2 p-2.5">
                    <span className="min-w-0 flex-1">
                      <span
                        className="block truncate text-[16px] leading-tight"
                        style={{ fontFamily: `'${previewFamily(def.id)}', inherit` }}
                        onPointerEnter={() => {
                          registerFontDef(def)
                          previewFont(def.id)
                        }}
                      >
                        {meta.family}
                      </span>
                      <span className="block text-[12px] text-fg-3">
                        {meta.category} · {meta.variants.length} styles
                      </span>
                    </span>
                    <Button size="sm" variant="soft" disabled={picking != null} onClick={() => void pick(meta, "heading")}>
                      {picking === `${def.id}:heading` ? "Adding…" : "Headings"}
                    </Button>
                    <Button size="sm" variant="soft" disabled={picking != null} onClick={() => void pick(meta, "body")}>
                      {picking === `${def.id}:body` ? "Adding…" : "Body"}
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </Modal>
    </>
  )
}
