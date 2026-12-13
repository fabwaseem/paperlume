"use client"

import { ImagePlus, Star, Trash2, X } from "lucide-react"
import { useRef, useState } from "react"
import { useActiveKit, useBrands } from "@/lib/brands"
import { useCurrent } from "@/lib/store"
import { toast } from "@/lib/toast"
import { FontSelect } from "./StylePanel"
import { Button, ColorField, cx, fieldCls, Label, PanelHeader, Section, Toggle } from "../ui"

const HANDLE_FIELDS = [
  { key: "website", label: "Website" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "instagram", label: "Instagram" },
  { key: "x", label: "X" },
  { key: "youtube", label: "YouTube" },
] as const

/**
 * Brand kits: a brand's logos, colours, fonts, voice and handles, kept in
 * this browser. Pick one as active; "Apply my brand" (the next feature)
 * puts it on the design in one click.
 */
export function BrandPanel() {
  const design = useCurrent()
  const kits = useBrands((s) => s.kits)
  const activeId = useBrands((s) => s.activeId)
  const loaded = useBrands((s) => s.loaded)
  const create = useBrands((s) => s.create)
  const rename = useBrands((s) => s.rename)
  const remove = useBrands((s) => s.remove)
  const update = useBrands((s) => s.update)
  const setActive = useBrands((s) => s.setActive)
  const addLogo = useBrands((s) => s.addLogo)
  const removeLogo = useBrands((s) => s.removeLogo)
  const setPrimaryLogo = useBrands((s) => s.setPrimaryLogo)
  const takeLogoColours = useBrands((s) => s.takeLogoColours)
  const applyBrand = useBrands((s) => s.applyBrand)
  const kit = useActiveKit()
  const input = useRef<HTMLInputElement>(null)
  const [newName, setNewName] = useState("")
  const [logoError, setLogoError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const createKit = () => {
    const s = design.style
    create(newName, {
      colours: { accent: s.accent, accent2: s.accent2, paper: s.paper, ink: s.ink },
      headingFont: s.headingFont,
      bodyFont: s.bodyFont,
    })
    setNewName("")
    toast("Brand kit created", { tone: "success" })
  }

  const uploadLogos = async (files: FileList | null) => {
    if (!kit || !files?.length) return
    setBusy(true)
    setLogoError(null)
    try {
      for (const file of [...files]) {
        const logo = await addLogo(kit.id, file)
        if (!logo) throw new Error("That file is not a logo image")
      }
    } catch (e) {
      setLogoError(e instanceof Error ? e.message : "Couldn’t add that logo")
    } finally {
      setBusy(false)
    }
  }

  const takeColoursFromLogo = async () => {
    if (!kit) return
    const ok = await takeLogoColours(kit.id)
    toast(ok ? "Colours taken from the logo" : "Add a logo first", { tone: ok ? "success" : "error" })
  }

  const applyMyBrand = () => {
    if (!kit) return
    if (applyBrand(kit.id)) toast("Brand applied", { tone: "success" })
  }

  return (
    <div>
      <PanelHeader title="Brand" sub="Your brand kits: logos, colours, fonts and voice." />
      <div className="px-5">
        <div className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") createKit()
            }}
            placeholder="New kit name"
            aria-label="New kit name"
            className={cx(fieldCls, "h-9 min-w-0 flex-1 px-3 text-[13px]")}
          />
          <Button size="sm" onClick={createKit}>
            Create kit
          </Button>
        </div>

        {!loaded ? (
          <p className="mt-4 text-[13px] text-fg-2">Loading your kits…</p>
        ) : kits.length === 0 ? (
          <p className="mt-4 text-[13px] leading-snug text-fg-2">
            No brand kit yet. Create one and it will remember your logos, colours, fonts and voice, starting from
            this design.
          </p>
        ) : (
          <>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {kits.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setActive(k.id)}
                  className={cx(
                    "press h-8 rounded-[11px] px-3 text-[12.5px] font-[650] transition-colors",
                    k.id === activeId ? "bg-fg text-bg" : "bg-card-2 text-fg-2 hover:text-fg",
                  )}
                >
                  {k.name}
                </button>
              ))}
            </div>

            <Button variant="primary" className="mt-3 w-full justify-center" onClick={applyMyBrand} disabled={!kit}>
              Apply my brand
            </Button>

            {kit && (
              <div className="mt-2">
                <div className="mt-2">
                  <Label>Kit name</Label>
                  <input
                    type="text"
                    value={kit.name}
                    onChange={(e) => rename(kit.id, e.target.value)}
                    aria-label="Kit name"
                    className={cx(fieldCls, "h-10 w-full px-3 text-[14px]")}
                  />
                </div>
                <div className="mt-3">
                  <Toggle
                    label="Brand lock"
                    hint="Only this kit's colours and fonts can be used."
                    checked={kit.locked}
                    onChange={(v) => update(kit.id, { locked: v })}
                  />
                </div>

                <Section title="Logos">
                  <div className="grid gap-2">
                    <Button variant="primary" onClick={() => input.current?.click()} disabled={busy}>
                      <ImagePlus size={15} /> Upload a logo
                    </Button>
                    <input
                      ref={input}
                      type="file"
                      accept="image/*,.svg"
                      multiple
                      hidden
                      onChange={(e) => {
                        void uploadLogos(e.target.files)
                        e.target.value = ""
                      }}
                    />
                    {logoError && <p className="text-[12.5px] text-red-500">{logoError}</p>}
                    {kit.logos.length === 0 ? (
                      <p className="text-[13px] leading-snug text-fg-2">
                        No logo yet. SVG stays sharp at any size; photos are kept small.
                      </p>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {kit.logos.map((logo, i) => (
                          <div
                            key={logo.id}
                            className="group relative overflow-hidden rounded-[14px] border border-line bg-card-2"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element -- local data URL thumbnail */}
                            <img src={logo.src} alt={logo.name} className="aspect-square w-full object-contain p-2" />
                            <span className="flex items-center gap-1 truncate px-2 pb-1.5 text-[12px] text-fg-2">
                              {i === 0 && <Star size={11} fill="currentColor" />}
                              {logo.name}
                            </span>
                            <button
                              type="button"
                              title="Delete this logo"
                              aria-label={`Delete logo ${logo.name}`}
                              onClick={() => removeLogo(kit.id, logo.id)}
                              className="press absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100"
                            >
                              <X size={14} />
                            </button>
                            {i !== 0 && (
                              <button
                                type="button"
                                onClick={() => setPrimaryLogo(kit.id, logo.id)}
                                className="press absolute bottom-9 left-1.5 rounded-full bg-black/45 px-2 py-1 text-[11px] font-[650] text-white opacity-0 transition-opacity group-hover:opacity-100"
                              >
                                Make primary
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    <Button size="sm" variant="soft" onClick={() => void takeColoursFromLogo()} disabled={kit.logos.length === 0}>
                      Use logo colours
                    </Button>
                  </div>
                </Section>

                <Section title="Colours">
                  <div className="grid grid-cols-2 gap-2.5">
                    <ColorField
                      label="Accent"
                      value={kit.colours.accent}
                      onChange={(v) => update(kit.id, { colours: { ...kit.colours, accent: v } })}
                    />
                    <ColorField
                      label="Second accent"
                      value={kit.colours.accent2}
                      onChange={(v) => update(kit.id, { colours: { ...kit.colours, accent2: v } })}
                    />
                    <ColorField
                      label="Paper"
                      value={kit.colours.paper}
                      onChange={(v) => update(kit.id, { colours: { ...kit.colours, paper: v } })}
                    />
                    <ColorField
                      label="Ink"
                      value={kit.colours.ink}
                      onChange={(v) => update(kit.id, { colours: { ...kit.colours, ink: v } })}
                    />
                  </div>
                </Section>

                <Section title="Fonts">
                  <div className="grid gap-2.5">
                    <FontSelect
                      label="Headings"
                      value={kit.headingFont}
                      onChange={(id) => update(kit.id, { headingFont: id })}
                    />
                    <FontSelect
                      label="Body"
                      value={kit.bodyFont}
                      onChange={(id) => update(kit.id, { bodyFont: id })}
                    />
                  </div>
                </Section>

                <Section title="Voice notes">
                  <textarea
                    value={kit.voice}
                    onChange={(e) => update(kit.id, { voice: e.target.value })}
                    placeholder="How this brand sounds: short, warm, plain words…"
                    aria-label="Voice notes"
                    className={cx(fieldCls, "auto-grow block min-h-[68px] w-full resize-none py-2.5 leading-[1.45]")}
                  />
                </Section>

                <Section title="Handles and contact">
                  <div className="grid gap-2.5">
                    {HANDLE_FIELDS.map((f) => (
                      <div key={f.key}>
                        <Label>{f.label}</Label>
                        <input
                          type="text"
                          value={kit.handles[f.key]}
                          onChange={(e) => update(kit.id, { handles: { ...kit.handles, [f.key]: e.target.value } })}
                          aria-label={f.label}
                          className={cx(fieldCls, "h-10 w-full px-3 text-[14px]")}
                        />
                      </div>
                    ))}
                  </div>
                </Section>

                <Button
                  size="sm"
                  variant="ghost"
                  className="mt-4"
                  onClick={() => {
                    remove(kit.id)
                    toast("Brand kit deleted", { tone: "success" })
                  }}
                >
                  <Trash2 size={14} /> Delete this kit
                </Button>
              </div>
            )}
          </>
        )}
        <p className="mt-3 text-[12px] leading-snug text-fg-3">
          Kits stay in this browser. The first logo is the primary one.
        </p>
      </div>
    </div>
  )
}
