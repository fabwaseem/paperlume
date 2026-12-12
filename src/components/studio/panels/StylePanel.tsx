"use client"

import { ArrowLeftRight, RotateCcw, Shuffle } from "lucide-react"
import { useEffect, useState } from "react"
import { BASE_STYLE, PALETTES, type Glow, type Style, type Texture } from "@/lib/design"
import { FONTS, getFont, previewFamily, previewFont, type FontCategory } from "@/lib/fonts"
import { useCurrent, useStudio } from "@/lib/store"
import { getTemplate } from "@/templates/registry"
import { Button, ColorField, cx, Label, PanelHeader, Section, Segmented, Slider, Toggle } from "../ui"

function FontPicker({ label, value, onChange }: { label: string; value: string; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const [cat, setCat] = useState<FontCategory | "All">("All")
  useEffect(() => {
    if (open) FONTS.forEach((f) => previewFont(f.id))
  }, [open])
  const current = getFont(value)
  const list = FONTS.filter((f) => cat === "All" || f.category === cat)
  return (
    <div>
      <Label hint={current.category}>{label}</Label>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="sq flex h-11 w-full items-center justify-between rounded-[11px] border border-hair bg-card-2/60 px-3 text-left hover:border-hair-2"
        onPointerEnter={() => previewFont(value)}
      >
        <span className="text-[17px]" style={{ fontFamily: `'${previewFamily(value)}', inherit` }}>
          {current.family}
        </span>
        <span className="text-[12px] text-fg-3">{open ? "Close" : "Change"}</span>
      </button>
      {open && (
        <div className="sq mt-2 rounded-[14px] border border-hair bg-card p-2 shadow-[0_18px_40px_-24px_rgb(0_0_0/0.45)]">
          <div className="mb-2 flex gap-1">
            {(["All", "Sans", "Display", "Serif", "Mono"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={cx("h-7 flex-1 rounded-[8px] text-[12px] font-[650]", cat === c ? "bg-fg text-bg" : "text-fg-2 hover:bg-card-2")}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="scroll-thin grid max-h-64 gap-0.5 overflow-y-auto">
            {list.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  onChange(f.id)
                  setOpen(false)
                }}
                className={cx("flex items-center justify-between rounded-[9px] px-2.5 py-2 text-left", f.id === value ? "bg-volt text-ink" : "hover:bg-card-2")}
              >
                <span className="text-[17px]" style={{ fontFamily: `'${previewFamily(f.id)}', inherit` }}>
                  {f.family}
                </span>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] opacity-60">{f.category}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function StylePanel() {
  const design = useCurrent()
  const update = useStudio((s) => s.update)
  const s = design.style
  const set = (key: string, patch: Partial<Style>) => update((d) => Object.assign(d.style, patch), key)
  const headWeights = getFont(s.headingFont).weights.filter((w) => w >= 300)
  const template = getTemplate(design.templateId)

  return (
    <div>
      <PanelHeader title="Style" sub="Colour, type and finish. Works the same on every template." />
      <div className="px-5">
        <Section
          title="Colours"
          aside={
            <div className="flex">
              <Button size="icon" variant="ghost" title="Swap accents" onClick={() => set("swap", { accent: s.accent2, accent2: s.accent })}>
                <ArrowLeftRight size={15} />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                title="Random palette"
                onClick={() => {
                  const p = PALETTES[Math.floor(Math.random() * PALETTES.length)]
                  set("palette", { accent: p.accent, accent2: p.accent2, paper: p.paper, ink: p.ink })
                }}
              >
                <Shuffle size={15} />
              </Button>
            </div>
          }
        >
          <div className="grid grid-cols-6 gap-2">
            {PALETTES.map((p) => {
              const on = p.accent === s.accent && p.accent2 === s.accent2
              return (
                <button
                  key={p.name}
                  type="button"
                  title={p.name}
                  onClick={() => set("palette", { accent: p.accent, accent2: p.accent2, paper: p.paper, ink: p.ink })}
                  className={cx(
                    "sq relative aspect-square overflow-hidden rounded-[12px] transition-transform hover:scale-105",
                    on ? "shadow-[0_0_0_2px_var(--bg),0_0_0_4px_var(--fg)]" : "shadow-[inset_0_0_0_1px_var(--hair-2)]",
                  )}
                  style={{ background: `linear-gradient(135deg, ${p.accent} 50%, ${p.accent2} 50%)` }}
                >
                  <span className="absolute bottom-1 right-1 size-2.5 rounded-full" style={{ background: p.ink, boxShadow: `0 0 0 2px ${p.paper}` }} />
                </button>
              )
            })}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <ColorField label="Accent" value={s.accent} onChange={(v) => set("accent", { accent: v })} />
            <ColorField label="Second accent" value={s.accent2} onChange={(v) => set("accent2", { accent2: v })} />
            <ColorField label="Paper" value={s.paper} onChange={(v) => set("paper", { paper: v })} />
            <ColorField label="Ink" value={s.ink} onChange={(v) => set("ink", { ink: v })} />
          </div>
        </Section>

        <Section title="Typography">
          <FontPicker label="Headings" value={s.headingFont} onChange={(id) => set("hf", { headingFont: id, headingWeight: null })} />
          <FontPicker label="Body" value={s.bodyFont} onChange={(id) => set("bf", { bodyFont: id })} />
          <div>
            <Label>Heading weight</Label>
            <div className="flex flex-wrap gap-1">
              {[null, ...headWeights].map((w) => (
                <button
                  key={String(w)}
                  type="button"
                  onClick={() => set("hw", { headingWeight: w })}
                  className={cx(
                    "sq h-8 min-w-10 rounded-[9px] px-2 font-mono text-[12px] transition-colors",
                    s.headingWeight === w ? "bg-fg text-bg" : "bg-card-2 text-fg-2 hover:text-fg",
                  )}
                >
                  {w ?? "Auto"}
                </button>
              ))}
            </div>
          </div>
          <Slider label="Heading size" min={0.7} max={1.35} step={0.01} value={s.headingScale} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set("hs", { headingScale: v })} />
          <Toggle label="Custom letter spacing" checked={s.tracking != null} onChange={(on) => set("tr", { tracking: on ? -0.02 : null })} />
          {s.tracking != null && (
            <Slider label="Letter spacing" min={-0.08} max={0.12} step={0.005} value={s.tracking} format={(v) => `${v.toFixed(3)}em`} onChange={(v) => set("tr", { tracking: v })} />
          )}
          <Toggle label="Uppercase headings" checked={s.uppercase} onChange={(v) => set("up", { uppercase: v })} />
        </Section>

        <Section title="Shape and finish">
          <Slider
            label="Corner roundness"
            min={0}
            max={1.8}
            step={0.05}
            value={s.roundness}
            format={(v) => (v === 0 ? "Square" : v === 1 ? "Default" : `${Math.round(v * 100)}%`)}
            onChange={(v) => set("r", { roundness: v })}
          />
          <Toggle label="Shadows" hint="Turn off for a flat, print-friendly look" checked={s.shadows} onChange={(v) => set("sh", { shadows: v })} />
          <Segmented<Texture>
            label="Background texture"
            value={s.texture}
            onChange={(v) => set("tx", { texture: v })}
            options={[
              { value: "none", label: "None" },
              { value: "dots", label: "Dots" },
              { value: "grid", label: "Grid" },
              { value: "lines", label: "Lines" },
              { value: "grain", label: "Grain" },
            ]}
          />
          <Segmented<Glow>
            label="Accent glow"
            value={s.glow}
            onChange={(v) => set("gl", { glow: v })}
            options={[
              { value: "none", label: "None" },
              { value: "top-left", label: "Top left" },
              { value: "top-right", label: "Top right" },
              { value: "bottom", label: "Bottom" },
            ]}
          />
        </Section>

        <div className="py-4">
          <Button className="w-full" onClick={() => update((d) => void (d.style = { ...BASE_STYLE, ...template.style }))}>
            <RotateCcw size={15} /> Reset to {template.name} style
          </Button>
        </div>
      </div>
    </div>
  )
}
