"use client"

import { Sparkles, X } from "lucide-react"
import { useState } from "react"
import {
  markOnboardingDone,
  ONBOARDING_CHOICES,
  onboardingDone,
  rememberedName,
  startDesign,
} from "@/lib/onboarding"
import { useLang, useT } from "@/lib/i18n"
import { useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import { Button, Chip, TextField } from "./ui"

/**
 * The welcome card (Stage 9): what are you making, and your name.
 * Shows once at the top of the Templates panel; a small button brings
 * it back. It never blocks the editor.
 */
export function OnboardingCard() {
  const t = useT()
  const lang = useLang((s) => s.lang)
  const [open, setOpen] = useState(() => !onboardingDone())
  const [choice, setChoice] = useState("flyer")
  const [name, setName] = useState(() => rememberedName())

  if (!open) {
    return (
      <div className="px-5 pb-1">
        <Button size="sm" variant="ghost" onClick={() => setOpen(true)} className="px-0">
          <Sparkles size={13} /> {t("welcome.help")}
        </Button>
      </div>
    )
  }

  const start = () => {
    const design = startDesign(choice, name, lang)
    useStudio.getState().importDesign(design)
    markOnboardingDone(name)
    setOpen(false)
    toast(name.trim() ? `Started, ${name.trim()}. Click any text to make it yours.` : "Started. Click any text to make it yours.", {
      tone: "success",
    })
  }

  return (
    <div className="px-5 pb-3">
      <div className="relative grid gap-3 rounded-[18px] border border-hair bg-card px-4 py-4" aria-label="Welcome">
        <button
          type="button"
          aria-label="Dismiss welcome"
          onClick={() => {
            markOnboardingDone(name)
            setOpen(false)
          }}
          className="absolute right-2.5 top-2.5 grid size-7 place-items-center rounded-[9px] text-fg-3 hover:bg-card-2 hover:text-fg"
        >
          <X size={14} />
        </button>
        <div>
          <p className="text-[15.5px] font-[800] tracking-[-0.01em]">{t("welcome.title")}</p>
          <p className="mt-0.5 text-[12.5px] leading-[1.45] text-fg-3">
            Pick one and we will open the right template with your name already in it. Everything is free and stays in
            your browser.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="What are you making">
          {ONBOARDING_CHOICES.map((c) => (
            <Chip key={c.id} on={choice === c.id} onClick={() => setChoice(c.id)} title={c.hint}>
              {c.label}
            </Chip>
          ))}
        </div>
        <TextField label={t("welcome.name")} value={name} onChange={setName} placeholder="e.g. Sunrise Bakery" />
        <Button variant="primary" onClick={start}>
          <Sparkles size={15} /> {t("welcome.start")}
        </Button>
      </div>
    </div>
  )
}
