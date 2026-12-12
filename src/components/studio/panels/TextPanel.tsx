"use client"

import { CalendarDays, Clock, Eye, EyeOff, Globe, Mail, MapPin, Phone, Plus, QrCode, Trash2, Upload } from "lucide-react"
import { useRef, useState } from "react"
import type { Content, IconName } from "@/lib/design"
import { ICON_NAMES, ICONS } from "@/lib/icons"
import { fileToLogo } from "@/lib/images"
import { pathLabel } from "@/lib/editor"
import { useCurrent, useStudio } from "@/lib/store"
import { getTemplate } from "@/templates/registry"
import { SECTION_LABELS } from "@/templates/types"
import { SocialIcon, type SocialKey } from "@/templates/kit"
import { Button, Chip, cx, justClosed, PanelHeader, Popover, Section, Segmented, TextField } from "../ui"

const SOCIALS: { key: SocialKey; label: string; placeholder: string }[] = [
  { key: "instagram", label: "Instagram", placeholder: "@yourname" },
  { key: "linkedin", label: "LinkedIn", placeholder: "in/yourname" },
  { key: "x", label: "X", placeholder: "@yourname" },
  { key: "github", label: "GitHub", placeholder: "yourname" },
  { key: "youtube", label: "YouTube", placeholder: "@channel" },
]

/** Edits content with one undo step per field burst. */
function useEdit() {
  const update = useStudio((s) => s.update)
  return (key: string, recipe: (c: Content) => void) => update((d) => recipe(d.content), key)
}

function IconPicker({ value, onChange }: { value: IconName; onChange: (v: IconName) => void }) {
  const btn = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const Current = ICONS[value]
  return (
    <>
      <button
        ref={btn}
        type="button"
        title="Change icon"
        aria-label="Change icon"
        onClick={() => !justClosed(btn.current) && setOpen(!open)}
        className="press grid size-11 flex-none place-items-center rounded-[14px] bg-card-2 text-fg transition-colors hover:bg-hair-2"
      >
        <Current size={19} strokeWidth={2} />
      </button>
      <Popover open={open} onClose={() => setOpen(false)} anchor={btn} width={292} title="Icon">
        <div className="grid grid-cols-6 gap-1 p-2">
          {ICON_NAMES.map((n) => {
            const C = ICONS[n]
            return (
              <button
                key={n}
                type="button"
                title={n}
                onClick={() => {
                  onChange(n)
                  setOpen(false)
                }}
                className={cx("press grid aspect-square place-items-center rounded-[12px] transition-colors", n === value ? "bg-fg text-bg" : "text-fg-2 hover:bg-card-2 hover:text-fg")}
              >
                <C size={18} strokeWidth={2} />
              </button>
            )
          })}
        </div>
      </Popover>
    </>
  )
}

function Row({ children, onRemove }: { children: React.ReactNode; onRemove?: () => void }) {
  return (
    <div className="rise relative grid gap-2.5 rounded-[18px] bg-card-2/50 p-3 shadow-[inset_0_0_0_1px_var(--hair)]">
      {children}
      {onRemove && (
        <button type="button" onClick={onRemove} title="Remove" className="press absolute right-2 top-2 grid size-7 place-items-center rounded-[10px] text-fg-3 hover:bg-red-500/10 hover:text-red-500">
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
  const hiddenOnCanvas = Object.entries(design.overrides ?? {})
    .filter(([, o]) => o.hidden)
    .map(([k]) => k)
  const unhide = (k: string) =>
    update((d) => {
      const o = d.overrides?.[k]
      if (!o) return
      delete o.hidden
      if (!Object.keys(o).length) delete d.overrides![k]
    })

  return (
    <div>
      <PanelHeader title="Content" sub="Every word on the design. Or click any text on the design to type there." />
      <div className="px-5">
        {hiddenOnCanvas.length > 0 && (
          <div className="rise mb-3 rounded-[16px] bg-card-2 p-3">
            <p className="mb-2 text-[12px] font-[650] text-fg-2">Hidden on the design</p>
            <div className="flex flex-wrap gap-1.5">
              {hiddenOnCanvas.map((k) => (
                <Chip key={k} on={false} onClick={() => unhide(k)} title="Show again" tone="soft">
                  <EyeOff size={13} /> {pathLabel(k)}
                </Chip>
              ))}
            </div>
          </div>
        )}
        <Section title="Show on this design">
          <div className="flex flex-wrap gap-1.5">
            {sections.map((k) => {
              const on = !design.hidden.includes(k)
              return (
                <Chip key={k} on={on} onClick={() => toggle(k)} tone="soft">
                  {on ? <Eye size={13} /> : <EyeOff size={13} />}
                  <span className={cx(!on && "line-through decoration-1")}>{SECTION_LABELS[k]}</span>
                </Chip>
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
          <TextField label="First part" multiline maxLength={90} value={c.headline.lead} onChange={(v) => edit("h.lead", (x) => void (x.headline.lead = v))} />
          <TextField label="Highlighted part" maxLength={60} value={c.headline.accent} onChange={(v) => edit("h.accent", (x) => void (x.headline.accent = v))} />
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
              <div className="flex items-end gap-2 pr-7">
                <IconPicker value={a.icon} onChange={(v) => edit(`a${i}i`, (x) => void (x.areas[i].icon = v))} />
                <div className="min-w-0 flex-1">
                  <TextField label={`Area ${i + 1}`} value={a.title} onChange={(v) => edit(`a${i}t`, (x) => void (x.areas[i].title = v))} />
                </div>
              </div>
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
          <TextField label="Website" type="url" inputMode="url" icon={<Globe size={15} />} value={c.contact.website} onChange={(v) => edit("web", (x) => void (x.contact.website = v))} />
          <TextField label="Email" type="email" inputMode="email" icon={<Mail size={15} />} value={c.contact.email} onChange={(v) => edit("mail", (x) => void (x.contact.email = v))} />
          <TextField label="Phone (optional)" type="tel" inputMode="tel" icon={<Phone size={15} />} value={c.contact.phone} onChange={(v) => edit("tel", (x) => void (x.contact.phone = v))} />
        </Section>

        <Section title="Social handles" defaultOpen={false}>
          <p className="text-[12px] leading-[1.45] text-fg-3">Filled-in handles show on templates that support them. Leave blank to hide.</p>
          {SOCIALS.map((sc) => (
            <TextField
              key={sc.key}
              label={sc.label}
              placeholder={sc.placeholder}
              icon={<SocialIcon name={sc.key} size={15} />}
              value={c.socials[sc.key]}
              onChange={(v) => edit(`so.${sc.key}`, (x) => void (x.socials[sc.key] = v))}
            />
          ))}
        </Section>

        <Section title="QR code" defaultOpen={false} icon={<QrCode size={15} />}>
          <TextField
            label="Link"
            type="url"
            inputMode="url"
            placeholder={c.contact.website || "https://"}
            value={c.qr.url}
            onChange={(v) => edit("qr.url", (x) => void (x.qr.url = v))}
          />
          <p className="-mt-2 text-[12px] text-fg-3">Leave blank to use your website.</p>
          <TextField label="Caption" value={c.qr.label} onChange={(v) => edit("qr.label", (x) => void (x.qr.label = v))} />
          {sections.includes("qr") ? (
            <Button size="sm" variant={design.hidden.includes("qr") ? "primary" : "soft"} onClick={() => toggle("qr")}>
              <QrCode size={14} /> {design.hidden.includes("qr") ? "Show QR on this design" : "Hide QR"}
            </Button>
          ) : (
            <p className="text-[12px] text-fg-3">This template has no QR spot. Try Event, Minimal or Midnight.</p>
          )}
        </Section>

        <Section title="Event details" defaultOpen={false} icon={<CalendarDays size={15} />}>
          <TextField label="Event title" value={c.event.title} onChange={(v) => edit("ev.t", (x) => void (x.event.title = v))} />
          <div className="grid grid-cols-2 gap-2.5">
            <TextField label="Date" icon={<CalendarDays size={15} />} value={c.event.date} onChange={(v) => edit("ev.d", (x) => void (x.event.date = v))} />
            <TextField label="Time" icon={<Clock size={15} />} value={c.event.time} onChange={(v) => edit("ev.h", (x) => void (x.event.time = v))} />
          </div>
          <TextField label="Place" icon={<MapPin size={15} />} value={c.event.place} onChange={(v) => edit("ev.p", (x) => void (x.event.place = v))} />
        </Section>
        <div className="h-6" />
      </div>
    </div>
  )
}
