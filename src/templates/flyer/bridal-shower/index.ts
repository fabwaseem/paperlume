import { defineTemplate } from "../../types"
import { boundText, divider, icon, photo, pin, shape, text } from "../../tree"

/** Bridal Shower: side photo, blush palette, gift list on the left. */
export default defineTemplate({
  id: "bridal-shower",
  name: "Bridal Shower",
  kind: "flyer",
  description: "A blush bridal shower flyer with a side photo and a gift list",
  style: { accent: "#be185d", accent2: "#fbcfe8", paper: "#fdf2f8", ink: "#3f1d2c", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "badge", "areas", "event", "cta", "contact"],
  category: "wedding",
  tags: ["wedding", "bridal shower", "bride", "party", "gifts"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "ig-34"],
  sampleContent: {
    brand: { name: "Team Bride", role: "Bridal shower", logo: "" },
    headline: { lead: "Showering Sara", accent: "with love" },
    lede: "Tea, cake and gifts for the bride to be.",
    event: { title: "Bridal shower", date: "Sunday, 7 December 2026", time: "Tea at 4 pm", place: "The Rosewood Cafe, Gulberg" },
    areasTitle: "What to bring",
    areas: [
      {
        title: "Gifts",
        icon: "heart",
        items: [
          { name: "A recipe card", body: "Your favourite recipe, handwritten." },
          { name: "Something blue", body: "A small blue gift for the bride." },
        ],
      },
    ],
    cta: { title: "Join the shower", body: "RSVP by 1 December.", button: "RSVP to Hina" },
    contact: { website: "", email: "", phone: "+92 300 5552468" },
  },
  tree: [
    photo("bridal-shower-photo", { x: 660, y: 0, w: 540, h: 1500 }),
    boundText("bridal-shower-brand", { x: 72, y: 80, w: 520, h: 42 }, "brand.name", { size: 30, weight: 800 }),
    text("bridal-shower-badge", { x: 72, y: 140, w: 520, h: 36 }, "BRIDAL SHOWER", { size: 24, weight: 700, tracking: 0.2, color: "var(--accent)" }),
    boundText("bridal-shower-lead", { x: 72, y: 200, w: 520, h: 202 }, "headline.lead", { size: 72, weight: 800 }),
    boundText("bridal-shower-accent", { x: 72, y: 420, w: 520, h: 90 }, "headline.accent", { size: 64, weight: 400, italic: true, color: "var(--accent)" }),
    boundText("bridal-shower-lede", { x: 72, y: 540, w: 520, h: 84 }, "lede", { size: 28 }),
    divider("bridal-shower-rule", 72, 660, 520),
    boundText("bridal-shower-date", { x: 72, y: 700, w: 520, h: 42 }, "event.date", { size: 30, weight: 700 }),
    boundText("bridal-shower-time", { x: 72, y: 744, w: 520, h: 40 }, "event.time", { size: 28 }),
    boundText("bridal-shower-place", { x: 72, y: 788, w: 520, h: 40 }, "event.place", { size: 28 }),
    boundText("bridal-shower-areas-title", { x: 72, y: 880, w: 520, h: 44 }, "areasTitle", { size: 30, weight: 700 }),
    boundText("bridal-shower-sec-0", { x: 72, y: 934, w: 520, h: 42 }, "areas.0.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("bridal-shower-s0-i0", { x: 72, y: 980, w: 520, h: 40 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("bridal-shower-s0-i0b", { x: 72, y: 1020, w: 520, h: 40 }, "areas.0.items.0.body", { size: 24 }),
    boundText("bridal-shower-s0-i1", { x: 72, y: 1068, w: 520, h: 40 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("bridal-shower-s0-i1b", { x: 72, y: 1108, w: 520, h: 40 }, "areas.0.items.1.body", { size: 24 }),
    pin(shape("bridal-shower-cta-bg", { x: 72, y: 1210, w: 320, h: 76 }, "rect", { fill: "var(--accent)", radius: 38 }), { left: true, bottom: true }),
    pin(boundText("bridal-shower-cta", { x: 72, y: 1228, w: 320, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("bridal-shower-phone", { x: 72, y: 1320, w: 520, h: 40 }, "contact.phone", { size: 26 }), { left: true, bottom: true }),
    icon("bridal-shower-heart", { x: 72, y: 1400, w: 44, h: 44 }, "heart"),
  ],
})
