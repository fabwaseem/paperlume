import bento from "./flyer/bento"
import bistro from "./flyer/bistro"
import blank from "./flyer/blank"
import concert from "./flyer/concert"
import deck from "./flyer/deck"
import editorial from "./flyer/editorial"
import event from "./flyer/event"
import house from "./flyer/open-house"
import midnight from "./flyer/midnight"
import minimal from "./flyer/minimal"
import sale from "./flyer/sale"
import soft from "./flyer/lavender"
import sky from "./flyer/sky"
import studio from "./flyer/studio"
import wedding from "./flyer/wedding"
import postChecklist from "./post/checklist"
import course from "./post/course"
import dailySpecial from "./post/daily-special"
import feature from "./post/feature"
import fundraiser from "./post/fundraiser"
import gymOffer from "./post/gym-offer"
import postNumbers from "./post/numbers"
import postQuote from "./post/quote"
import saveDate from "./post/save-date"
import postSpotlight from "./post/spotlight"
import classSchedule from "./story/class-schedule"
import storyIntro from "./story/intro"
import newDrop from "./story/new-drop"
import newVideo from "./story/new-video"
import party from "./story/party"
import storyServices from "./story/services"
import volunteer from "./story/volunteer"
import wideBanner from "./wide/banner"
import channel from "./wide/channel"
import launch from "./wide/launch"
import listing from "./wide/listing"
import wideThumbnail from "./wide/thumbnail"
import workshop from "./wide/workshop"
import businessCard from "./card/business-card"
import certificate from "./card/certificate"
import invitation from "./card/invitation"
import stickerSheet from "./card/sticker-sheet"
import blackFriday from "./flyer/black-friday"
import christmas from "./flyer/christmas"
import diwali from "./flyer/diwali"
import eid from "./flyer/eid"
import holi from "./flyer/holi"
import menu from "./flyer/menu"
import pinterestPin from "./flyer/pinterest"
import ramadan from "./flyer/ramadan"
import summerSale from "./flyer/summer-sale"
import thanksgiving from "./flyer/thanksgiving"
import valentines from "./flyer/valentines"
import backToSchool from "./post/back-to-school"
import cyberMonday from "./post/cyber-monday"
import fathersDay from "./post/fathers-day"
import halloween from "./post/halloween"
import logoMark from "./post/logo"
import mothersDay from "./post/mothers-day"
import stPatricks from "./post/st-patricks"
import newYear from "./story/new-year"
import emailHeader from "./wide/email-header"
import linkedin from "./wide/linkedin"
import presentation from "./wide/presentation"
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
  // Industry packs: two per pack to start, each with its own sample words.
  bistro,
  dailySpecial,
  house,
  listing,
  classSchedule,
  gymOffer,
  concert,
  party,
  course,
  workshop,
  sale,
  newDrop,
  feature,
  launch,
  newVideo,
  channel,
  wedding,
  saveDate,
  fundraiser,
  volunteer,
  // New kinds: cards, sheets, menus, slides, and the seasonal shelf.
  businessCard,
  invitation,
  certificate,
  stickerSheet,
  menu,
  pinterestPin,
  emailHeader,
  linkedin,
  presentation,
  logoMark,
  blackFriday,
  halloween,
  backToSchool,
  newYear,
  // Seasonal packs: the year round, so "This month" always has something.
  valentines,
  ramadan,
  eid,
  holi,
  stPatricks,
  mothersDay,
  fathersDay,
  summerSale,
  diwali,
  thanksgiving,
  cyberMonday,
  christmas,
]

const byId = new Map(TEMPLATES.map((t) => [t.id, t]))
const reindex = () => {
  byId.clear()
  for (const t of TEMPLATES) byId.set(t.id, t)
}

/**
 * Adds a template made in this browser ("My templates") to the catalogue for
 * this session, so it previews, searches and applies like any other. The
 * saved definition is registered again on the next start.
 */
export function registerTemplate(t: TemplateDef) {
  const i = TEMPLATES.findIndex((x) => x.id === t.id)
  if (i >= 0) TEMPLATES[i] = t
  else TEMPLATES.push(t)
  reindex()
}

export function unregisterTemplate(id: string) {
  const i = TEMPLATES.findIndex((x) => x.id === id)
  if (i >= 0) TEMPLATES.splice(i, 1)
  reindex()
}

/** Templates that say this month applies to them, for the "This month" shelf. */
export const templatesThisMonth = (now = new Date()) => TEMPLATES.filter((t) => t.months?.includes(now.getMonth() + 1))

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
