"use client"

import { Check } from "lucide-react"
import { useMemo, useState } from "react"
import { BASE_STYLE } from "@/lib/design"
import { useCurrent, useStudio } from "@/lib/store"
import { KIND_ORDER, templatesOf } from "@/templates/registry"
import { KINDS } from "@/templates/types"
import { Thumb } from "../Thumb"
import { cx, PanelHeader, Toggle } from "../ui"

export function TemplatesPanel() {
  const design = useCurrent()
  const applyTemplate = useStudio((s) => s.applyTemplate)
  const [keepStyle, setKeepStyle] = useState(false)

  // Previews show your own words in each template's look.
  const previews = useMemo(
    () =>
      KIND_ORDER.map((kind) => ({
        kind,
        items: templatesOf(kind).map((t) => ({
          t,
          design: {
            ...design,
            templateId: t.id,
            format: KINDS[kind].defaultFormat,
            style: keepStyle ? design.style : { ...BASE_STYLE, ...t.style },
          },
        })),
      })),
    // Re-render previews when the words change, not on every style tweak elsewhere.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [design.content, design.hidden, keepStyle, keepStyle ? design.style : null],
  )

  return (
    <div>
      <PanelHeader title="Templates" sub="Your words stay put when you switch. Each preview uses your current text." />
      <div className="px-5 pb-2">
        <Toggle label="Keep my colours and fonts" checked={keepStyle} onChange={setKeepStyle} />
      </div>
      {previews.map(({ kind, items }) => (
        <section key={kind} className="px-5 pb-4 pt-3">
          <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-fg-3">{KINDS[kind].label}</h3>
          <div className="grid grid-cols-2 gap-3">
            {items.map(({ t, design: preview }) => {
              const active = t.id === design.templateId
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => applyTemplate(t.id, !keepStyle)}
                  className="group text-left"
                  aria-pressed={active}
                >
                  <span
                    className={cx(
                      "sq relative block overflow-hidden rounded-[14px] bg-card-2 transition-[box-shadow,transform] duration-300 ease-out-soft group-hover:-translate-y-0.5",
                      active ? "shadow-[0_0_0_2px_var(--fg)]" : "shadow-[0_0_0_1px_var(--hair)] group-hover:shadow-[0_0_0_1px_var(--hair-2),0_12px_24px_-14px_rgb(0_0_0/0.4)]",
                    )}
                  >
                    <Thumb design={preview} width={148} />
                    {active && (
                      <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-volt text-ink">
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}
                  </span>
                  <span className="mt-2 block text-[13px] font-[700]">{t.name}</span>
                  <span className="block text-[11.5px] leading-[1.35] text-fg-3">{t.description}</span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
