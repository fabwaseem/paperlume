"use client"

import { ArrowLeftRight, Image as ImageIcon, RotateCcw, Shuffle, Sparkles } from "lucide-react"
import { useMemo, useState } from "react"
import { brandAllowsStylePatch, brandAllowsTextStyle, lockedKit, useActiveKit } from "@/lib/brands"
import { BASE_STYLE, PALETTES, type Background, type Glow, type Style, type TextStyleDef, type TextStyleId, type Texture } from "@/lib/design"
import { FONT_CATEGORIES, FONTS, fontStack, getFont, previewFamily, previewFont, type FontDef } from "@/lib/fonts"
import { useFontLibrary } from "@/lib/font-library"
import { paletteFromImage } from "@/lib/palette"
import { useCurrent, useStudio } from "@/lib/store"
import { TEXT_STYLE_IDS, TEXT_STYLE_NAMES, textStyles, updateTextStyle } from "@/lib/text-styles"
import { toast } from "@/lib/toast"
import { getTemplate } from "@/templates/registry"
import { FontUpload, GoogleFontsBrowser } from "../font-ui"
import { Button, ColorField, cx, Eyebrow, Label, PanelHeader, Section, Segmented, Select, Slider, Toggle } from "../ui"
import { ColourTools } from "./ColourTools"

const PAIRINGS = [
  { name: "Modern", heading: "urbanist", body: "urbanist" },
  { name: "Editorial", heading: "fraunces", body: "inter" },
  { name: "Tech", heading: "space-grotesk", body: "dm-sans" },
  { name: "Bold", heading: "archivo", body: "inter" },
  { name: "Elegant", heading: "playfair", body: "lora" },
  { name: "Friendly", heading: "nunito", body: "nunito" },
  { name: "Poster", heading: "anton", body: "inter" },
  { name: "Swiss", heading: "inter", body: "inter" },
  { name: "Luxury", heading: "cormorant", body: "raleway" },
  { name: "Playful", heading: "bricolage", body: "figtree" },
  { name: "Geometric", heading: "sora", body: "manrope" },
  { name: "Handmade", heading: "caveat", body: "outfit" },
]

function fontOption(f: FontDef) {
  return {
    value: f.id,
    label: f.family,
    group: f.category,
    render: (
      <span
        className="block truncate text-[17px] leading-tight"
        style={{ fontFamily: `'${previewFamily(f.id)}', inherit` }}
        onPointerEnter={() => previewFont(f.id)}
      >
        {f.family}
      </span>
    ),
  }
}

/** The font picker options: the curated fonts, then Google fonts picked from the browser in their groups, then uploads. */
function useFontOptions() {
  const custom = useFontLibrary((s) => s.custom)
  const dynamic = useFontLibrary((s) => s.dynamic)
  return useMemo(() => {
    const options = []
    for (const cat of FONT_CATEGORIES) {
      for (const f of FONTS.filter((f) => f.category === cat)) options.push(fontOption(f))
      for (const f of dynamic.filter((f) => f.category === cat)) options.push(fontOption(f))
    }
    for (const f of custom) {
      options.push({
        value: `custom:${f.id}`,
        label: f.family,
        group: "Custom",
        render: (
          <span className="block truncate text-[17px] leading-tight" style={{ fontFamily: `"${f.family}", inherit` }}>
            {f.family}
          </span>
        ),
      })
    }
    return options
  }, [custom, dynamic])
}

export function FontSelect({
  label,
  value,
  onChange,
  extra = [],
  width,
}: {
  label?: string
  width?: number
  value: string
  onChange: (id: string) => void
  /** Options listed before the fonts, such as "Same as design". */
  extra?: { value: string; label: string }[]
}) {
  const options = useFontOptions()
  return (
    <Select
      label={label}
      value={value}
      options={[...extra, ...options]}
      width={width}
      onChange={onChange}
      onOpen={() => FONTS.forEach((f) => previewFont(f.id))}
      renderValue={(o) => (
        <span
          className="truncate text-[16px]"
          style={value ? { fontFamily: value.startsWith("custom:") ? `"${o?.label}", inherit` : `'${previewFamily(value)}', inherit` } : undefined}
          onPointerEnter={() => value && previewFont(value)}
        >
          {o?.label}
        </span>
      )}
    />
  )
}

export function StylePanel() {
  const design = useCurrent()
  const update = useStudio((s) => s.update)
  const s = design.style
  const activeKit = useActiveKit()
  const set = (key: string, patch: Partial<Style>) => {
    // A locked brand kit keeps off-brand colours and fonts out.
    if (!brandAllowsStylePatch(patch)) {
      toast("Brand lock is on — that colour or font is not in the kit", { tone: "error" })
      return
    }
    update((d) => Object.assign(d.style, patch), key)
  }
  const headWeights = getFont(s.headingFont).weights.filter((w) => w >= 300)
  const template = getTemplate(design.templateId)
  const swatches = [s.accent, s.accent2, s.paper, s.ink]
  const [extracting, setExtracting] = useState(false)
  const [editingStyle, setEditingStyle] = useState<TextStyleId | null>(null)
  const textStyleDefs = textStyles(s)
  const setTextStyle = (id: TextStyleId, patch: Partial<TextStyleDef>, key: string) => {
    if (!brandAllowsTextStyle(patch)) {
      toast("Brand lock is on — that colour or font is not in the kit", { tone: "error" })
      return
    }
    update((d) => updateTextStyle(d, id, patch), `ts:${id}:${key}`)
  }
  const photoSrc = design.content.photo.src

  const fromPhoto = async () => {
    if (!photoSrc) return toast("Add a photo first, in the Photo tab.")
    setExtracting(true)
    try {
      set("palette", await paletteFromImage(photoSrc))
      toast("Colours taken from your photo", { tone: "success" })
    } catch {
      toast("Couldn’t read colours from that photo", { tone: "error" })
    } finally {
      setExtracting(false)
    }
  }

  return (
    <div>
      <PanelHeader
        title="Style"
        sub="Colour, type and finish. Works the same on every template."
        aside={
          <Button
            size="icon-sm"
            variant="ghost"
            title={`Reset to ${template.name} style`}
            onClick={() => {
              if (lockedKit()) {
                toast("Brand lock is on — the template style is off-brand", { tone: "error" })
                return
              }
              update((d) => void (d.style = { ...BASE_STYLE, ...template.style }))
            }}
          >
            <RotateCcw size={15} />
          </Button>
        }
      />
      {activeKit?.locked && (
        <p className="px-5 pt-3 text-[12.5px] leading-snug text-fg-2">
          Brand lock is on — colours and fonts follow {activeKit.name}.
        </p>
      )}
      <div className="px-5">
        <Section
          title="Colours"
          aside={
            <div className="flex">
              <Button size="icon-sm" variant="ghost" title="Swap accents" onClick={() => set("swap", { accent: s.accent2, accent2: s.accent })}>
                <ArrowLeftRight size={15} />
              </Button>
              <Button
                size="icon-sm"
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
          <div className="stagger grid grid-cols-6 gap-2">
            {PALETTES.map((p, i) => {
              const on = p.accent === s.accent && p.accent2 === s.accent2
              return (
                <button
                  key={p.name}
                  type="button"
                  title={p.name}
                  style={{ "--i": i, background: `linear-gradient(135deg, ${p.accent} 50%, ${p.accent2} 50%)` } as React.CSSProperties}
                  onClick={() => set("palette", { accent: p.accent, accent2: p.accent2, paper: p.paper, ink: p.ink })}
                  className={cx(
                    "press relative aspect-square overflow-hidden rounded-[14px] transition-[scale,box-shadow] duration-200 hover:scale-105",
                    on ? "shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--fg)]" : "shadow-[inset_0_0_0_1px_var(--hair-2)]",
                  )}
                >
                  <span className="round absolute bottom-1 right-1 size-2.5 rounded-full" style={{ background: p.ink, boxShadow: `0 0 0 2px ${p.paper}` }} />
                </button>
              )
            })}
          </div>
          <Button size="sm" variant="soft" onClick={fromPhoto} disabled={extracting}>
            <ImageIcon size={14} /> {extracting ? "Reading photo…" : "Match colours to my photo"}
          </Button>
          <div className="grid grid-cols-2 gap-2.5">
            <ColorField label="Accent" value={s.accent} swatches={swatches} onChange={(v) => set("accent", { accent: v })} />
            <ColorField label="Second accent" value={s.accent2} swatches={swatches} onChange={(v) => set("accent2", { accent2: v })} />
            <ColorField label="Paper" value={s.paper} swatches={swatches} onChange={(v) => set("paper", { paper: v })} />
            <ColorField label="Ink" value={s.ink} swatches={swatches} onChange={(v) => set("ink", { ink: v })} />
          </div>
        </Section>

        <ColourTools style={s} onApply={(patch, key) => set(key, patch)} />

        <Section title="Typography">
          <div>
            <Eyebrow>Pairings</Eyebrow>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-2" onPointerEnter={() => PAIRINGS.forEach((p) => previewFont(p.heading))}>
              {PAIRINGS.map((p) => {
                const on = s.headingFont === p.heading && s.bodyFont === p.body
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => set("pair", { headingFont: p.heading, bodyFont: p.body, headingWeight: null })}
                    className={cx(
                      "press flex min-w-0 flex-col items-start gap-1 rounded-[16px] p-2.5 text-left transition-colors",
                      on ? "bg-fg text-bg" : "bg-card-2 hover:bg-hair-2",
                    )}
                  >
                    <span className="text-[26px] leading-none" style={{ fontFamily: `'${previewFamily(p.heading)}', inherit` }}>
                      Aa
                    </span>
                    <span className="truncate text-[11.5px] font-[650]">{p.name}</span>
                  </button>
                )
              })}
            </div>
          </div>
          <FontSelect label="Headings" value={s.headingFont} onChange={(id) => set("hf", { headingFont: id, headingWeight: null })} />
          <FontSelect label="Body" value={s.bodyFont} onChange={(id) => set("bf", { bodyFont: id })} />
          <FontUpload />
          <GoogleFontsBrowser onPick={(id, target) => set("gf", target === "heading" ? { headingFont: id, headingWeight: null } : { bodyFont: id })} />
          <div>
            <Label>Heading weight</Label>
            <div className="flex flex-wrap gap-1">
              {[null, ...headWeights].map((w) => (
                <button
                  key={String(w)}
                  type="button"
                  onClick={() => set("hw", { headingWeight: w })}
                  className={cx(
                    "press h-8 min-w-10 rounded-[11px] px-2 font-mono text-[12px] transition-colors",
                    s.headingWeight === w ? "bg-fg text-bg" : "bg-card-2 text-fg-2 hover:text-fg",
                  )}
                >
                  {w ?? "Auto"}
                </button>
              ))}
            </div>
          </div>
          <Slider
            label="Heading size"
            min={0.6}
            max={1.5}
            step={0.01}
            defaultValue={1}
            value={s.headingScale}
            format={(v) => `${Math.round(v * 100)}%`}
            onChange={(v) => set("hs", { headingScale: v })}
          />
          <Slider
            label="Letter spacing"
            min={-0.08}
            max={0.12}
            step={0.005}
            defaultValue={0}
            value={s.tracking ?? 0}
            format={(v) => (s.tracking == null ? "Template" : `${v.toFixed(3)}em`)}
            onChange={(v) => set("tr", { tracking: v })}
          />
          <Toggle label="Uppercase headings" checked={s.uppercase} onChange={(v) => set("up", { uppercase: v })} />
        </Section>

        <Section title="Text styles">
          <div className="grid gap-2">
            {TEXT_STYLE_IDS.map((id) => {
              const def = textStyleDefs[id]
              const open = editingStyle === id
              const weights = getFont(def.font || s.headingFont).weights.filter((w) => w >= 300)
              return (
                <div key={id} className="rounded-[14px] bg-card-2">
                  <button
                    type="button"
                    onClick={() => setEditingStyle(open ? null : id)}
                    aria-expanded={open}
                    className="press flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left"
                  >
                    <span
                      className="truncate text-[18px] leading-none"
                      style={{
                        fontFamily: fontStack(def.font || s.bodyFont),
                        fontWeight: def.weight ?? 500,
                        color: def.color ?? s.ink,
                        letterSpacing: def.tracking != null ? `${def.tracking}em` : undefined,
                        lineHeight: def.leading,
                      }}
                    >
                      {TEXT_STYLE_NAMES[id]}
                    </span>
                    <span className="shrink-0 font-mono text-[12px] text-fg-2">
                      {getFont(def.font || s.bodyFont).family} · {Math.round((def.size ?? 1) * 100)}%
                    </span>
                  </button>
                  {open && (
                    <div className="grid gap-3 border-t border-line px-3 py-3">
                      <FontSelect label="Font" value={def.font ?? ""} onChange={(font) => setTextStyle(id, { font }, "font")} extra={[{ value: "", label: "Design font" }]} />
                      <Slider
                        label="Size"
                        value={def.size ?? 1}
                        min={0.5}
                        max={3}
                        step={0.05}
                        defaultValue={1}
                        format={(v) => `${Math.round(v * 100)}%`}
                        onChange={(size) => setTextStyle(id, { size }, "size")}
                      />
                      <div>
                        <Label>Weight</Label>
                        <div className="flex flex-wrap gap-1">
                          {[undefined, ...weights].map((w) => (
                            <button
                              key={String(w)}
                              type="button"
                              onClick={() => setTextStyle(id, { weight: w }, "weight")}
                              className={cx(
                                "press h-8 min-w-10 rounded-[11px] px-2 font-mono text-[12px] transition-colors",
                                (def.weight ?? undefined) === w ? "bg-fg text-bg" : "bg-card text-fg-2 hover:text-fg",
                              )}
                            >
                              {w ?? "Auto"}
                            </button>
                          ))}
                        </div>
                      </div>
                      <ColorField label="Colour" value={def.color ?? s.ink} swatches={swatches} onChange={(color) => setTextStyle(id, { color }, "color")} />
                      {def.color && (
                        <button type="button" className="press -mt-1 w-fit text-[13px] text-fg-2 underline" onClick={() => setTextStyle(id, { color: undefined }, "color")}>
                          Use the text&apos;s own colour
                        </button>
                      )}
                      <Slider
                        label="Letter spacing"
                        value={def.tracking ?? 0}
                        min={-0.05}
                        max={0.1}
                        step={0.005}
                        defaultValue={0}
                        format={(v) => `${v.toFixed(3)}em`}
                        onChange={(tracking) => setTextStyle(id, { tracking }, "tracking")}
                      />
                      <Slider
                        label="Line height"
                        value={def.leading ?? 1.4}
                        min={0.8}
                        max={2}
                        step={0.05}
                        defaultValue={1.4}
                        format={(v) => `${v.toFixed(2)}`}
                        onChange={(leading) => setTextStyle(id, { leading }, "leading")}
                      />
                      <Segmented<"left" | "center" | "right" | null>
                        label="Align"
                        value={def.align ?? null}
                        onChange={(v) => setTextStyle(id, { align: v ?? undefined }, "align")}
                        options={[
                          { value: null, label: "As written" },
                          { value: "left", label: "Left" },
                          { value: "center", label: "Centre" },
                          { value: "right", label: "Right" },
                        ]}
                      />
                      <Segmented<"upper" | "title" | "lower" | null>
                        label="Case"
                        value={def.case && def.case !== "none" ? def.case : null}
                        onChange={(v) => setTextStyle(id, { case: v ?? undefined }, "case")}
                        options={[
                          { value: null, label: "As written" },
                          { value: "upper", label: "Upper" },
                          { value: "title", label: "Title" },
                          { value: "lower", label: "Lower" },
                        ]}
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <p className="text-[13px] leading-snug text-fg-2">Link a text to a style from its font menu. Editing a style here updates every text linked to it.</p>
        </Section>

        <Section title="Background">
          <Segmented<Background>
            value={s.background}
            onChange={(v) => set("bg", { background: v })}
            options={[
              { value: "template", label: "Design" },
              { value: "solid", label: "Plain" },
              { value: "soft", label: "Soft" },
              { value: "mesh", label: "Mesh" },
              { value: "dark", label: "Dark" },
            ]}
          />
          <Segmented<Texture>
            label="Texture"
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

        <Section title="Shape and finish">
          <Slider
            label="Corner roundness"
            min={0}
            max={2}
            step={0.05}
            defaultValue={1}
            value={s.roundness}
            format={(v) => (v === 0 ? "Square" : v === 1 ? "Default" : `${Math.round(v * 100)}%`)}
            onChange={(v) => set("r", { roundness: v })}
          />
          <Toggle label="Squircle corners" hint="Smooth, continuous corners like macOS" icon={<Sparkles size={16} />} checked={s.squircle} onChange={(v) => set("sq", { squircle: v })} />
          <Toggle label="Shadows" hint="Turn off for a flat, print-friendly look" checked={s.shadows} onChange={(v) => set("sh", { shadows: v })} />
        </Section>
        <div className="h-6" />
      </div>
    </div>
  )
}
