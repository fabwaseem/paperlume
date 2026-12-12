"use client"

import { ArrowLeftRight, Check, Lock, Unlock } from "lucide-react"
import { useState } from "react"
import { FORMATS, formatHint, formatOf, type CustomSize, type Format, type Unit } from "@/lib/formats"
import { useCurrent, useStudio } from "@/lib/store"
import { getTemplate } from "@/templates/registry"
import { KINDS } from "@/templates/types"
import { Button, cx, Eyebrow, NumberField, PanelHeader, Section, Segmented } from "../ui"

function Ratio({ f, on }: { f: { w: number; h: number }; on: boolean }) {
  const r = f.h / f.w
  const box = 34
  return (
    <span className="grid size-12 flex-none place-items-center">
      <span
        className={cx("block rounded-[5px] border-2 transition-colors duration-300", on ? "border-volt bg-volt/25" : "border-fg-3/70")}
        style={{ width: r >= 1 ? box / r : box, height: r >= 1 ? box : box * r }}
      />
    </span>
  )
}

const RATIOS = [
  { label: "1:1", w: 1, h: 1 },
  { label: "4:5", w: 4, h: 5 },
  { label: "2:3", w: 2, h: 3 },
  { label: "9:16", w: 9, h: 16 },
  { label: "16:9", w: 16, h: 9 },
  { label: "3:1", w: 3, h: 1 },
]

const LIMITS: Record<Unit, { min: number; max: number; step: number }> = {
  px: { min: 100, max: 8000, step: 10 },
  mm: { min: 20, max: 1200, step: 1 },
  in: { min: 1, max: 48, step: 0.1 },
}

export function SizePanel() {
  const design = useCurrent()
  const update = useStudio((s) => s.update)
  const kind = getTemplate(design.templateId).kind
  const allowed = KINDS[kind].formats
  const formats = allowed.map((id) => FORMATS.find((f) => f.id === id)).filter(Boolean) as Format[]
  const current = formatOf(design)
  const custom: CustomSize = design.custom ?? { w: current.w, h: current.h, unit: current.unit }
  const [locked, setLocked] = useState(false)

  const setCustom = (next: CustomSize) =>
    update((d) => {
      d.format = "custom"
      d.custom = next
    }, "custom")

  const setW = (w: number) => setCustom({ ...custom, w, h: locked ? Math.round((w * custom.h) / custom.w * 100) / 100 : custom.h })
  const setH = (h: number) => setCustom({ ...custom, h, w: locked ? Math.round((h * custom.w) / custom.h * 100) / 100 : custom.w })

  const groups = [...new Set(formats.map((f) => f.group))]

  return (
    <div>
      <PanelHeader title="Size" sub={`Sizes for ${KINDS[kind].label.toLowerCase()}. The layout adapts to each one.`} />
      <div className="px-5">
        {groups.map((g) => (
          <section key={g} className="pb-3 pt-2">
            <Eyebrow>{g}</Eyebrow>
            <div className="stagger grid grid-cols-2 gap-2">
              {formats
                .filter((f) => f.group === g)
                .map((f, i) => {
                  const on = f.id === design.format
                  return (
                    <button
                      key={f.id}
                      type="button"
                      style={{ "--i": i } as React.CSSProperties}
                      onClick={() =>
                        update((d) => {
                          d.format = f.id
                        })
                      }
                      className={cx(
                        "press relative flex flex-col items-start gap-1 rounded-[18px] p-3 text-left transition-colors duration-200",
                        on ? "bg-fg text-bg" : "bg-card-2/70 hover:bg-card-2",
                      )}
                    >
                      <Ratio f={f} on={on} />
                      <span className="text-[13px] font-[700] leading-tight">{f.label}</span>
                      <span className={cx("font-mono text-[10.5px]", on ? "text-bg/60" : "text-fg-3")}>{formatHint(f)}</span>
                      {on && (
                        <span className="round absolute right-2.5 top-2.5 grid size-5 place-items-center rounded-full bg-volt text-ink">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  )
                })}
            </div>
          </section>
        ))}

        <Section title="Custom size" defaultOpen={design.format === "custom"}>
          <div className="flex flex-wrap gap-1.5">
            {RATIOS.map((r) => (
              <Button
                key={r.label}
                size="sm"
                variant="soft"
                onClick={() => {
                  const w = custom.unit === "px" ? 1200 : custom.unit === "mm" ? 210 : 8
                  setCustom({ unit: custom.unit, w, h: Math.round(((w * r.h) / r.w) * 100) / 100 })
                }}
              >
                {r.label}
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
            <NumberField label="Width" value={custom.w} {...LIMITS[custom.unit]} onChange={setW} />
            <Button size="icon" variant={locked ? "primary" : "ghost"} title={locked ? "Unlock ratio" : "Lock ratio"} aria-label="Lock ratio" onClick={() => setLocked(!locked)} className="mb-0.5">
              {locked ? <Lock size={15} /> : <Unlock size={15} />}
            </Button>
            <NumberField label="Height" value={custom.h} {...LIMITS[custom.unit]} onChange={setH} />
          </div>
          <Segmented<Unit>
            label="Unit"
            value={custom.unit}
            onChange={(unit) => {
              // Convert so the physical size stays the same.
              const toMm = { px: 25.4 / 96, mm: 1, in: 25.4 }
              const k = toMm[custom.unit] / toMm[unit]
              const round = unit === "in" ? 100 : 1
              setCustom({ unit, w: Math.round(custom.w * k * round) / round, h: Math.round(custom.h * k * round) / round })
            }}
            options={[
              { value: "px", label: "Pixels" },
              { value: "mm", label: "Millimetres" },
              { value: "in", label: "Inches" },
            ]}
          />
          <Button variant="soft" onClick={() => setCustom({ ...custom, w: custom.h, h: custom.w })}>
            <ArrowLeftRight size={15} /> Swap orientation
          </Button>
          <p className="text-[12px] leading-[1.45] text-fg-3">
            Very different shapes from the template’s own may crowd or space out the layout. Wide sizes hide secondary copy.
          </p>
        </Section>
        <div className="h-6" />
      </div>
    </div>
  )
}
