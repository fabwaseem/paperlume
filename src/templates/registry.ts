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
import eventTicket from "./card/event-ticket"
import invitation from "./card/invitation"
import nameBadge from "./card/name-badge"
import priceTag from "./card/price-tag"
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
import brunchMenu from "./flyer/brunch-menu"
import pizzaNight from "./flyer/pizza-night"
import dessertSpecial from "./flyer/dessert-special"
import happyHour from "./flyer/happy-hour"
import catering from "./flyer/catering"
import foodTruck from "./flyer/food-truck"
import lunchDeal from "./post/lunch-deal"
import chefSpecial from "./post/chef-special"
import coffeeDay from "./post/coffee-day"
import todaysSpecial from "./story/todays-special"
import justListed from "./flyer/just-listed"
import justSold from "./flyer/just-sold"
import weekendViewing from "./flyer/weekend-viewing"
import luxuryListing from "./flyer/luxury-listing"
import rentalAvailable from "./flyer/rental-available"
import condoLaunch from "./flyer/condo-launch"
import newListing from "./post/new-listing"
import priceDrop from "./post/price-drop"
import homeTour from "./post/home-tour"
import propertyBanner from "./wide/property-banner"
import bootcamp from "./flyer/bootcamp"
import yogaClass from "./flyer/yoga-class"
import personalTrainer from "./flyer/personal-trainer"
import marathonTraining from "./flyer/marathon-training"
import swimLessons from "./flyer/swim-lessons"
import spinClass from "./flyer/spin-class"
import membershipDeal from "./post/membership-deal"
import transformation from "./post/transformation"
import workoutDay from "./post/workout-day"
import classReminder from "./story/class-reminder"
import comedyNight from "./flyer/comedy-night"
import artExhibition from "./flyer/art-exhibition"
import filmScreening from "./flyer/film-screening"
import bookLaunch from "./flyer/book-launch"
import charityGala from "./flyer/charity-gala"
import farmersMarket from "./flyer/farmers-market"
import eventCountdown from "./post/event-countdown"
import ticketSale from "./post/ticket-sale"
import lineupReveal from "./post/lineup-reveal"
import eventReminder from "./story/event-reminder"
import summerSchool from "./flyer/summer-school"
import languageCourse from "./flyer/language-course"
import codingBootcamp from "./flyer/coding-bootcamp"
import examPrep from "./flyer/exam-prep"
import scholarship from "./flyer/scholarship"
import musicLessons from "./flyer/music-lessons"
import enrolmentOpen from "./post/enrolment-open"
import graduation from "./post/graduation"
import studyTips from "./post/study-tips"
import classAnnouncement from "./story/class-announcement"
import clearanceSale from "./flyer/clearance-sale"
import grandOpening from "./flyer/grand-opening"
import weekendMarket from "./flyer/weekend-market"
import giftGuide from "./flyer/gift-guide"
import flashSale from "./flyer/flash-sale"
import loyaltyProgram from "./flyer/loyalty-program"
import productLaunch from "./post/product-launch"
import discountCode from "./post/discount-code"
import newArrival from "./post/new-arrival"
import saleCountdown from "./story/sale-countdown"
import webinarInvite from "./flyer/webinar-invite"
import productUpdate from "./flyer/product-update"
import pricingChange from "./flyer/pricing-change"
import customerStory from "./flyer/customer-story"
import changelog from "./flyer/changelog"
import freeTrial from "./flyer/free-trial"
import featureHighlight from "./post/feature-highlight"
import tipWeek from "./post/tip-week"
import milestone from "./post/milestone"
import productBanner from "./wide/product-banner"
import podcastEpisode from "./flyer/podcast-episode"
import livestream from "./flyer/livestream"
import merchDrop from "./flyer/merch-drop"
import meetup from "./flyer/meetup"
import collab from "./flyer/collab"
import newsletter from "./flyer/newsletter"
import newEpisode from "./post/new-episode"
import behindScenes from "./post/behind-scenes"
import qaSession from "./post/qa-session"
import streamBanner from "./wide/stream-banner"
import engagementParty from "./flyer/engagement-party"
import bridalShower from "./flyer/bridal-shower"
import rehearsalDinner from "./flyer/rehearsal-dinner"
import reception from "./flyer/reception"
import thankYou from "./flyer/thank-you"
import honeymoonFund from "./flyer/honeymoon-fund"
import weddingCountdown from "./post/wedding-countdown"
import venueReveal from "./post/venue-reveal"
import giftRegistry from "./post/registry"
import weddingStory from "./story/wedding-story"
import bloodDrive from "./flyer/blood-drive"
import foodDrive from "./flyer/food-drive"
import charityRun from "./flyer/charity-run"
import galaDinner from "./flyer/gala-dinner"
import donationDrive from "./flyer/donation-drive"
import awarenessWeek from "./flyer/awareness-week"
import volunteersNeeded from "./post/volunteers-needed"
import impactReport from "./post/impact-report"
import donationAppeal from "./post/donation-appeal"
import fundraiserStory from "./story/fundraiser-story"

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
  nameBadge,
  priceTag,
  eventTicket,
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
  // Industry packs, continued: ten more per pack, to 150+.
  brunchMenu,
  pizzaNight,
  dessertSpecial,
  happyHour,
  catering,
  foodTruck,
  lunchDeal,
  chefSpecial,
  coffeeDay,
  todaysSpecial,
  justListed,
  justSold,
  weekendViewing,
  luxuryListing,
  rentalAvailable,
  condoLaunch,
  newListing,
  priceDrop,
  homeTour,
  propertyBanner,
  bootcamp,
  yogaClass,
  personalTrainer,
  marathonTraining,
  swimLessons,
  spinClass,
  membershipDeal,
  transformation,
  workoutDay,
  classReminder,
  comedyNight,
  artExhibition,
  filmScreening,
  bookLaunch,
  charityGala,
  farmersMarket,
  eventCountdown,
  ticketSale,
  lineupReveal,
  eventReminder,
  summerSchool,
  languageCourse,
  codingBootcamp,
  examPrep,
  scholarship,
  musicLessons,
  enrolmentOpen,
  graduation,
  studyTips,
  classAnnouncement,
  clearanceSale,
  grandOpening,
  weekendMarket,
  giftGuide,
  flashSale,
  loyaltyProgram,
  productLaunch,
  discountCode,
  newArrival,
  saleCountdown,
  webinarInvite,
  productUpdate,
  pricingChange,
  customerStory,
  changelog,
  freeTrial,
  featureHighlight,
  tipWeek,
  milestone,
  productBanner,
  podcastEpisode,
  livestream,
  merchDrop,
  meetup,
  collab,
  newsletter,
  newEpisode,
  behindScenes,
  qaSession,
  streamBanner,
  engagementParty,
  bridalShower,
  rehearsalDinner,
  reception,
  thankYou,
  honeymoonFund,
  weddingCountdown,
  venueReveal,
  giftRegistry,
  weddingStory,
  bloodDrive,
  foodDrive,
  charityRun,
  galaDinner,
  donationDrive,
  awarenessWeek,
  volunteersNeeded,
  impactReport,
  donationAppeal,
  fundraiserStory,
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
