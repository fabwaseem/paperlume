import bento from "./flyer/bento"
import blank from "./flyer/blank"
import deck from "./flyer/deck"
import editorial from "./flyer/editorial"
import event from "./flyer/event"
import midnight from "./flyer/midnight"
import minimal from "./flyer/minimal"
import soft from "./flyer/lavender"
import sky from "./flyer/sky"
import postChecklist from "./post/checklist"
import postNumbers from "./post/numbers"
import postQuote from "./post/quote"
import postSpotlight from "./post/spotlight"
import storyIntro from "./story/intro"
import storyServices from "./story/services"
import wideBanner from "./wide/banner"
import wideThumbnail from "./wide/thumbnail"
import { KINDS, type Kind, type TemplateDef } from "./types"

/**
 * Every template, in the order the picker shows them. To add one: make a
 * folder under its kind with the component, its CSS module and an index.ts
 * calling defineTemplate, then list it here.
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

export const KIND_ORDER = Object.keys(KINDS) as Kind[]
