import { defineTemplate } from "../../types"
import { boundText, icon, pin, shape, text } from "../../tree"

/** Halloween: a square post for a late-October night, pumpkin-orange on black. */
export default defineTemplate({
  id: "halloween",
  name: "Halloween Night",
  kind: "post",
  description: "A dark square post for a Halloween party or a late-October promo",
  style: { accent: "#fb923c", accent2: "#a3e635", paper: "#140f0a", ink: "#fff7ed", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["event", "cta"],
  category: "seasonal",
  months: [10],
  tags: ["halloween", "october", "party", "spooky", "seasonal", "autumn"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "The Lantern Club", role: "Late-night events", logo: "" },
    headline: { lead: "One night.", accent: "No rules." },
    lede: "Costumes, candlelight and a live band until the small hours.",
    badge: "31 October",
    event: { title: "Halloween Night", date: "Saturday, 31 October", time: "9 pm till late", place: "The Lantern Club, Old Town" },
    cta: { title: "Come in costume", body: "Tickets at the door, or book a table.", button: "Book a table" },
  },
  tree: [
    pin(shape("halo-bg", { x: 0, y: 0, w: 1200, h: 1200 }, "rect", { fill: "var(--paper)" }), { left: true, right: true, top: true, bottom: true }),
    icon("halo-icon", { x: 72, y: 72, w: 84, h: 84 }, "sparkles", "var(--accent)"),
    boundText("halo-brand", { x: 184, y: 82, w: 600, h: 40 }, "brand.name", { size: 28, weight: 700, tracking: 0.08 }),
    text("halo-date", { x: 800, y: 78, w: 328, h: 48 }, "31 OCTOBER", { size: 30, weight: 800, tracking: 0.12, align: "right", color: "var(--accent)" }),
    boundText("halo-lead", { x: 72, y: 300, w: 1056, h: 190 }, "headline.lead", { size: 140, weight: 400, leading: 1 }),
    boundText("halo-accent", { x: 72, y: 480, w: 1056, h: 190 }, "headline.accent", { size: 140, weight: 400, italic: true, color: "var(--accent)", leading: 1 }),
    shape("halo-rule", { x: 72, y: 710, w: 240, h: 6 }, "rect", { fill: "var(--accent)" }),
    boundText("halo-lede", { x: 72, y: 760, w: 900, h: 74 }, "lede", { size: 30, leading: 1.45 }),
    boundText("halo-date-2", { x: 72, y: 880, w: 640, h: 34 }, "event.date", { size: 24, weight: 700, color: "var(--accent-2)" }),
    boundText("halo-place", { x: 72, y: 914, w: 900, h: 34 }, "event.place", { size: 24 }),
    shape("halo-cta-bg", { x: 72, y: 1000, w: 340, h: 82 }, "rect", { fill: "var(--accent)", radius: 41 }),
    boundText("halo-cta", { x: 72, y: 1020, w: 340, h: 42 }, "cta.button", { size: 28, weight: 800, align: "center", color: "var(--on-accent)" }),
    boundText("halo-web", { x: 440, y: 1022, w: 500, h: 36 }, "contact.website", { size: 24, color: "var(--accent-2)" }),
  ],
})
