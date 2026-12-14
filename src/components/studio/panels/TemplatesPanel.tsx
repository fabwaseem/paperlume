"use client"

import { BookmarkPlus, Check, FilePlus, Search, Star, Trash2 } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { BASE_STYLE, isSampleContent, SAMPLE_CONTENT } from "@/lib/design"
import { lockedKit, useBrands } from "@/lib/brands"
import { useMyTemplates } from "@/lib/my-templates"
import { useCurrent, useStudio } from "@/lib/store"
import { useTemplateFavourites } from "@/lib/template-favourites"
import { toast } from "@/lib/toast"
import { useVersions } from "@/lib/versions"
import { categoriesInUse, isNewTemplate, KIND_ORDER, searchTemplates, TEMPLATES, templatesThisMonth } from "@/templates/registry"
import { KINDS, type Kind } from "@/templates/types"
import { OnboardingCard } from "../OnboardingCard"
import { Thumb } from "../Thumb"
import { Button, Chip, cx, fieldCls, PanelHeader, Toggle } from "../ui"

export function TemplatesPanel() {
  const design = useCurrent()
  const applyTemplate = useStudio((s) => s.applyTemplate)
  const [keepStyle, setKeepStyle] = useState(false)
  const [kind, setKind] = useState<Kind | "all">("all")
  const [cat, setCat] = useState<string>("all")
  const [query, setQuery] = useState("")
  const [naming, setNaming] = useState<string | null>(null)
  const favIds = useTemplateFavourites((s) => s.ids)
  const toggleFav = useTemplateFavourites((s) => s.toggle)
  // Re-render when the person's own templates change: they live in the catalogue.
  const mine = useMyTemplates((s) => s.items)
  const monthIds = new Set(templatesThisMonth().map((t) => t.id))

  useEffect(() => {
    void useTemplateFavourites.getState().load()
    void useMyTemplates.getState().load()
  }, [])

  const saveAsTemplate = async () => {
    const name = (naming ?? "").trim()
    if (!name) return
    await useMyTemplates.getState().save(design, name)
    setNaming(null)
    setCat("my")
    toast(`Saved “${name}” to My templates`, { tone: "success" })
  }

  // Switching templates restyles the whole design, so keep the current one
  // as a version first. A failed snapshot never blocks the switch.
  const pickTemplate = (id: string) => {
    if (id === design.templateId) return
    const t = TEMPLATES.find((x) => x.id === id)
    void useVersions.getState().save(design, `Before ${t?.name ?? "switching template"}`, true)
    applyTemplate(id, !keepStyle)
    // A locked brand kit stays on: a restyle would put the template's own
    // colours and fonts back, so the brand goes on again right away.
    if (!keepStyle) {
      const kit = lockedKit()
      if (kit) useBrands.getState().applyBrand(kit.id)
    }
  }

  // Previews show your own words in each template's look — or the
  // template's own sample words, when it ships them, so an industry
  // template reads as itself in the picker. When the words are still
  // sample words, the preview starts from the shared sample, not from
  // whatever template's sample is open now.
  const previews = useMemo(() => {
    const base = isSampleContent(design.content, TEMPLATES.map((x) => x.sampleContent)) ? SAMPLE_CONTENT : design.content
    return TEMPLATES.map((t) => ({
      t,
      design: {
        ...design,
        templateId: t.id,
        format: t.format ?? KINDS[t.kind].defaultFormat,
        custom: null,
        // A tree template previews as its own tree, over the person's own elements.
        elements: [...design.elements.filter((e) => !e.fromTemplate), ...(t.tree ?? [])],
        content: t.sampleContent ? { ...base, ...t.sampleContent } : base,
        style: keepStyle ? design.style : { ...BASE_STYLE, ...t.style },
      },
    }))
  },
    // Re-render previews when the words change, not on every style tweak elsewhere.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [design.content, design.hidden, keepStyle, keepStyle ? design.style : null, mine],
  )

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const searchedIds = useMemo(() => new Set(searchTemplates(query).map((t) => t.id)), [query, mine])
  const inCategory = (id: string, category: string) =>
    cat === "all" || (cat === "favourites" ? favIds.includes(id) : cat === "month" ? monthIds.has(id) : category === cat)
  const shown = previews.filter(({ t }) => (kind === "all" || t.kind === kind) && inCategory(t.id, t.category) && searchedIds.has(t.id))
  const groups = KIND_ORDER.map((k) => ({ k, items: shown.filter((p) => p.t.kind === k) })).filter((g) => g.items.length)

  return (
    <div>
      <PanelHeader title="Templates" sub={`${TEMPLATES.length} layouts. Your words stay put when you switch.`} />
      <OnboardingCard />
      <div className="grid gap-3 px-5 pb-1">
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={() => {
              useStudio.getState().newDesign("blank", `Untitled ${new Date().toLocaleDateString()}`)
              toast("Started a blank page", { tone: "success" })
            }}
          >
            <FilePlus size={15} /> Blank page
          </Button>
          <Button onClick={() => setNaming(`${design.name} template`)}>
            <BookmarkPlus size={15} /> Save as template
          </Button>
        </div>
        {naming !== null && (
          <form
            className="rise flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              void saveAsTemplate()
            }}
          >
            <input
              autoFocus
              aria-label="Template name"
              value={naming}
              onChange={(e) => setNaming(e.target.value)}
              placeholder="Template name"
              className={cx(fieldCls, "h-10 min-w-0 flex-1")}
            />
            <Button variant="primary" type="submit" disabled={!naming.trim()}>
              Save
            </Button>
            <Button variant="ghost" type="button" onClick={() => setNaming(null)}>
              Cancel
            </Button>
          </form>
        )}
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates, tags, packs"
            className={cx(fieldCls, "h-10 pl-9")}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Chip on={kind === "all"} onClick={() => setKind("all")}>
            All
          </Chip>
          {KIND_ORDER.map((k) => (
            <Chip key={k} on={kind === k} onClick={() => setKind(k)}>
              {KINDS[k].short}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Chip on={cat === "all"} onClick={() => setCat("all")}>
            Every pack
          </Chip>
          <Chip on={cat === "favourites"} onClick={() => setCat("favourites")}>
            Favourites
          </Chip>
          {monthIds.size > 0 && (
            <Chip on={cat === "month"} onClick={() => setCat("month")}>
              This month
            </Chip>
          )}
          {categoriesInUse().map((c) => (
            <Chip key={c.id} on={cat === c.id} onClick={() => setCat(c.id)}>
              {c.label}
            </Chip>
          ))}
        </div>
        <Toggle label="Keep my colours and fonts" checked={keepStyle} onChange={setKeepStyle} />
      </div>

      {groups.map(({ k, items }) => (
        <section key={k} className="px-5 pb-4 pt-3">
          <div className="mb-3 flex items-baseline justify-between">
            <h3 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">{KINDS[k].label}</h3>
            <span className="text-[11px] text-fg-3">{KINDS[k].blurb}</span>
          </div>
          <div className="stagger grid grid-cols-2 gap-3">
            {items.map(({ t, design: preview }, i) => {
              const active = t.id === design.templateId
              const fav = favIds.includes(t.id)
              return (
                <div key={t.id} className="relative">
                  <button
                    type="button"
                    style={{ "--i": i, contentVisibility: "auto", containIntrinsicSize: "auto 260px" } as React.CSSProperties}
                    onClick={() => pickTemplate(t.id)}
                    className="press group block w-full select-none text-left"
                    aria-pressed={active}
                  >
                    <span
                      className={cx(
                        "relative grid min-h-[110px] place-items-center overflow-hidden rounded-[18px] p-2 transition-[box-shadow,translate,background-color] duration-300 ease-out-soft",
                        active
                          ? "bg-card-2 shadow-[inset_0_0_0_2px_var(--fg)]"
                          : "bg-card-2 shadow-[0_0_0_1px_var(--hair)] group-hover:-translate-y-0.5 group-hover:shadow-[0_0_0_1px_var(--hair-2),0_14px_28px_-16px_rgb(0_0_0/0.45)]",
                      )}
                    >
                      <span className="overflow-hidden rounded-[8px] shadow-[0_2px_10px_-3px_rgb(0_0_0/0.3)]">
                        <Thumb design={preview} width={128} />
                      </span>
                    </span>
                    <span className="mt-2 flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate text-[13px] font-[700]">{t.name}</span>
                        {isNewTemplate(t) && (
                          <span className="flex-none rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-[800] uppercase tracking-wide text-on-accent">
                            New
                          </span>
                        )}
                      </span>
                      {active && (
                        <span className="rise flex flex-none items-center gap-1 rounded-full bg-fg py-0.5 pl-1.5 pr-2 text-[10.5px] font-[700] text-bg">
                          <Check size={10} strokeWidth={3.4} className="text-volt" /> In use
                        </span>
                      )}
                    </span>
                    <span className="line-clamp-2 block text-[11.5px] leading-[1.35] text-fg-3">{t.description}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={fav ? `Remove ${t.name} from favourites` : `Save ${t.name} to favourites`}
                    aria-pressed={fav}
                    onClick={() => toggleFav(t.id)}
                    className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-bg/85 shadow-[0_1px_6px_rgb(0_0_0/0.2)] backdrop-blur transition-transform hover:scale-110"
                  >
                    <Star size={14} fill={fav ? "currentColor" : "none"} className={fav ? "text-accent" : "text-fg-2"} />
                  </button>
                  {t.category === "my" && (
                    <button
                      type="button"
                      aria-label={`Delete template ${t.name}`}
                      onClick={() => {
                        useMyTemplates.getState().remove(t.id)
                        toast(`Deleted template “${t.name}”`)
                      }}
                      className="absolute left-2 top-2 grid size-8 place-items-center rounded-full bg-bg/85 shadow-[0_1px_6px_rgb(0_0_0/0.2)] backdrop-blur transition-transform hover:scale-110"
                    >
                      <Trash2 size={14} className="text-fg-2" />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      ))}
      {groups.length === 0 && <p className="px-5 py-10 text-center text-[13px] text-fg-3">No templates match “{query}”.</p>}
    </div>
  )
}
