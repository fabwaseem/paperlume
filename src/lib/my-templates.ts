"use client"

import { create } from "zustand"
import { getTemplate, registerTemplate, unregisterTemplate } from "@/templates/registry"
import { KINDS, type Kind, type TemplateDef } from "@/templates/types"
import { dbGet, dbPut } from "./db"
import { uid, type Content, type Design, type Style } from "./design"
import type { CanvasElement } from "./elements"
import { FORMATS } from "./formats"

/**
 * "My templates": designs the person saved as templates, kept in this
 * browser. A saved template is the design's look, its words and its free
 * elements, over the layout it was built on. It registers into the
 * catalogue like a built-in template, so it previews, searches and applies
 * the same way.
 */

const KEY = "my-templates"

export type SavedTemplate = {
  id: string
  name: string
  description: string
  kind: Kind
  /** A preset format id, or unset for the kind's own. */
  format?: string
  /** The layout the template was built on. Its component still renders the page. */
  baseTemplateId: string
  style: Style
  sampleContent: Content
  tree: CanvasElement[]
  createdAt: number
}

/** The catalogue entry for a saved template. */
export function toTemplateDef(s: SavedTemplate): TemplateDef {
  const base = getTemplate(s.baseTemplateId)
  return {
    id: s.id,
    name: s.name,
    kind: s.kind,
    format: s.format,
    description: s.description,
    style: s.style,
    sections: base.sections,
    Component: base.Component,
    tree: s.tree,
    category: "my",
    tags: ["mine", "saved", ...base.tags.slice(0, 2)],
    addedAt: new Date(s.createdAt).toISOString(),
    sampleContent: s.sampleContent,
    aspect: base.aspect,
  }
}

/**
 * Turns a design into a saved template. Photos stay out of it (a template
 * is a starting point, not somebody's picture); everything else is kept.
 * Elements are marked as template elements, so a template switch swaps them
 * out and a fresh design from the template starts with them.
 */
export function buildSavedTemplate(design: Design, name: string): SavedTemplate {
  const base = getTemplate(design.templateId)
  const content = structuredClone(design.content)
  content.photo = { ...content.photo, src: "", adjustedSrc: undefined, adjust: undefined, cutoutFx: undefined, attribution: undefined }
  const mark = (el: CanvasElement): CanvasElement => ({
    ...structuredClone(el),
    fromTemplate: true,
    children: el.children?.map(mark),
  })
  const preset = !design.custom && KINDS[base.kind].formats.includes(design.format) && FORMATS.some((f) => f.id === design.format)
  return {
    id: `my-${uid()}`,
    name: name.trim() || `${design.name} template`,
    description: `Saved from “${design.name}”`,
    kind: base.kind,
    format: preset ? design.format : base.format,
    baseTemplateId: base.id,
    style: structuredClone(design.style),
    sampleContent: content,
    tree: design.elements.map(mark),
    createdAt: Date.now(),
  }
}

type MyTemplates = {
  items: SavedTemplate[]
  loaded: boolean
  load: () => Promise<void>
  save: (design: Design, name: string) => Promise<SavedTemplate>
  rename: (id: string, name: string) => void
  remove: (id: string) => void
}

const persist = (items: SavedTemplate[]) => void dbPut(KEY, JSON.stringify(items)).catch(() => undefined)

const isSaved = (x: unknown): x is SavedTemplate =>
  !!x && typeof x === "object" && typeof (x as SavedTemplate).id === "string" && typeof (x as SavedTemplate).baseTemplateId === "string" && Array.isArray((x as SavedTemplate).tree)

export const useMyTemplates = create<MyTemplates>((set, get) => ({
  items: [],
  loaded: false,

  load: async () => {
    if (get().loaded) return
    let items: SavedTemplate[] = []
    try {
      const raw = await dbGet(KEY)
      const parsed = raw ? (JSON.parse(raw) as unknown) : []
      if (Array.isArray(parsed)) items = parsed.filter(isSaved)
    } catch {
      // A damaged list is skipped, not fatal.
    }
    for (const s of items) registerTemplate(toTemplateDef(s))
    set({ items, loaded: true })
  },

  save: async (design, name) => {
    const saved = buildSavedTemplate(design, name)
    registerTemplate(toTemplateDef(saved))
    const items = [saved, ...get().items]
    set({ items })
    persist(items)
    return saved
  },

  rename: (id, name) => {
    const clean = name.trim()
    if (!clean) return
    const items = get().items.map((s) => (s.id === id ? { ...s, name: clean } : s))
    const next = items.find((s) => s.id === id)
    if (next) registerTemplate(toTemplateDef(next))
    set({ items })
    persist(items)
  },

  remove: (id) => {
    unregisterTemplate(id)
    const items = get().items.filter((s) => s.id !== id)
    set({ items })
    persist(items)
  },
}))
