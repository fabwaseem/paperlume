/**
 * Onboarding (Stage 9, Growth): ask what the person is making, open
 * the right template, and fill their name in before they type a word.
 *
 * It shows once, as a card at the top of the Templates panel, and can
 * be reopened any time from the same place. It never blocks the
 * editor: ignoring it and picking a template by hand works exactly as
 * before.
 */

import { createDesign, type Design } from "./design"

export type OnboardingChoice = {
  id: string
  label: string
  hint: string
  templateId: string
}

export const ONBOARDING_CHOICES: OnboardingChoice[] = [
  { id: "flyer", label: "A flyer", hint: "For an event, an offer or a notice", templateId: "editorial" },
  { id: "post", label: "A social post", hint: "For Instagram, Facebook or LinkedIn", templateId: "feature" },
  { id: "story", label: "A story", hint: "Full-screen, for stories and reels", templateId: "story-intro" },
  { id: "banner", label: "A banner", hint: "Wide, for a channel or a page header", templateId: "wide-banner" },
  { id: "card", label: "A business card", hint: "Print-ready, front and back", templateId: "business-card" },
  { id: "menu", label: "A menu", hint: "For a cafe, bakery or restaurant", templateId: "menu" },
  { id: "invitation", label: "An invitation", hint: "For a wedding, party or opening", templateId: "invitation" },
  { id: "logo", label: "A logo", hint: "A simple mark with your name", templateId: "logo-mark" },
]

export const choiceOf = (id: string): OnboardingChoice =>
  ONBOARDING_CHOICES.find((c) => c.id === id) ?? ONBOARDING_CHOICES[0]

/**
 * A fresh design from the choice's template with the person's name
 * filled in: the brand name, and the design named after them, so the
 * first thing they see is already theirs.
 */
export function startDesign(choiceId: string, name: string): Design {
  const choice = choiceOf(choiceId)
  const clean = name.trim()
  const design = createDesign(choice.templateId, clean ? `${clean} — ${choice.label.replace(/^An? /, "").toLowerCase()}` : undefined)
  if (clean) {
    design.content.brand.name = clean
    // Where the template greets by name, greet with theirs.
    if (design.content.greeting.title) design.content.greeting.title = clean
  }
  return design
}

const DONE_KEY = "paperlume:onboarded"
const NAME_KEY = "paperlume:onboarding-name"

export function onboardingDone(): boolean {
  if (typeof localStorage === "undefined") return true
  return localStorage.getItem(DONE_KEY) === "1"
}

export function markOnboardingDone(name: string) {
  if (typeof localStorage === "undefined") return
  localStorage.setItem(DONE_KEY, "1")
  if (name.trim()) localStorage.setItem(NAME_KEY, name.trim())
}

export function rememberedName(): string {
  if (typeof localStorage === "undefined") return ""
  return localStorage.getItem(NAME_KEY) ?? ""
}
