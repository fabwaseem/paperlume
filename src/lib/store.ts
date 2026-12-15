"use client"

import { create } from "zustand"
import { getTemplate, TEMPLATES } from "@/templates/registry"
import { cloneTree } from "@/templates/tree"
import { KINDS } from "@/templates/types"
import { BASE_STYLE, createDesign, isSampleContent, normalize, SAMPLE_CONTENT, uid, type Design } from "./design"
import { applyPageResize } from "./elements"
import { switchSize, unlinkSizes } from "./linked-sizes"
import { pageSizeOf, type CustomSize } from "./formats"
import { enforceGovernance } from "./governance"
import { pathLabel } from "./editor"
import { toast } from "./toast"
import { readLibrary, useLibrary, writeLibrary } from "./library"

const HISTORY_LIMIT = 100
/** Edits to one field inside this window are one undo step, so typing a word is one step. */
const COALESCE_MS = 800
/** When governance last explained a reverted edit, so it does not repeat per keystroke. */
let lastGovernanceToast = 0

type History = { past: Design[]; future: Design[]; lastKey: string | null; lastAt: number }

const emptyHistory = (): History => ({ past: [], future: [], lastKey: null, lastAt: 0 })

type Studio = {
  /** The design open in the editor. In memory only: nothing here reaches storage until Save is pressed. */
  design: Design
  history: History
  /** Counts edits to the open design. The design is saved when rev equals savedRev. */
  rev: number
  /** The rev the open design had when it was last saved or opened, or null when it was never saved. */
  savedRev: number | null
  saveError: string | null

  /** Changes the open design. Pass a key to merge rapid edits of one field into one undo step. */
  update: (recipe: (d: Design) => void, key?: string) => void
  /** Changes the page size (a preset format or a custom size), moving the free elements under their constraints. One undo step. */
  setPageSize: (format: string, custom?: CustomSize | null, key?: string) => void
  /** Switches template, keeping your words; restyle also takes the template's colours and fonts. A design that still has the untouched sample words takes the new template's own sample words instead. */
  applyTemplate: (templateId: string, restyle?: boolean) => void
  undo: () => void
  redo: () => void
  /** Renames the open design. An edit like any other: unsaved until Save is pressed. */
  renameDesign: (name: string) => void
  /** Opens a fresh design from a template. Unsaved until Save is pressed. */
  newDesign: (templateId?: string, name?: string) => void
  /** Copies the open design and opens the copy. Unsaved until Save is pressed. */
  duplicateDesign: () => void
  /** Opens a saved design in the editor, replacing the open one. */
  openDesign: (d: Design) => void
  /** Opens a design from a file. Unsaved until Save is pressed. */
  importDesign: (d: Design) => void
  /** Writes the open design into the saved library. The only write the editor makes. */
  save: () => Promise<boolean>
  /** Forgets the open design's saved copy, for when it was deleted from the library while open. */
  markUnsaved: () => void
  /** Applies a co-editor's newer version of the open design (Stage 8). Not an undo step of your own. */
  applyRemote: (d: Design) => void
}

const initial = createDesign("editorial", "My first flyer")

export const useStudio = create<Studio>()((set, get) => ({
  design: initial,
  history: emptyHistory(),
  rev: 0,
  savedRev: null,
  saveError: null,

  update: (recipe, key) => {
    const { design, history, rev } = get()
    const next = structuredClone(design)
    recipe(next)
    // Brand governance (Stage 10): locked regions hold however an edit
    // arrives. A reverted change is named, throttled so typing in a
    // locked field does not toast per keystroke.
    const reverted = enforceGovernance(design, next)
    if (reverted.length) {
      const now = Date.now()
      if (now - lastGovernanceToast > 4000) {
        lastGovernanceToast = now
        const names = reverted.map((r) => (r === "style" ? "the style" : r === "elements" ? "free elements" : pathLabel(r)))
        toast(`Locked by brand governance: ${names.join(", ")}. Everything else stays editable.`, {
          tone: "error",
          duration: 6000,
        })
      }
    }
    next.updatedAt = Date.now()
    const now = Date.now()
    const merge = key != null && key === history.lastKey && now - history.lastAt < COALESCE_MS
    set({
      design: next,
      rev: rev + 1,
      history: {
        past: merge ? history.past : [...history.past, design].slice(-HISTORY_LIMIT),
        future: [],
        lastKey: key ?? null,
        lastAt: now,
      },
    })
  },

  setPageSize: (format, custom, key) =>
    get().update((d) => {
      // Linked sizes: opening a size swaps in that size's elements. A custom
      // size cannot be kept in step, so it ends the link.
      if (d.linked) {
        if (format !== "custom") {
          switchSize(d, { format })
          return
        }
        unlinkSizes(d)
      }
      const oldPage = pageSizeOf(d)
      d.format = format
      d.custom = custom ?? null
      const newPage = pageSizeOf(d)
      d.elements = applyPageResize(d.elements, oldPage.w, oldPage.h, newPage.w, newPage.h)
    }, key),

  applyTemplate: (templateId, restyle = true) =>
    get().update((d) => {
      const t = getTemplate(templateId)
      // A new layout replaces the template's elements, which the linked sizes were built from.
      unlinkSizes(d)
      const kindChanged = getTemplate(d.templateId).kind !== t.kind
      const oldPage = pageSizeOf(d)
      const oldTemplateId = d.templateId
      d.templateId = t.id
      if (restyle) d.style = { ...BASE_STYLE, ...t.style }
      // A design that still has sample words takes the new template's own
      // sample words, or the shared sample when the template has none, so
      // each template reads as itself the moment you pick it. A design with
      // your own words keeps them: picking a template never overwrites
      // what you wrote.
      if (isSampleContent(d.content, TEMPLATES.map((x) => x.sampleContent))) {
        // Clone: the sample's sub-objects must not be shared with the
        // template definition, or editing the design would edit the template.
        d.content = structuredClone(t.sampleContent ? { ...SAMPLE_CONTENT, ...t.sampleContent } : SAMPLE_CONTENT)
      }
      // A new kind of layout starts at its own default size; the same kind keeps the size picked.
      // A design still at the old template's default size moves to the new one's.
      const prev = getTemplate(oldTemplateId)
      const wasDefault = !d.custom && d.format === (prev.format ?? KINDS[prev.kind].defaultFormat)
      if (kindChanged || wasDefault) {
        d.format = t.format ?? KINDS[t.kind].defaultFormat
        d.custom = null
      }
      // A new size moves the free elements under their constraints.
      const newPage = pageSizeOf(d)
      const kept = d.elements.filter((el) => !el.fromTemplate)
      if (t.tree) {
        // The new template's tree replaces the old one, resized from the
        // template's default page to the page the design is on now.
        const defPage = pageSizeOf({ format: t.format ?? KINDS[t.kind].defaultFormat })
        d.elements = [...kept, ...applyPageResize(cloneTree(t.tree), defPage.w, defPage.h, newPage.w, newPage.h)]
      } else {
        d.elements = applyPageResize(kept, oldPage.w, oldPage.h, newPage.w, newPage.h)
      }
    }),

  undo: () => {
    const { design, history, rev } = get()
    const prev = history.past.at(-1)
    if (!prev) return
    set({
      design: prev,
      rev: rev + 1,
      history: { past: history.past.slice(0, -1), future: [design, ...history.future], lastKey: null, lastAt: 0 },
    })
  },

  redo: () => {
    const { design, history, rev } = get()
    const next = history.future[0]
    if (!next) return
    set({
      design: next,
      rev: rev + 1,
      history: { past: [...history.past, design], future: history.future.slice(1), lastKey: null, lastAt: 0 },
    })
  },

  renameDesign: (name) =>
    set((s) => ({ design: { ...s.design, name, updatedAt: Date.now() }, rev: s.rev + 1 })),

  newDesign: (templateId = "editorial", name) => {
    const d = createDesign(templateId, name)
    set({ design: d, history: emptyHistory(), rev: get().rev + 1, savedRev: null })
    void import("./analytics").then((a) => {
      a.trackUsage("design.created")
      a.trackUsage("template.used", templateId)
    })
  },

  duplicateDesign: () => {
    const src = get().design
    const copy: Design = { ...structuredClone(src), id: uid(), name: `${src.name} copy`, updatedAt: Date.now() }
    set({ design: copy, history: emptyHistory(), rev: get().rev + 1, savedRev: null })
  },

  openDesign: (d) => {
    const design = normalize(d)
    const rev = get().rev + 1
    set({ design, history: emptyHistory(), rev, savedRev: rev })
  },

  importDesign: (d) => {
    const copy: Design = { ...normalize(d), id: uid(), updatedAt: Date.now() }
    set({ design: copy, history: emptyHistory(), rev: get().rev + 1, savedRev: null })
  },

  save: async () => {
    const design = get().design
    let lib
    try {
      lib = await readLibrary()
    } catch {
      // A damaged library must not be overwritten by one design.
      set({
        saveError:
          "Your saved designs couldn't be read, so this design wasn't saved. Clear them from the Designs panel and try again.",
      })
      return false
    }
    const designs = [design, ...lib.designs.filter((d) => d.id !== design.id)]
    const ok = await writeLibrary({ designs, currentId: design.id })
    if (!ok) {
      set({ saveError: "Couldn't save this design. The browser's storage is full or unavailable." })
      return false
    }
    set({ savedRev: get().rev, saveError: null })
    void useLibrary.getState().load()
    // Webhooks load on demand: saving must stay light for people who never use them.
    void import("./webhooks").then((w) =>
      w.emitWebhook("design.saved", { designId: design.id, designName: design.name, templateId: design.templateId }),
    )
    return true
  },

  markUnsaved: () => set({ savedRev: null }),

  applyRemote: (d) => {
    if (d.id !== get().design.id) return
    set({ design: normalize(d), rev: get().rev + 1 })
  },
}))

export const useCurrent = () => useStudio((s) => s.design)

/** The header's save state, from the edit count: never saved, changed since the save, or saved. */
export function useSaveState(): "not-saved" | "dirty" | "saved" {
  const savedRev = useStudio((s) => s.savedRev)
  const rev = useStudio((s) => s.rev)
  // Never saved and untouched is "not saved yet"; never saved and edited
  // is unsaved changes, the same as edited since the last save.
  if (savedRev == null) return rev === 0 ? "not-saved" : "dirty"
  return rev === savedRev ? "saved" : "dirty"
}
