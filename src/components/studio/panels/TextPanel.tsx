"use client"

import { Eye, EyeOff, Plus, Trash2, Upload } from "lucide-react"
import { useRef } from "react"
import type { Content, IconName } from "@/lib/design"
import { ICON_NAMES, ICONS } from "@/lib/icons"
import { fileToLogo } from "@/lib/images"
import { useCurrent, useStudio } from "@/lib/store"
import { getTemplate } from "@/templates/registry"
import { SECTION_LABELS } from "@/templates/types"
import { Button, cx, Label, PanelHeader, Section, Segmented, TextField } from "../ui"

/** Edits content with one undo step per field burst. */
function useEdit() {
  const update = useStudio((s) => s.update)
  return (key: string, recipe: (c: Content) => void) => update((d) => recipe(d.content), key)
}

function IconPicker({ value, onChange }: { value: IconName; onChange: (v: IconName) => void }) {
  return (
    <div>
      <Label>Icon</Label>
      <div className="grid grid-cols-10 gap-1">
        {ICON_NAMES.map((n) => {
          const C = ICONS[n]
          return (
            <button
              key={n}
              type="button"
              title={n}
              onClick={() => onChange(n)}
              className={cx("sq grid aspect-square place-items-center rounded-[8px] transition-colors", n === value ? "bg-fg text-bg" : "text-fg-2 hover:bg-card-2")}
            >
              <C size={15} strokeWidth={2} />
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Row({ children, onRemove }: { children: React.ReactNode; onRemove?: () => void }) {
  return (
    <div className="sq relative grid gap-2.5 rounded-[14px] border border-hair p-3">
      {children}
      {onRemove && (
        <button type="button" onClick={onRemove} title="Remove" className="absolute right-2 top-2 grid size-7 place-items-center rounded-[8px] text-fg-3 hover:bg-card-2 hover:text-fg">
          <Trash2 size={14} />
        </button>
      )}
    </div>
  )
}

export function TextPanel() {
  const design = useCurrent()
  const update = useStudio((s) => s.update)
  const edit = useEdit()
  const c = design.content
  const logoInput = useRef<HTMLInputElement>(null)
  const sections = getTemplate(design.templateId).sections
  const toggle = (k: string) =>
    update((d) => {
      d.hidden = d.hidden.includes(k) ? d.hidden.filter((x) => x !== k) : [...d.hidden, k]
    })

  const logoMode = c.brand.logo === "none" ? "none" : c.brand.logo ? "custom" : "auto"

  return (
    <div>
      <PanelHeader title="Content" sub="Every word on the design. Changes show live." />
      <div className="px-5">
        <Section title="Show on this design">
          <div className="flex flex-wrap gap-1.5">
            {sections.map((k) => {
              const on = !design.hidden.includes(k)
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => toggle(k)}
                  aria-pressed={on}
                  className={cx(
                    "sq inline-flex h-8 items-center gap-1.5 rounded-[10px] px-2.5 text-[12.5px] font-[650] transition-colors",
                    on ? "bg-fg text-bg" : "bg-card-2 text-fg-3 line-through decoration-1",
                  )}
                >
                  {on ? <Eye size={13} /> : <EyeOff size={13} />}
                  {SECTION_LABELS[k]}
                </button>
              )
            })}
          </div>
        </Section>

        <Section title="Brand">
          <TextField label="Name" value={c.brand.name} onChange={(v) => edit("brand.name", (x) => void (x.brand.name = v))} />
          <TextField label="Role or tagline" value={c.brand.role} onChange={(v) => edit("brand.role", (x) => void (x.brand.role = v))} />
          <Segmented
            label="Logo"
            value={logoMode}
            options={[
              { value: "auto", label: "Monogram" },
              { value: "custom", label: "Upload" },
              { value: "none", label: "None" },
            ]}
            onChange={(v) => {
              if (v === "custom") logoInput.current?.click()
              else edit("brand.logo", (x) => void (x.brand.logo = v === "none" ? "none" : ""))
            }}
          />
          {logoMode === "custom" && (
            <Button size="sm" onClick={() => logoInput.current?.click()}>
              <Upload size={14} /> Replace logo
            </Button>
          )}
          <input
            ref={logoInput}
            type="file"
            accept="image/svg+xml,image/png,image/jpeg,image/webp"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (!f) return
              const url = await fileToLogo(f)
              edit("brand.logo", (x) => void (x.brand.logo = url))
              e.target.value = ""
            }}
          />
        </Section>

        <Section title="Headline">
          <TextField label="First part" multiline value={c.headline.lead} onChange={(v) => edit("h.lead", (x) => void (x.headline.lead = v))} />
          <TextField label="Highlighted part" value={c.headline.accent} onChange={(v) => edit("h.accent", (x) => void (x.headline.accent = v))} />
          <TextField label="Intro paragraph" multiline value={c.lede} onChange={(v) => edit("lede", (x) => void (x.lede = v))} />
          <TextField label="Status badge" value={c.badge} onChange={(v) => edit("badge", (x) => void (x.badge = v))} />
          <div className="grid grid-cols-2 gap-2.5">
            <TextField label="Greeting" value={c.greeting.title} onChange={(v) => edit("g.t", (x) => void (x.greeting.title = v))} />
            <TextField label="Greeting line" value={c.greeting.subtitle} onChange={(v) => edit("g.s", (x) => void (x.greeting.subtitle = v))} />
          </div>
        </Section>

        <Section
          title="Numbers"
          defaultOpen={false}
          aside={
            c.stats.length < 3 && (
              <Button size="sm" variant="ghost" onClick={() => edit("stats+", (x) => void x.stats.push({ value: "0", label: "New number" }))}>
                <Plus size={14} /> Add
              </Button>
            )
          }
        >
          <p className="text-[12px] leading-[1.45] text-fg-3">Use real figures you can stand behind.</p>
          {c.stats.map((st, i) => (
            <Row key={i} onRemove={() => edit("stats-", (x) => void x.stats.splice(i, 1))}>
              <div className="grid grid-cols-[90px_1fr] gap-2 pr-7">
                <TextField label="Value" value={st.value} onChange={(v) => edit(`s${i}v`, (x) => void (x.stats[i].value = v))} />
                <TextField label="Label" value={st.label} onChange={(v) => edit(`s${i}l`, (x) => void (x.stats[i].label = v))} />
              </div>
            </Row>
          ))}
        </Section>

        <Section
          title="Services"
          defaultOpen={false}
          aside={
            c.areas.length < 4 && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => edit("areas+", (x) => void x.areas.push({ title: "New area", icon: "sparkles", items: [{ name: "Service", body: "What it is and who it’s for." }] }))}
              >
                <Plus size={14} /> Area
              </Button>
            )
          }
        >
          <TextField label="Section title" value={c.areasTitle} onChange={(v) => edit("areasTitle", (x) => void (x.areasTitle = v))} />
          {c.areas.map((a, i) => (
            <Row key={i} onRemove={c.areas.length > 1 ? () => edit("areas-", (x) => void x.areas.splice(i, 1)) : undefined}>
              <div className="pr-7">
                <TextField label={`Area ${i + 1}`} value={a.title} onChange={(v) => edit(`a${i}t`, (x) => void (x.areas[i].title = v))} />
              </div>
              <IconPicker value={a.icon} onChange={(v) => edit(`a${i}i`, (x) => void (x.areas[i].icon = v))} />
              {a.items.map((it, j) => (
                <div key={j} className="grid gap-2 border-t border-hair pt-2.5">
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <TextField label={`Service ${j + 1}`} value={it.name} onChange={(v) => edit(`a${i}${j}n`, (x) => void (x.areas[i].items[j].name = v))} />
                    </div>
                    {a.items.length > 1 && (
                      <Button size="icon" variant="ghost" title="Remove service" onClick={() => edit("item-", (x) => void x.areas[i].items.splice(j, 1))}>
                        <Trash2 size={14} />
                      </Button>
                    )}
                  </div>
                  <TextField multiline value={it.body} onChange={(v) => edit(`a${i}${j}b`, (x) => void (x.areas[i].items[j].body = v))} />
                </div>
              ))}
              {a.items.length < 3 && (
                <Button size="sm" variant="ghost" onClick={() => edit("item+", (x) => void x.areas[i].items.push({ name: "Service", body: "" }))}>
                  <Plus size={14} /> Service
                </Button>
              )}
            </Row>
          ))}
          <TextField label="Line under services" value={c.moreLine} onChange={(v) => edit("more", (x) => void (x.moreLine = v))} />
        </Section>

        <Section title="Statement" defaultOpen={false}>
          <TextField label="Statement" multiline value={c.statement.lead} onChange={(v) => edit("st.l", (x) => void (x.statement.lead = v))} />
          <TextField label="Highlighted ending" value={c.statement.accent} onChange={(v) => edit("st.a", (x) => void (x.statement.accent = v))} />
        </Section>

        <Section
          title="How I work"
          defaultOpen={false}
          aside={
            c.steps.length < 5 && (
              <Button size="sm" variant="ghost" onClick={() => edit("steps+", (x) => void x.steps.push({ title: "Step", body: "" }))}>
                <Plus size={14} /> Step
              </Button>
            )
          }
        >
          <TextField label="Section title" value={c.stepsTitle} onChange={(v) => edit("stepsTitle", (x) => void (x.stepsTitle = v))} />
          {c.steps.map((st, i) => (
            <Row key={i} onRemove={c.steps.length > 1 ? () => edit("steps-", (x) => void x.steps.splice(i, 1)) : undefined}>
              <div className="pr-7">
                <TextField label={`Step ${i + 1}`} value={st.title} onChange={(v) => edit(`p${i}t`, (x) => void (x.steps[i].title = v))} />
              </div>
              <TextField multiline value={st.body} onChange={(v) => edit(`p${i}b`, (x) => void (x.steps[i].body = v))} />
            </Row>
          ))}
        </Section>

        <Section title="Call to action" defaultOpen={false}>
          <TextField label="Title" value={c.cta.title} onChange={(v) => edit("cta.t", (x) => void (x.cta.title = v))} />
          <TextField label="Text" multiline value={c.cta.body} onChange={(v) => edit("cta.b", (x) => void (x.cta.body = v))} />
          <TextField label="Button" value={c.cta.button} onChange={(v) => edit("cta.btn", (x) => void (x.cta.button = v))} />
          <TextField
            label="Tech stack, comma separated"
            value={c.stack.join(", ")}
            onChange={(v) => edit("stack", (x) => void (x.stack = v.split(",").map((s) => s.trim()).filter(Boolean)))}
          />
          <TextField label="Promise line" value={c.promise} onChange={(v) => edit("promise", (x) => void (x.promise = v))} />
        </Section>

        <Section title="Contact" defaultOpen={false}>
          <TextField label="Website" value={c.contact.website} onChange={(v) => edit("web", (x) => void (x.contact.website = v))} />
          <TextField label="Email" value={c.contact.email} onChange={(v) => edit("mail", (x) => void (x.contact.email = v))} />
          <TextField label="Phone (optional)" value={c.contact.phone} onChange={(v) => edit("tel", (x) => void (x.contact.phone = v))} />
        </Section>
      </div>
    </div>
  )
}
