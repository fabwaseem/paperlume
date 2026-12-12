"use client"

import { Check } from "lucide-react"
import { FORMATS, formatHint } from "@/lib/formats"
import { useCurrent, useStudio } from "@/lib/store"
import { getTemplate } from "@/templates/registry"
import { KINDS } from "@/templates/types"
import { cx, PanelHeader } from "../ui"

export function SizePanel() {
  const design = useCurrent()
  const update = useStudio((s) => s.update)
  const kind = getTemplate(design.templateId).kind
  const allowed = KINDS[kind].formats
  const formats = FORMATS.filter((f) => allowed.includes(f.id))

  return (
    <div>
      <PanelHeader title="Size" sub={`Sizes for ${KINDS[kind].label.toLowerCase()}. The layout adapts; square sizes drop secondary copy.`} />
      <div className="grid gap-1.5 px-5 pb-5">
        {formats.map((f) => {
          const on = f.id === design.format
          const ratio = f.h / f.w
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => update((d) => void (d.format = f.id))}
              className={cx("sq flex items-center gap-3.5 rounded-[14px] px-3 py-2.5 text-left transition-colors", on ? "bg-fg text-bg" : "hover:bg-card-2")}
            >
              <span className="grid size-11 flex-none place-items-center">
                <span
                  className={cx("block rounded-[3px] border-[1.5px]", on ? "border-volt bg-volt/20" : "border-fg-3")}
                  style={{ width: ratio >= 1 ? 30 / ratio : 30, height: ratio >= 1 ? 30 : 30 * ratio }}
                />
              </span>
              <span className="flex-1">
                <span className="block text-[14px] font-[700]">{f.label}</span>
                <span className={cx("block font-mono text-[11.5px]", on ? "text-bg/60" : "text-fg-3")}>
                  {formatHint(f)} · {f.group}
                </span>
              </span>
              {on && <Check size={16} className="text-volt" strokeWidth={3} />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
