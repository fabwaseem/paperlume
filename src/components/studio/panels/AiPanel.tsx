"use client"

import { useState } from "react"
import {
  AI_PROVIDERS,
  aiPrivacyNote,
  clearAIKey,
  DEFAULT_AI_ENDPOINT,
  DEFAULT_AI_MODEL,
  estimateCost,
  getAIProvider,
  getAISettings,
  saveAISettings,
  type AIProviderId,
  type RewriteKind,
  type SocialResult,
  type TextToDesignResult,
} from "@/lib/ai"
import { applyTextToTarget, REWRITABLE_FIELDS, targetText, type AITarget } from "@/lib/ai-targets"
import { findLayoutSuggestions, type LayoutSuggestion } from "@/lib/auto-layout"
import { useActiveKit } from "@/lib/brands"
import { pathLabel, useEditor } from "@/lib/editor"
import { pageSizeOf } from "@/lib/formats"
import { addCustomWord, applySpellingFix, checkDesignSpelling, collectDesignText, type DesignSpellingIssue } from "@/lib/spellcheck"
import { findOverflowingText, longerBy, mayOverflow, TRANSLATE_LANGUAGES, translateDesignFields, type OverflowField, type TranslationRow } from "@/lib/ai-translate"
import { applyBrief, describeToDesign } from "@/lib/ai-text-to-design"
import { designHasAIImages, expandPhoto, generateAIImage, newAIImageElement } from "@/lib/ai-image"
import { reviewDesign, type ReviewIssue, type ReviewResult } from "@/lib/design-review"
import { generateAltText, generateSocial } from "@/lib/ai-social"
import { displayPhotoSrc } from "@/lib/design"
import { findElement, updateElement } from "@/lib/elements"
import { useCurrent, useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import { Button, fieldCls, Label, PanelHeader, Section, Segmented, Select, TextField } from "../ui"

/**
 * Smart help (Stage 5): AI that saves real time, run so the person
 * stays in control of cost and privacy. The settings live here; each
 * tool lands in its own section as it is built.
 *
 * Two ways to run it: the built-in demo, which runs in this browser
 * with canned answers and no key, or the person's own key for an
 * OpenAI-compatible API, stored in this browser only. Every action
 * shows its cost before it runs, is one undo step, and never sends a
 * whole design anywhere.
 */
const REWRITE_KINDS: { value: RewriteKind; label: string }[] = [
  { value: "headline", label: "Punchier headline" },
  { value: "shorter", label: "Shorter" },
  { value: "longer", label: "Longer" },
  { value: "friendlier", label: "Friendlier" },
  { value: "formal", label: "More formal" },
  { value: "cta", label: "Call to action" },
  { value: "brand-voice", label: "In my brand's voice" },
]

export function AiPanel() {
  const design = useCurrent()
  const [settings, setSettings] = useState(getAISettings)
  const [keyInput, setKeyInput] = useState("")
  const [keySaved, setKeySaved] = useState(false)
  const [suggestions, setSuggestions] = useState<LayoutSuggestion[] | null>(null)
  const [spelling, setSpelling] = useState<DesignSpellingIssue[] | null>(null)
  const [targetKey, setTargetKey] = useState<string>("headline.lead")
  const [rewriteKind, setRewriteKind] = useState<RewriteKind>("headline")
  const [rewriteResult, setRewriteResult] = useState<string | null>(null)
  const [rewriteBusy, setRewriteBusy] = useState(false)
  const [rewriteError, setRewriteError] = useState<string | null>(null)
  const [lang, setLang] = useState("ur")
  const [rows, setRows] = useState<TranslationRow[] | null>(null)
  const [translateBusy, setTranslateBusy] = useState(false)
  const [translateError, setTranslateError] = useState<string | null>(null)
  const [appliedLang, setAppliedLang] = useState<string | null>(null)
  const [overflow, setOverflow] = useState<OverflowField[] | null>(null)
  const [description, setDescription] = useState("")
  const [briefResult, setBriefResult] = useState<{ brief: TextToDesignResult; template: { id: string; name: string } } | null>(null)
  const [designBusy, setDesignBusy] = useState(false)
  const [designError, setDesignError] = useState<string | null>(null)
  const [imagePrompt, setImagePrompt] = useState("")
  const [generated, setGenerated] = useState<{ src: string; label: string } | null>(null)
  const [generatedMode, setGeneratedMode] = useState<"new" | "restyle">("new")
  const [imageBusy, setImageBusy] = useState(false)
  const [imageError, setImageError] = useState<string | null>(null)
  const [expandBusy, setExpandBusy] = useState(false)
  const [review, setReview] = useState<ReviewResult | null>(null)
  const [reviewBusy, setReviewBusy] = useState(false)
  const [altText, setAltText] = useState<string | null>(null)
  const [altBusy, setAltBusy] = useState(false)
  const [altError, setAltError] = useState<string | null>(null)
  const [social, setSocial] = useState<SocialResult | null>(null)
  const [socialBusy, setSocialBusy] = useState(false)
  const [socialError, setSocialError] = useState<string | null>(null)

  const selected = useEditor((s) => s.selected)
  const selectedKind = useEditor((s) => s.kind)
  const kit = useActiveKit()

  const selectedImage =
    selected && selectedKind === "element" ? findElement(design.elements, selected.replace(/^el:/, "")) : null
  const selectedIsImage = selectedImage?.type === "image"
  const selectedIsPhoto = selectedKind === "photo"

  const selectionTarget: AITarget | null =
    selected && selectedKind === "text"
      ? { kind: "content", path: selected }
      : selected && selectedKind === "element"
        ? { kind: "element", id: selected.replace(/^el:/, "") }
        : null
  const target: AITarget | null =
    targetKey === "selected"
      ? selectionTarget
      : targetKey.startsWith("el:")
        ? { kind: "element", id: targetKey.slice(3) }
        : { kind: "content", path: targetKey }
  const targetTextNow = target ? targetText(design, target) : null
  const rewriteCost = estimateCost("rewrite", targetTextNow?.length ?? 0, settings)

  const provider = AI_PROVIDERS.find((p) => p.id === settings.provider)!
  const setProvider = (id: AIProviderId) => {
    setSettings(saveAISettings({ provider: id }))
    setKeySaved(false)
  }

  const checkLayout = () => setSuggestions(findLayoutSuggestions(design, pageSizeOf(design)))

  const applySuggestion = (s: LayoutSuggestion) => {
    useStudio.getState().update((d) => {
      const next = s.apply(d.elements)
      if (next) d.elements = next
    }, "ai:layout")
    const d = useStudio.getState().design
    setSuggestions(findLayoutSuggestions(d, pageSizeOf(d)))
    toast("Layout fix applied. Undo brings it back.", { tone: "success" })
  }

  const checkSpellingNow = () => setSpelling(checkDesignSpelling(design))

  const fixSpelling = (issue: DesignSpellingIssue, replacement: string) => {
    useStudio.getState().update((d) => applySpellingFix(d, issue.field, issue, replacement), "ai:spell")
    setSpelling(checkDesignSpelling(useStudio.getState().design))
    toast("Spelling fix applied. Undo brings it back.", { tone: "success" })
  }

  const ignoreWord = (word: string) => {
    addCustomWord(word)
    setSpelling(checkDesignSpelling(useStudio.getState().design))
  }

  const runRewrite = async () => {
    if (!target || !targetTextNow) return
    setRewriteBusy(true)
    setRewriteError(null)
    setRewriteResult(null)
    try {
      const out = await getAIProvider(settings).rewrite({
        text: targetTextNow,
        kind: rewriteKind,
        voice: kit?.voice?.trim() || undefined,
      })
      setRewriteResult(out)
    } catch (e) {
      setRewriteError(e instanceof Error ? e.message : "The AI service did not answer.")
    } finally {
      setRewriteBusy(false)
    }
  }

  const applyRewrite = () => {
    if (!target || !rewriteResult) return
    useStudio.getState().update((d) => {
      applyTextToTarget(d, target, rewriteResult)
    }, "ai:rewrite")
    setRewriteResult(null)
    toast("Rewrite applied. Undo brings it back.", { tone: "success" })
  }

  const translateCost = estimateCost(
    "translate",
    rows ? rows.reduce((n, r) => n + r.original.length, 0) : collectDesignText(design).reduce((n, f) => n + f.text.length, 0),
    settings,
  )

  const runTranslate = async () => {
    setTranslateBusy(true)
    setTranslateError(null)
    setRows(null)
    setAppliedLang(null)
    setOverflow(null)
    try {
      const out = await translateDesignFields(design, lang, getAIProvider(settings))
      setRows(out)
    } catch (e) {
      setTranslateError(e instanceof Error ? e.message : "The AI service did not answer.")
    } finally {
      setTranslateBusy(false)
    }
  }

  const applyTranslation = () => {
    if (!rows) return
    useStudio.getState().update((d) => {
      for (const row of rows) {
        const target: AITarget =
          row.field.kind === "content" ? { kind: "content", path: row.field.path } : { kind: "element", id: row.field.id }
        applyTextToTarget(d, target, row.translated)
      }
    }, "ai:translate")
    setAppliedLang(TRANSLATE_LANGUAGES.find((l) => l.code === lang)?.label ?? lang)
    setRows(null)
    toast("Translation applied. Undo brings it back.", { tone: "success" })
  }

  const checkOverflow = async () => {
    await new Promise((r) => setTimeout(r, 300))
    const node = document.getElementById("design-canvas")
    setOverflow(node ? findOverflowingText(node) : [])
  }

  const runTextToDesign = async () => {
    if (!description.trim()) return
    setDesignBusy(true)
    setDesignError(null)
    setBriefResult(null)
    try {
      const out = await describeToDesign(description.trim(), getAIProvider(settings))
      setBriefResult(out)
    } catch (e) {
      setDesignError(e instanceof Error ? e.message : "The AI service did not answer.")
    } finally {
      setDesignBusy(false)
    }
  }

  const createFromBrief = () => {
    if (!briefResult) return
    useStudio.getState().newDesign(briefResult.template.id)
    useStudio.getState().update((d) => {
      applyBrief(d, briefResult.brief)
    }, "ai:text-to-design")
    setBriefResult(null)
    setDescription("")
    toast("Design created. Undo brings back the template's own words.", { tone: "success" })
  }

  const runGenerate = async (mode: "new" | "restyle") => {
    if (!imagePrompt.trim()) return
    setImageBusy(true)
    setImageError(null)
    setGenerated(null)
    try {
      const out = await generateAIImage(imagePrompt.trim(), getAIProvider(settings))
      setGenerated(out)
      setGeneratedMode(mode)
    } catch (e) {
      setImageError(e instanceof Error ? e.message : "The AI service did not answer.")
    } finally {
      setImageBusy(false)
    }
  }

  const applyGenerated = () => {
    if (!generated) return
    if (generatedMode === "new") {
      useStudio.getState().update((d) => {
        d.elements = [...d.elements, newAIImageElement(generated.src, imagePrompt.trim())]
      }, "ai:image")
      toast("AI image added. Undo removes it.", { tone: "success" })
    } else if (selectedImage) {
      const id = selectedImage.id
      const prompt = imagePrompt.trim()
      useStudio.getState().update((d) => {
        d.elements = updateElement(d.elements, id, (el) => ({ ...el, src: generated.src, aiGenerated: true, aiPrompt: prompt, adjustedSrc: undefined }))
      }, "ai:image")
      toast("Image restyled. Undo brings it back.", { tone: "success" })
    }
    setGenerated(null)
    setImagePrompt("")
  }

  const expandSelected = async () => {
    const src = selectedIsPhoto ? displayPhotoSrc(design.content.photo) : selectedImage?.adjustedSrc ?? selectedImage?.src ?? ""
    if (!src || expandBusy) return
    setExpandBusy(true)
    try {
      const grown = await expandPhoto(src)
      useStudio.getState().update((d) => {
        if (selectedIsPhoto) d.content.photo.adjustedSrc = grown
        else if (selectedImage) {
          d.elements = updateElement(d.elements, selectedImage.id, (el) => ({ ...el, adjustedSrc: grown }))
        }
      }, "ai:expand")
      toast("Photo expanded. Undo brings it back.", { tone: "success" })
    } catch {
      toast("Couldn't expand that photo.", { tone: "error" })
    } finally {
      setExpandBusy(false)
    }
  }

  const runReview = async () => {
    setReviewBusy(true)
    try {
      // Read the design from the store, not the render's closure: a fix
      // applied just before the re-review must be in the design reviewed.
      const result = await reviewDesign(useStudio.getState().design, document.getElementById("design-canvas"))
      setReview(result)
    } finally {
      setReviewBusy(false)
    }
  }

  const applyReviewFix = async (issue: ReviewIssue) => {
    if (!issue.fix) return
    useStudio.getState().update((d) => {
      issue.fix!.apply(d)
    }, "ai:review")
    toast("Fix applied. Undo brings it back.", { tone: "success" })
    await runReview()
  }

  const runAltText = async () => {
    setAltBusy(true)
    setAltError(null)
    setAltText(null)
    try {
      setAltText(await generateAltText(design, getAIProvider(settings)))
    } catch (e) {
      setAltError(e instanceof Error ? e.message : "The AI service did not answer.")
    } finally {
      setAltBusy(false)
    }
  }

  const applyAltText = () => {
    if (!altText) return
    useStudio.getState().update((d) => {
      d.altText = altText
    }, "ai:alt-text")
    setAltText(null)
    toast("Alt text saved. Undo brings it back.", { tone: "success" })
  }

  const runSocial = async () => {
    setSocialBusy(true)
    setSocialError(null)
    setSocial(null)
    try {
      setSocial(await generateSocial(design, getAIProvider(settings)))
    } catch (e) {
      setSocialError(e instanceof Error ? e.message : "The AI service did not answer.")
    } finally {
      setSocialBusy(false)
    }
  }

  const copyText = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast(`${what} copied.`, { tone: "success" })
    } catch {
      toast(`Couldn't copy. Select the text and copy it yourself.`, { tone: "error" })
    }
  }

  return (
    <div>
      <PanelHeader title="Smart help" sub="AI that saves real time. Every action shows its cost first, can be undone, and never sends a whole design anywhere." />
      <div className="px-5 pb-6">
        <Section title="AI settings" defaultOpen>
          <Segmented
            label="Provider"
            value={settings.provider}
            onChange={setProvider}
            options={AI_PROVIDERS.map((p) => ({ value: p.id, label: p.name }))}
          />
          {settings.provider === "demo" ? (
            <p className="text-[13px] leading-snug text-fg-2">
              The built-in demo runs in this browser and needs no key. Its answers are canned stand-ins, so you can try every tool for free before
              spending anything.
            </p>
          ) : (
            <div className="grid gap-2">
              <p className="text-[13px] leading-snug text-fg-2">
                Your own key for an OpenAI-compatible API. The key stays in this browser and is only sent to the endpoint below, with the text each
                action needs.
              </p>
              {settings.key ? (
                <div className="grid gap-2">
                  <p className="text-[13px] font-[650] text-fg-2" role="status">
                    Key saved in this browser.
                  </p>
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      setSettings(clearAIKey())
                      setKeySaved(false)
                    }}
                  >
                    Remove key
                  </Button>
                </div>
              ) : (
                <div className="grid gap-2">
                  <div>
                    <Label htmlFor="ai-key">AI API key</Label>
                    <input
                      id="ai-key"
                      type="password"
                      value={keyInput}
                      onChange={(e) => setKeyInput(e.target.value)}
                      placeholder="AI API key"
                      aria-label="AI API key"
                      className={fieldCls + " h-11"}
                    />
                  </div>
                  <Button
                    size="sm"
                    disabled={!keyInput.trim()}
                    onClick={() => {
                      setSettings(saveAISettings({ key: keyInput.trim() }))
                      setKeyInput("")
                      setKeySaved(true)
                    }}
                  >
                    Save key
                  </Button>
                  {keySaved && (
                    <p className="text-[13px] font-[650] text-fg-2" role="status">
                      Key saved in this browser.
                    </p>
                  )}
                  <p className="text-[12px] leading-snug text-fg-3">
                    Get a key at {provider.keyUrl}. No key is stored anywhere else.
                  </p>
                </div>
              )}
              <TextField
                label="API endpoint"
                value={settings.endpoint}
                placeholder={DEFAULT_AI_ENDPOINT}
                onChange={(v) => setSettings(saveAISettings({ endpoint: v.trim() || DEFAULT_AI_ENDPOINT }))}
              />
              <TextField
                label="Model"
                value={settings.model}
                placeholder={DEFAULT_AI_MODEL}
                onChange={(v) => setSettings(saveAISettings({ model: v.trim() || DEFAULT_AI_MODEL }))}
              />
            </div>
          )}
          <p className="text-[12px] leading-snug text-fg-3">{aiPrivacyNote(settings)}</p>
        </Section>

        <Section title="Layout" defaultOpen={false}>
          <p className="text-[13px] leading-snug text-fg-2">
            A fresh pair of eyes on the layout, free in this browser. It spots elements that almost line up, uneven gaps, overlaps, and anything
            hanging off the page. Every fix is one undo step.
          </p>
          <Button size="sm" onClick={checkLayout}>
            Check layout
          </Button>
          {suggestions !== null && suggestions.length === 0 && (
            <p className="text-[13px] font-[650] text-fg-2" role="status">
              No layout issues found.
            </p>
          )}
          {suggestions !== null && suggestions.length > 0 && (
            <ul className="grid gap-2">
              {suggestions.map((s) => (
                <li key={s.id} className="grid gap-1 rounded-[14px] bg-card-2/60 px-3 py-2.5 ring-1 ring-inset ring-hair">
                  <p className="text-[13px] font-[650] leading-snug">{s.title}</p>
                  <p className="text-[12px] leading-snug text-fg-3">{s.detail}</p>
                  <div>
                    <Button size="sm" variant="soft" onClick={() => applySuggestion(s)}>
                      Apply fix
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Spelling" defaultOpen={false}>
          <p className="text-[13px] leading-snug text-fg-2">
            A dictionary check over the design&apos;s own words, free in this browser. Names, numbers, links and acronyms are never flagged. Every
            fix is one undo step.
          </p>
          <Button size="sm" onClick={checkSpellingNow}>
            Check spelling
          </Button>
          {spelling !== null && spelling.length === 0 && (
            <p className="text-[13px] font-[650] text-fg-2" role="status">
              No misspellings found.
            </p>
          )}
          {spelling !== null && spelling.length > 0 && (
            <ul className="grid gap-2">
              {spelling.map((issue, i) => (
                <li key={`${issue.field.kind}-${issue.field.kind === "content" ? issue.field.path : issue.field.id}-${issue.start}`} className="grid gap-1 rounded-[14px] bg-card-2/60 px-3 py-2.5 ring-1 ring-inset ring-hair">
                  <p className="text-[13px] font-[650] leading-snug">
                    {issue.field.kind === "content" ? pathLabel(issue.field.path) : issue.field.label}: “{issue.word}”
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {issue.suggestions.map((s) => (
                      <Button key={s} size="sm" variant="soft" onClick={() => fixSpelling(issue, s)}>
                        {s}
                      </Button>
                    ))}
                    <Button size="sm" variant="ghost" onClick={() => ignoreWord(issue.word)}>
                      Add to dictionary
                    </Button>
                  </div>
                  {i === 0 && issue.suggestions.length === 0 && (
                    <p className="text-[12px] leading-snug text-fg-3">No close word in the dictionary. Add it to your dictionary if it is right.</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Write and rewrite" defaultOpen={false}>
          <p className="text-[13px] leading-snug text-fg-2">
            A headline, a caption, a call to action, in your brand&apos;s voice. Pick the words, pick the change, check the cost, then run it.
          </p>
          <Select
            label="Words to rewrite"
            value={targetKey}
            onChange={(v) => {
              setTargetKey(v)
              setRewriteResult(null)
              setRewriteError(null)
            }}
            options={[
              ...(selectionTarget
                ? [{ value: "selected", label: `Selected: ${selectedKind === "text" ? pathLabel(selected!) : "Text on canvas"}` }]
                : []),
              ...REWRITABLE_FIELDS.map((p) => ({ value: p, label: pathLabel(p) })),
            ]}
          />
          <Select
            label="Change"
            value={rewriteKind}
            onChange={(v) => {
              setRewriteKind(v)
              setRewriteResult(null)
              setRewriteError(null)
            }}
            options={REWRITE_KINDS}
          />
          {rewriteKind === "brand-voice" && !kit?.voice?.trim() && (
            <p className="text-[12px] leading-snug text-fg-3">Your brand kit has no voice yet. Add one in the Brand panel and this will write in it.</p>
          )}
          {targetTextNow && (
            <p className="rounded-[14px] bg-card-2/60 px-3 py-2.5 text-[13px] leading-snug text-fg-2 ring-1 ring-inset ring-hair">“{targetTextNow}”</p>
          )}
          <p className="text-[12px] leading-snug text-fg-3">
            {rewriteCost.label} · {aiPrivacyNote(settings)}
          </p>
          <div>
            <Button size="sm" disabled={!targetTextNow || rewriteBusy} onClick={() => void runRewrite()}>
              {rewriteBusy ? "Rewriting…" : "Rewrite"}
            </Button>
          </div>
          {rewriteError && (
            <p className="text-[13px] leading-snug text-red-500" role="alert">
              {rewriteError}
            </p>
          )}
          {rewriteResult && (
            <div className="grid gap-2 rounded-[14px] bg-card-2/60 px-3 py-2.5 ring-1 ring-inset ring-hair">
              <p className="text-[13px] leading-snug">“{rewriteResult}”</p>
              <div className="flex gap-2">
                <Button size="sm" onClick={applyRewrite}>
                  Use this
                </Button>
                <Button size="sm" variant="soft" onClick={() => setRewriteResult(null)}>
                  Discard
                </Button>
              </div>
            </div>
          )}
        </Section>

        <Section title="Translate" defaultOpen={false}>
          <p className="text-[13px] leading-snug text-fg-2">
            The whole design in another language. The translation comes back next to the original, so text that grew too long to fit is spotted
            before it is applied.
          </p>
          <Select
            label="Language"
            value={lang}
            onChange={(v) => {
              setLang(v)
              setRows(null)
              setAppliedLang(null)
              setOverflow(null)
            }}
            options={TRANSLATE_LANGUAGES.map((l) => ({ value: l.code, label: l.label }))}
          />
          <p className="text-[12px] leading-snug text-fg-3">
            {translateCost.label} · {aiPrivacyNote(settings)}
          </p>
          <div>
            <Button size="sm" disabled={translateBusy} onClick={() => void runTranslate()}>
              {translateBusy ? "Translating…" : "Translate the design"}
            </Button>
          </div>
          {translateError && (
            <p className="text-[13px] leading-snug text-red-500" role="alert">
              {translateError}
            </p>
          )}
          {rows !== null && rows.length > 0 && (
            <div className="grid gap-2">
              <ul className="grid gap-2">
                {rows.slice(0, 8).map((row, i) => (
                  <li key={i} className="grid gap-1 rounded-[14px] bg-card-2/60 px-3 py-2.5 ring-1 ring-inset ring-hair">
                    <p className="text-[12px] font-[650] text-fg-3">
                      {row.field.kind === "content" ? pathLabel(row.field.path) : row.field.label}
                    </p>
                    <p className="text-[13px] leading-snug text-fg-2">{row.original}</p>
                    <p className="text-[13px] leading-snug">→ {row.translated}</p>
                    {mayOverflow(row) && (
                      <p className="text-[12px] font-[650] leading-snug text-amber-600 dark:text-amber-400">
                        {Math.round(longerBy(row) * 100)}% longer — check it fits after applying.
                      </p>
                    )}
                  </li>
                ))}
              </ul>
              {rows.length > 8 && <p className="text-[12px] text-fg-3">And {rows.length - 8} more fields.</p>}
              <div>
                <Button size="sm" onClick={applyTranslation}>
                  Apply translation
                </Button>
              </div>
            </div>
          )}
          {appliedLang && (
            <div className="grid gap-2">
              <p className="text-[13px] font-[650] text-fg-2" role="status">
                Translated into {appliedLang}.
              </p>
              <div>
                <Button size="sm" variant="soft" onClick={() => void checkOverflow()}>
                  Check for overflowing text
                </Button>
              </div>
              {overflow !== null &&
                (overflow.length === 0 ? (
                  <p className="text-[13px] font-[650] text-fg-2" role="status">
                    Everything fits.
                  </p>
                ) : (
                  <ul className="grid gap-1">
                    {overflow.map((o) => (
                      <li key={o.key} className="text-[13px] leading-snug text-amber-600 dark:text-amber-400">
                        {o.label} overflows its box. Shorten it or give it more room.
                      </li>
                    ))}
                  </ul>
                ))}
            </div>
          )}
        </Section>

        <Section title="Text to design" defaultOpen={false}>
          <p className="text-[13px] leading-snug text-fg-2">
            Describe what you are making and get a filled template back: content, palette and fonts. You see it first, and only the design you
            approve is created.
          </p>
          <TextField
            label="Describe a design"
            value={description}
            multiline
            placeholder="A flyer for a bakery's summer sale…"
            onChange={(v) => {
              setDescription(v)
              setBriefResult(null)
              setDesignError(null)
            }}
          />
          <p className="text-[12px] leading-snug text-fg-3">
            {estimateCost("text-to-design", description.length, settings).label} · {aiPrivacyNote(settings)}
          </p>
          <div>
            <Button size="sm" disabled={!description.trim() || designBusy} onClick={() => void runTextToDesign()}>
              {designBusy ? "Making a design…" : "Make a design"}
            </Button>
          </div>
          {designError && (
            <p className="text-[13px] leading-snug text-red-500" role="alert">
              {designError}
            </p>
          )}
          {briefResult && (
            <div className="grid gap-2 rounded-[14px] bg-card-2/60 px-3 py-2.5 ring-1 ring-inset ring-hair">
              <p className="text-[12px] font-[650] text-fg-3">Template: {briefResult.template.name}</p>
              <p className="text-[15px] font-[700] leading-snug">“{briefResult.brief.headline}”</p>
              <p className="text-[13px] leading-snug text-fg-2">{briefResult.brief.lede}</p>
              <p className="text-[13px] leading-snug text-fg-2">Button: {briefResult.brief.cta}</p>
              <div className="flex gap-1.5" aria-label="Palette">
                {[briefResult.brief.palette.accent, briefResult.brief.palette.accent2, briefResult.brief.palette.paper, briefResult.brief.palette.ink].map(
                  (c) => (
                    <span key={c} className="size-6 rounded-full ring-1 ring-inset ring-hair" style={{ backgroundColor: c }} title={c} />
                  ),
                )}
              </div>
              <div>
                <Button size="sm" onClick={createFromBrief}>
                  Create this design
                </Button>
              </div>
            </div>
          )}
        </Section>

        <Section title="Images" defaultOpen={false}>
          <p className="text-[13px] leading-snug text-fg-2">
            Make an image from a prompt, or restyle the one selected on the canvas. Every image AI makes is labelled in the export, so it is never
            passed off as a photo.
          </p>
          <TextField
            label="Describe an image"
            value={imagePrompt}
            multiline
            placeholder="A loaf of bread on a wooden table, morning light…"
            onChange={(v) => {
              setImagePrompt(v)
              setGenerated(null)
              setImageError(null)
            }}
          />
          <p className="text-[12px] leading-snug text-fg-3">
            {estimateCost("generate-image", imagePrompt.length, settings).label} · {aiPrivacyNote(settings)}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={!imagePrompt.trim() || imageBusy} onClick={() => void runGenerate("new")}>
              {imageBusy && generatedMode === "new" ? "Generating…" : "Generate image"}
            </Button>
            {selectedIsImage && (
              <Button size="sm" variant="soft" disabled={!imagePrompt.trim() || imageBusy} onClick={() => void runGenerate("restyle")}>
                {imageBusy && generatedMode === "restyle" ? "Generating…" : "Restyle selected image"}
              </Button>
            )}
          </div>
          {imageError && (
            <p className="text-[13px] leading-snug text-red-500" role="alert">
              {imageError}
            </p>
          )}
          {generated && (
            <div className="grid gap-2 rounded-[14px] bg-card-2/60 px-3 py-2.5 ring-1 ring-inset ring-hair">
              <img src={generated.src} alt={generated.label} className="max-h-[180px] w-full rounded-[10px] object-cover" />
              <p className="text-[13px] leading-snug">{generated.label}</p>
              <div className="flex gap-2">
                <Button size="sm" onClick={applyGenerated}>
                  {generatedMode === "new" ? "Add to design" : "Use this image"}
                </Button>
                <Button size="sm" variant="soft" onClick={() => setGenerated(null)}>
                  Discard
                </Button>
              </div>
            </div>
          )}
          {(selectedIsImage || selectedIsPhoto) && (
            <div className="grid gap-2">
              <p className="text-[13px] leading-snug text-fg-2">
                The {selectedIsPhoto ? "design photo" : "selected image"} can grow a little, in this browser, by stretching its edges. No AI, no
                server.
              </p>
              <div>
                <Button size="sm" variant="soft" disabled={expandBusy} onClick={() => void expandSelected()}>
                  {expandBusy ? "Expanding…" : "Expand this photo"}
                </Button>
              </div>
            </div>
          )}
          {designHasAIImages(design) && (
            <p className="text-[12px] font-[650] leading-snug text-fg-2" role="status">
              This design has AI-made images. Exports label them.
            </p>
          )}
        </Section>

        <Section title="Review" defaultOpen={false}>
          <p className="text-[13px] leading-snug text-fg-2">
            A score before export, and tips that make the design more readable: contrast, hierarchy, empty fields, too many fonts. Free in this
            browser. The score is a guide, not a gate — nothing here blocks the export.
          </p>
          <div>
            <Button size="sm" disabled={reviewBusy} onClick={() => void runReview()}>
              {reviewBusy ? "Reviewing…" : "Review this design"}
            </Button>
          </div>
          {review && (
            <div className="grid gap-2">
              <p className="text-[13px] leading-snug" role="status">
                Design score <b className="text-[16px]">{review.score}</b>
                {review.score >= 90 ? " — ready to share." : review.score >= 70 ? " — a couple of things to fix." : " — worth a look before exporting."}
              </p>
              {review.issues.length > 0 && (
                <ul className="grid gap-2">
                  {review.issues.map((issue, i) => (
                    <li key={i} className="grid gap-1 rounded-[14px] bg-card-2/60 px-3 py-2.5 ring-1 ring-inset ring-hair">
                      <p className="text-[13px] font-[650] leading-snug">{issue.title}</p>
                      <p className="text-[12px] leading-snug text-fg-3">{issue.detail}</p>
                      {issue.fix && (
                        <div>
                          <Button size="sm" variant="soft" onClick={() => void applyReviewFix(issue)}>
                            {issue.fix.label}
                          </Button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {review.praise.length > 0 && (
                <ul className="grid gap-1">
                  {review.praise.map((p, i) => (
                    <li key={i} className="text-[12.5px] leading-snug text-fg-2">
                      ✓ {p}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Section>

        <Section title="Alt text and social" defaultOpen={false}>
          <p className="text-[13px] leading-snug text-fg-2">
            A description of the design for the export, and a caption with hashtags for posting it. The alt text is saved on the design; the
            caption is copied, never written into it.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={altBusy} onClick={() => void runAltText()}>
              {altBusy ? "Writing…" : "Write alt text"}
            </Button>
            <Button size="sm" variant="soft" disabled={socialBusy} onClick={() => void runSocial()}>
              {socialBusy ? "Writing…" : "Write a caption"}
            </Button>
          </div>
          <p className="text-[12px] leading-snug text-fg-3">
            {estimateCost("alt-text", design.content.headline.lead.length, settings).label} · {aiPrivacyNote(settings)}
          </p>
          {altError && (
            <p className="text-[13px] leading-snug text-red-500" role="alert">
              {altError}
            </p>
          )}
          {altText && (
            <div className="grid gap-2 rounded-[14px] bg-card-2/60 px-3 py-2.5 ring-1 ring-inset ring-hair">
              <p className="text-[13px] leading-snug">“{altText}”</p>
              <div className="flex gap-2">
                <Button size="sm" onClick={applyAltText}>
                  Use this alt text
                </Button>
                <Button size="sm" variant="soft" onClick={() => setAltText(null)}>
                  Discard
                </Button>
              </div>
            </div>
          )}
          {design.altText && (
            <p className="text-[12px] leading-snug text-fg-2" role="status">
              Alt text saved: “{design.altText}”
            </p>
          )}
          {socialError && (
            <p className="text-[13px] leading-snug text-red-500" role="alert">
              {socialError}
            </p>
          )}
          {social && (
            <div className="grid gap-2 rounded-[14px] bg-card-2/60 px-3 py-2.5 ring-1 ring-inset ring-hair">
              <p className="text-[13px] leading-snug">{social.caption}</p>
              <p className="text-[13px] leading-snug text-fg-2">{social.hashtags.join(" ")}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="soft" onClick={() => void copyText(`${social.caption} ${social.hashtags.join(" ")}`, "Caption")}>
                  Copy caption
                </Button>
              </div>
            </div>
          )}
        </Section>

        <Section title="What Smart help can do" defaultOpen={false}>
          <ul className="grid gap-1.5 text-[13px] leading-snug text-fg-2">
            <li>Layout suggestions and spell check, free in this browser.</li>
            <li>Write and rewrite, translate, text to design, image generation, alt text and social captions, with your own key.</li>
            <li>A design review with a score before export.</li>
            <li>AI-made images are labelled in the export, so they are never passed off as photos.</li>
          </ul>
        </Section>
      </div>
    </div>
  )
}
