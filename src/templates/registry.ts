import bento from "./flyer/bento"
import blank from "./flyer/blank"
import deck from "./flyer/deck"
import editorial from "./flyer/editorial"
import event from "./flyer/event"
import midnight from "./flyer/midnight"
import minimal from "./flyer/minimal"
import soft from "./flyer/lavender"
import sky from "./flyer/sky"
import studio from "./flyer/studio"
import postChecklist from "./post/checklist"
import postNumbers from "./post/numbers"
import postQuote from "./post/quote"
import postSpotlight from "./post/spotlight"
import storyIntro from "./story/intro"
import storyServices from "./story/services"
import wideBanner from "./wide/banner"
import wideThumbnail from "./wide/thumbnail"
import { isNewTemplate, KINDS, TEMPLATE_CATEGORIES, type Kind, type TemplateDef } from "./types"

/**
 * Every template, in the order the picker shows them. To add one: make a
 * folder under its kind with the component, its CSS module and an index.ts
 * calling defineTemplate, then list it here. Tree templates need no
 * component: define the tree in the index file instead.
 */
export const TEMPLATES: TemplateDef[] = [
  editorial,
  bento,
  soft,
  deck,
  sky,
  midnight,
  event,
  minimal,
  blank,
  studio,
  postSpotlight,
  postQuote,
  postNumbers,
  postChecklist,
  storyIntro,
  storyServices,
  wideBanner,
  wideThumbnail,
]

const byId = new Map(TEMPLATES.map((t) => [t.id, t]))

export const getTemplate = (id: string) => byId.get(id) ?? TEMPLATES[0]

export const templatesOf = (kind: Kind) => TEMPLATES.filter((t) => t.kind === kind)

/** Templates in one industry pack, in picker order. */
export const templatesOfCategory = (category: string) => TEMPLATES.filter((t) => t.category === category)

/** Categories that actually have templates, in the picker's order. */
export const categoriesInUse = () => TEMPLATE_CATEGORIES.filter((c) => TEMPLATES.some((t) => t.category === c.id))

/** The picker's search: name, description, tags, category and kind. */
export function searchTemplates(query: string): TemplateDef[] {
  const q = query.trim().toLowerCase()
  if (!q) return TEMPLATES
  return TEMPLATES.filter((t) => {
    const cat = TEMPLATE_CATEGORIES.find((c) => c.id === t.category)
    return `${t.name} ${t.description} ${t.tags.join(" ")} ${cat?.label ?? ""} ${KINDS[t.kind].label}`.toLowerCase().includes(q)
  })
}

export { isNewTemplate }

export const KIND_ORDER = Object.keys(KINDS) as Kind[]
