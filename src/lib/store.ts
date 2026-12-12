"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { getTemplate } from "@/templates/registry"
import { KINDS } from "@/templates/types"
import { BASE_STYLE, SAMPLE_CONTENT, uid, type Design } from "./design"
import { setLoadError } from "./load-state"
import { setSaveStatus } from "./save-state"
import { createPaperlumeStorage } from "./storage"

const HISTORY_LIMIT = 100
/** Edits to one field inside this window are one undo step, so typing a word is one step. */
const COALESCE_MS = 800

/** Fills fields an older save or a hand-edited file is missing. */
export function normalize(d: Design): Design {
  const base = createDesign(d.templateId)
  return {
    ...base,
    ...d,
    style: { ...base.style, ...d.style },
    content: {
      ...base.content,
      ...d.content,
      photo: { ...base.content.photo, ...d.content?.photo },
      socials: { ...base.content.socials, ...d.content?.socials },
      qr: { ...base.content.qr, ...d.content?.qr },
      event: { ...base.content.event, ...d.content?.event },
    },
    hidden: Array.isArray(d.hidden) ? d.hidden : [],
    overrides: d.overrides && typeof d.overrides === "object" ? d.overrides : {},
    elements: Array.isArray(d.elements) ? d.elements : [],
  }
}

/** A new design from a template, with the sample copy and that template's look. */
export function createDesign(templateId = "editorial", name?: string): Design {
  const t = getTemplate(templateId)
  return {
    id: uid(),
    name: name ?? t.name,
    templateId: t.id,
    format: KINDS[t.kind].defaultFormat,
    style: { ...BASE_STYLE, ...t.style },
    content: structuredClone(SAMPLE_CONTENT),
    // QR starts off; one tap in Content turns it on.
    hidden: ["qr"],
    elements: [],
    updatedAt: Date.now(),
  }
}

type History = { past: Design[]; future: Design[]; lastKey: string | null; lastAt: number }

const emptyHistory = (): History => ({ past: [], future: [], lastKey: null, lastAt: 0 })

type Studio = {
  designs: Design[]
  currentId: string
  history: History
  saveError: string | null

  /** Changes the open design. Pass a key to merge rapid edits of one field into one undo step. */
  update: (recipe: (d: Design) => void, key?: string) => void
  /** Switches template, keeping the content; restyle also takes the template's colours and fonts. */
  applyTemplate: (templateId: string, restyle?: boolean) => void
  undo: () => void
  redo: () => void
  add: (templateId?: string) => void
  duplicate: (id: string) => void
  remove: (id: string) => void
  open: (id: string) => void
  importDesign: (d: Design) => void
  /** Puts back a design removed a moment ago, at its old place. */
  restore: (d: Design, index: number) => void
  rename: (id: string, name: string) => void
  /** Replaces the whole library, for backup restore. Clears undo history. */
  replaceAll: (designs: Design[], currentId: string | null) => void
}

const initial = createDesign("editorial", "My first flyer")

export const useStudio = create<Studio>()(
  persist(
    (set, get) => ({
      designs: [initial],
      currentId: initial.id,
      history: emptyHistory(),
      saveError: null,

      update: (recipe, key) => {
        const { designs, currentId, history } = get()
        const current = designs.find((d) => d.id === currentId)
        if (!current) return
        const next = structuredClone(current)
        recipe(next)
        next.updatedAt = Date.now()
        const now = Date.now()
        const merge = key != null && key === history.lastKey && now - history.lastAt < COALESCE_MS
        set({
          designs: designs.map((d) => (d.id === currentId ? next : d)),
          history: {
            past: merge ? history.past : [...history.past, current].slice(-HISTORY_LIMIT),
            future: [],
            lastKey: key ?? null,
            lastAt: now,
          },
        })
      },

      applyTemplate: (templateId, restyle = true) =>
        get().update((d) => {
          const t = getTemplate(templateId)
          const kindChanged = getTemplate(d.templateId).kind !== t.kind
          d.templateId = t.id
          if (restyle) d.style = { ...BASE_STYLE, ...t.style }
          // A new kind of layout starts at its own default size; the same kind keeps the size picked.
          if (kindChanged) {
            d.format = KINDS[t.kind].defaultFormat
            d.custom = null
          }
        }),

      undo: () => {
        const { designs, currentId, history } = get()
        const prev = history.past.at(-1)
        const current = designs.find((d) => d.id === currentId)
        if (!prev || !current) return
        set({
          designs: designs.map((d) => (d.id === currentId ? prev : d)),
          history: { past: history.past.slice(0, -1), future: [current, ...history.future], lastKey: null, lastAt: 0 },
        })
      },

      redo: () => {
        const { designs, currentId, history } = get()
        const next = history.future[0]
        const current = designs.find((d) => d.id === currentId)
        if (!next || !current) return
        set({
          designs: designs.map((d) => (d.id === currentId ? next : d)),
          history: { past: [...history.past, current], future: history.future.slice(1), lastKey: null, lastAt: 0 },
        })
      },

      add: (templateId = "editorial") => {
        const d = createDesign(templateId, `Untitled ${get().designs.length + 1}`)
        set((s) => ({ designs: [d, ...s.designs], currentId: d.id, history: emptyHistory() }))
      },

      duplicate: (id) => {
        const src = get().designs.find((d) => d.id === id)
        if (!src) return
        const copy: Design = { ...structuredClone(src), id: uid(), name: `${src.name} copy`, updatedAt: Date.now() }
        set((s) => ({ designs: [copy, ...s.designs], currentId: copy.id, history: emptyHistory() }))
      },

      remove: (id) => {
        const rest = get().designs.filter((d) => d.id !== id)
        if (rest.length === 0) {
          const fresh = createDesign()
          set({ designs: [fresh], currentId: fresh.id, history: emptyHistory() })
          return
        }
        set((s) => ({
          designs: rest,
          currentId: s.currentId === id ? rest[0].id : s.currentId,
          history: s.currentId === id ? emptyHistory() : s.history,
        }))
      },

      open: (id) => set((s) => (s.currentId === id ? s : { currentId: id, history: emptyHistory() })),

      restore: (d, index) =>
        set((s) => {
          if (s.designs.some((x) => x.id === d.id)) return s
          const designs = [...s.designs]
          designs.splice(Math.min(index, designs.length), 0, d)
          return { designs }
        }),

      rename: (id, name) => set((s) => ({ designs: s.designs.map((d) => (d.id === id ? { ...d, name } : d)) })),

      importDesign: (d) => {
        const copy: Design = { ...normalize(d), id: uid(), updatedAt: Date.now() }
        set((s) => ({ designs: [copy, ...s.designs], currentId: copy.id, history: emptyHistory() }))
      },

      replaceAll: (designs, currentId) => {
        const list = designs.map(normalize)
        if (list.length === 0) {
          const fresh = createDesign()
          set({ designs: [fresh], currentId: fresh.id, history: emptyHistory() })
          return
        }
        const open = list.find((d) => d.id === currentId) ?? list[0]
        set({ designs: list, currentId: open.id, history: emptyHistory() })
      },
    }),
    {
      name: "paperlume",
      version: 4,
      migrate: (persisted) => {
        const p = persisted as { designs?: Design[]; currentId?: string }
        return { ...p, designs: (p.designs ?? []).map(normalize) } as Studio
      },
      // A migration failure is swallowed by zustand's rehydrate (it
      // resolves, and the store keeps its fresh initial state), so route
      // it here: without this a damaged save loads as a blank library.
      // The error goes to its own store (see load-state.ts): setting
      // studio state here would save the fresh library over the
      // damaged one.
      onRehydrateStorage: () => (_state, error) => {
        if (error) setLoadError(error)
      },
      storage: createJSONStorage(() =>
        createPaperlumeStorage({
          onError: (message) => useStudio.setState({ saveError: message }),
          // The status lives in its own store (see save-state.ts): setting
          // studio state here would start another save.
          onStatus: (state) => setSaveStatus(state),
        }),
      ),
      partialize: (s) => ({ designs: s.designs, currentId: s.currentId }),
      skipHydration: true,
    },
  ),
)

export const useCurrent = () =>
  useStudio((s) => s.designs.find((d) => d.id === s.currentId) ?? s.designs[0])
