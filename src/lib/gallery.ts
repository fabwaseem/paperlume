/**
 * The public gallery and SEO pages (Stage 9, Growth): one page per
 * use case, "free gym flyer maker" and friends, each opening the
 * right templates in the editor. The pages are static, carry their
 * own titles and descriptions, and are listed in the sitemap, so a
 * search engine can find them without running the app.
 */

import { TEMPLATES } from "@/templates/registry"

export type UseCase = {
  slug: string
  /** The page title, as a person would search for it. */
  title: string
  heading: string
  blurb: string
  templateIds: string[]
}

export const USE_CASES: UseCase[] = [
  {
    slug: "gym-flyer",
    title: "Free gym flyer maker",
    heading: "Gym flyers that fill classes",
    blurb: "Class schedules, trial offers and challenge posts for gyms and trainers. Pick a template, change the words, export print-ready or post it straight away.",
    templateIds: ["gym-offer", "class-schedule", "spin-class", "yoga-class"],
  },
  {
    slug: "restaurant-menu",
    title: "Free restaurant menu maker",
    heading: "Menus and specials for restaurants and cafes",
    blurb: "Menus, daily specials and opening nights, designed like a studio made them. Print at A4 or A5 with bleed and crop marks, or share a link.",
    templateIds: ["menu", "bistro", "daily-special", "brunch-menu"],
  },
  {
    slug: "wedding-invitation",
    title: "Free wedding invitation maker",
    heading: "Wedding invitations and save-the-dates",
    blurb: "Invitations, save-the-dates and party cards that match. Edit every word and colour, then print or send a link.",
    templateIds: ["wedding", "invitation", "save-date", "party"],
  },
  {
    slug: "business-card",
    title: "Free business card maker",
    heading: "Business cards, print-ready",
    blurb: "Front and back, at the exact print size with bleed and crop marks. No watermark, no account, unlimited exports.",
    templateIds: ["business-card", "name-badge", "price-tag"],
  },
  {
    slug: "instagram-post",
    title: "Free Instagram post maker",
    heading: "Instagram posts that stop the scroll",
    blurb: "Feed posts in every shape Instagram takes, with platform previews before you post and a scheduling queue when you are ready.",
    templateIds: ["feature", "daily-special", "new-arrival", "discount-code"],
  },
  {
    slug: "story",
    title: "Free story maker",
    heading: "Stories and reel covers, full-screen",
    blurb: "Vertical designs with the story interface overlay previewed, so no word hides under the reply box.",
    templateIds: ["story-intro", "new-video", "party", "todays-special"],
  },
  {
    slug: "sale-flyer",
    title: "Free sale flyer maker",
    heading: "Sale flyers and offer posters",
    blurb: "Clearance, flash sales and seasonal offers, sized for print and feed alike.",
    templateIds: ["sale", "clearance-sale", "flash-sale", "black-friday"],
  },
  {
    slug: "real-estate-flyer",
    title: "Free real estate flyer maker",
    heading: "Property flyers and open-house cards",
    blurb: "Just listed, just sold and open-house designs for agents, with room for photos, prices and viewing times.",
    templateIds: ["open-house", "just-listed", "just-sold", "luxury-listing"],
  },
  {
    slug: "event-poster",
    title: "Free event poster maker",
    heading: "Event posters people notice",
    blurb: "Concerts, markets, classes and community events. Print A3 or A2, or post the same design to every platform.",
    templateIds: ["concert", "event", "farmers-market", "webinar-invite"],
  },
  {
    slug: "logo",
    title: "Free logo maker",
    heading: "A simple logo with your name",
    blurb: "A clean mark and wordmark you can export as PNG, SVG or PDF and use everywhere.",
    templateIds: ["logo-mark"],
  },
  {
    slug: "certificate",
    title: "Free certificate maker",
    heading: "Certificates for courses and awards",
    blurb: "Landscape certificates with names filled in one by one, or hundreds at once from a spreadsheet with bulk create.",
    templateIds: ["certificate"],
  },
  {
    slug: "linkedin-banner",
    title: "Free LinkedIn banner maker",
    heading: "LinkedIn and channel banners",
    blurb: "Wide banners at the exact sizes LinkedIn, YouTube and email headers ask for.",
    templateIds: ["linkedin", "channel", "wide-banner", "email-header"],
  },
].filter((u) => u.templateIds.every((id) => TEMPLATES.some((t) => t.id === id)))

export const findUseCase = (slug: string): UseCase | undefined => USE_CASES.find((u) => u.slug === slug)

/** The editor address that opens a fresh design from a template. */
export const editorLink = (templateId: string) => `/?template=${encodeURIComponent(templateId)}`
