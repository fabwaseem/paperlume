import { defineTemplate } from "../../types"
import { boundText, icon, pin, shape, text } from "../../tree"

/** New Year: a story for 31 December and 1 January, gold on deep blue. */
export default defineTemplate({
  id: "new-year",
  name: "New Year",
  kind: "story",
  description: "A gold-on-blue story for New Year's Eve and the first day of the year",
  style: { accent: "#facc15", accent2: "#fef3c7", paper: "#0b1026", ink: "#f8fafc", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["event", "cta"],
  category: "seasonal",
  months: [12, 1],
  tags: ["new year", "december", "january", "party", "celebration", "seasonal"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "The Rooftop", role: "Dinner & skyline", logo: "" },
    headline: { lead: "Goodbye", accent: "2026." },
    lede: "Dinner, a live band and the first skyline of the year.",
    badge: "31 December",
    event: { title: "New Year's Eve", date: "31 December", time: "8 pm till 1 am", place: "The Rooftop, 12th floor" },
    cta: { title: "Book the night", body: "A four-course menu and a glass at midnight.", button: "Reserve a table" },
  },
  tree: [
    icon("ny-icon", { x: 72, y: 220, w: 88, h: 88 }, "sparkles", "var(--accent)"),
    boundText("ny-brand", { x: 180, y: 246, w: 700, h: 40 }, "brand.name", { size: 30, weight: 700, tracking: 0.08 }),
    text("ny-kicker", { x: 72, y: 560, w: 700, h: 42 }, "NEW YEAR'S EVE", { size: 28, weight: 800, tracking: 0.2, color: "var(--accent)" }),
    boundText("ny-lead", { x: 72, y: 630, w: 1056, h: 220 }, "headline.lead", { size: 150, weight: 400, leading: 1 }),
    boundText("ny-accent", { x: 72, y: 840, w: 1056, h: 220 }, "headline.accent", { size: 150, weight: 400, italic: true, color: "var(--accent)", leading: 1 }),
    shape("ny-rule", { x: 72, y: 1140, w: 300, h: 4 }, "rect", { fill: "var(--accent)" }),
    boundText("ny-lede", { x: 72, y: 1190, w: 900, h: 80 }, "lede", { size: 32, leading: 1.45 }),
    boundText("ny-date", { x: 72, y: 1340, w: 900, h: 40 }, "event.date", { size: 28, weight: 700, color: "var(--accent-2)" }),
    boundText("ny-place", { x: 72, y: 1384, w: 900, h: 36 }, "event.place", { size: 26, color: "var(--accent-2)" }),
    pin(shape("ny-cta-bg", { x: 72, y: 1780, w: 440, h: 100 }, "rect", { fill: "var(--accent)", radius: 50 }), { left: true, bottom: true }),
    pin(boundText("ny-cta", { x: 72, y: 1806, w: 440, h: 48 }, "cta.button", { size: 34, weight: 800, align: "center", color: "var(--on-accent)" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("ny-web", { x: 560, y: 1810, w: 500, h: 40 }, "contact.website", { size: 28, color: "var(--accent-2)" }), { left: true, bottom: true }),
  ],
})
