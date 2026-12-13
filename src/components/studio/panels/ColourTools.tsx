"use client"

import { useRef, useState } from "react"
import {
  contrastRatio,
  contrastVerdict,
  fixContrast,
  HARMONY_LABELS,
  harmony,
  parseAse,
  parsePaletteText,
  type HarmonyKind,
} from "@/lib/colour-tools"
import type { Style } from "@/lib/design"
import { toast } from "@/lib/toast"
import { Button, cx, fieldCls, Label, Section, Select } from "../ui"

const KINDS: HarmonyKind[] = ["complementary", "triadic", "analogous", "split", "mono"]

function Swatches({ colors, imported, onPick }: { colors: string[]; imported?: boolean; onPick: (c: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          title={c}
          aria-label={imported ? `Use imported ${c}` : `Use ${c}`}
          onClick={() => onPick(c)}
          className="press size-9 rounded-[12px] shadow-[inset_0_0_0_1px_var(--hair-2)] transition-transform hover:scale-105"
          style={{ background: c }}
        />
      ))}
    </div>
  )
}

function ContrastRow({ label, fg, bg, onFix }: { label: string; fg: string; bg: string; onFix: () => void }) {
  const ratio = contrastRatio(fg, bg)
  const verdict = contrastVerdict(ratio)
  const ok = verdict === "AAA" || verdict === "AA"
  return (
    <div className="flex min-h-9 items-center justify-between gap-3">
      <span className="text-[13.5px] text-fg-2">{label}</span>
      <span className="flex items-center gap-2">
        <span className="font-mono text-[13px]">{ratio.toFixed(1)}:1</span>
        <span
          className={cx(
            "rounded-full px-2 py-0.5 text-[11.5px] font-[650]",
            ok ? "bg-[rgb(22_163_74/0.12)] text-[rgb(22_101_52)]" : "bg-[rgb(220_38_38/0.12)] text-[rgb(153_27_27)]",
          )}
        >
          {verdict === "Fail" ? "Fails AA" : verdict === "AA large" ? "AA large only" : verdict}
        </span>
        {!ok && (
          <Button size="sm" variant="soft" onClick={onFix}>
            Fix contrast
          </Button>
        )}
      </span>
    </div>
  )
}

/**
 * Colour tools for the style panel: harmonies built from the accent,
 * contrast checks for text and accent on paper, and palette imports.
 * Every change goes through the panel's apply, so the brand lock still
 * applies. The eyedropper lives in the colour picker itself.
 */
export function ColourTools({ style, onApply }: { style: Style; onApply: (patch: Partial<Style>, key: string) => void }) {
  const [kind, setKind] = useState<HarmonyKind>("complementary")
  const [text, setText] = useState("")
  const [imported, setImported] = useState<string[]>([])
  const fileRef = useRef<HTMLInputElement>(null)
  const set = harmony(style.accent, kind)

  const take = (colours: string[]) => {
    if (colours.length === 0) {
      toast("No colours found in that", { tone: "error" })
      return
    }
    setImported(colours)
    toast(`Imported ${colours.length} colours`, { tone: "success" })
  }

  const importFile = async (file: File) => {
    take(parseAse(await file.arrayBuffer()))
  }

  return (
    <Section title="Colour tools">
      <div>
        <Select
          label="Harmony"
          value={kind}
          options={KINDS.map((k) => ({ value: k, label: HARMONY_LABELS[k] }))}
          onChange={setKind}
        />
        <div className="mt-2">
          <Swatches colors={set} onPick={(c) => onApply({ accent: c }, "harmony")} />
        </div>
        {set.length > 1 && (
          <Button size="sm" variant="soft" className="mt-2" onClick={() => onApply({ accent: set[0], accent2: set[1] }, "harmony")}>
            Use these colours
          </Button>
        )}
      </div>

      <div>
        <Label>Contrast</Label>
        <div className="grid gap-1">
          <ContrastRow label="Text on paper" fg={style.ink} bg={style.paper} onFix={() => onApply({ ink: fixContrast(style.ink, style.paper) }, "contrast")} />
          <ContrastRow label="Accent on paper" fg={style.accent} bg={style.paper} onFix={() => onApply({ accent: fixContrast(style.accent, style.paper) }, "contrast")} />
        </div>
      </div>

      <div>
        <Label>Import a palette</Label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste a Coolors link, CSS, or hex colours…"
          aria-label="Paste a palette"
          rows={2}
          className={cx(fieldCls, "w-full resize-none px-3 py-2 text-[13.5px]")}
        />
        <div className="mt-2 flex gap-2">
          <Button size="sm" variant="soft" onClick={() => take(parsePaletteText(text))}>
            Import palette
          </Button>
          <Button size="sm" variant="soft" onClick={() => fileRef.current?.click()}>
            Import .ase file
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".ase"
            className="hidden"
            aria-label="Import an .ase file"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void importFile(f)
              e.target.value = ""
            }}
          />
        </div>
        {imported.length > 0 && (
          <div className="mt-2">
            <Swatches colors={imported} imported onPick={(c) => onApply({ accent: c }, "import")} />
          </div>
        )}
      </div>
    </Section>
  )
}
