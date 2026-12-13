import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape, text } from "../../tree"

/** Valentine's Day: a rose-red flyer for a dinner for two. */
export default defineTemplate({
  id: "valentines",
  name: "Valentine's Day",
  kind: "flyer",
  description: "A rose-red flyer for a Valentine's dinner for two",
  style: { accent: "#e11d48", accent2: "#fbbf24", paper: "#fdf0f3", ink: "#3f0d1e", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "areas", "cta", "contact"],
  category: "seasonal",
  months: [2],
  tags: ["valentines", "valentine's day", "february", "romance", "dinner", "seasonal"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a5"],
  sampleContent: {
    brand: { name: "Rosewater Table", role: "Cafe and grill, Gulberg", logo: "" },
    headline: { lead: "Love, served", accent: "two plates." },
    lede: "Candlelit dinner for two, roses on the table and dessert on the house.",
    areasTitle: "The Valentine's menu",
    areas: [
      {
        title: "For two",
        icon: "heart",
        items: [
          { name: "Shared mezze", body: "Grilled prawns, saffron rice and warm flatbread." },
          { name: "Ember chicken", body: "Charcoal-grilled chicken with garlic butter." },
        ],
      },
      {
        title: "Sweet finish",
        icon: "star",
        items: [
          { name: "Rose kulfi", body: "Rose and pistachio kulfi, served with falooda." },
          { name: "Chocolate fondant", body: "Warm fondant with vanilla ice cream, for two." },
        ],
      },
    ],
    cta: { title: "Book a table for two", body: "Roses on every table on 14 February.", button: "Book a table" },
    contact: { website: "rosewater.pk", email: "", phone: "+92 300 4567890" },
  },
  tree: [
    boundText("valentines-brand", { x: 72, y: 56, w: 700, h: 44 }, "brand.name", { size: 30, weight: 700 }),
    text("valentines-date", { x: 820, y: 64, w: 308, h: 36 }, "14 FEBRUARY", { size: 24, tracking: 0.14, align: "right", color: "var(--accent)" }),
    divider("valentines-rule", 72, 120, 1056),
    boundText("valentines-lead", { x: 72, y: 150, w: 1056, h: 112 }, "headline.lead", { size: 80, weight: 800 }),
    boundText("valentines-accent", { x: 72, y: 262, w: 1056, h: 112 }, "headline.accent", { size: 80, weight: 800, italic: true, color: "var(--accent)" }),
    photo("valentines-photo", { x: 72, y: 400, w: 1056, h: 420 }, "rounded"),
    boundText("valentines-lede", { x: 72, y: 850, w: 1056, h: 80 }, "lede", { size: 28, leading: 1.45 }),
    boundText("valentines-menu", { x: 72, y: 960, w: 1056, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("valentines-sec-0", { x: 72, y: 1016, w: 500, h: 40 }, "areas.0.title", { size: 28, weight: 700 }),
    boundText("valentines-s0-i0", { x: 72, y: 1060, w: 500, h: 36 }, "areas.0.items.0.name", { size: 26, weight: 700 }),
    boundText("valentines-s0-i0b", { x: 72, y: 1096, w: 500, h: 72 }, "areas.0.items.0.body", { size: 22 }),
    boundText("valentines-s0-i1", { x: 72, y: 1176, w: 500, h: 36 }, "areas.0.items.1.name", { size: 26, weight: 700 }),
    boundText("valentines-s0-i1b", { x: 72, y: 1212, w: 500, h: 72 }, "areas.0.items.1.body", { size: 22 }),
    boundText("valentines-sec-1", { x: 640, y: 1016, w: 488, h: 40 }, "areas.1.title", { size: 28, weight: 700 }),
    boundText("valentines-s1-i0", { x: 640, y: 1060, w: 488, h: 36 }, "areas.1.items.0.name", { size: 26, weight: 700 }),
    boundText("valentines-s1-i0b", { x: 640, y: 1096, w: 488, h: 72 }, "areas.1.items.0.body", { size: 22 }),
    boundText("valentines-s1-i1", { x: 640, y: 1176, w: 488, h: 36 }, "areas.1.items.1.name", { size: 26, weight: 700 }),
    boundText("valentines-s1-i1b", { x: 640, y: 1212, w: 488, h: 72 }, "areas.1.items.1.body", { size: 22 }),
    pin(shape("valentines-cta-bg", { x: 72, y: 1330, w: 320, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("valentines-cta", { x: 72, y: 1352, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("valentines-phone", { x: 420, y: 1352, w: 500, h: 44 }, "contact.phone", { size: 26 }), { left: true, bottom: true }),
  ],
})
