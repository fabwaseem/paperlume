import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Ticket Sale: photo top, the price in huge type, then the night itself. */
export default defineTemplate({
  id: "ticket-sale",
  name: "Ticket Sale",
  kind: "post",
  description: "A ticket sale post led by the early bird price and the night",
  style: { accent: "#9d174d", accent2: "#fbcfe8", paper: "#fff1f2", ink: "#500724", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "stats", "cta", "contact"],
  category: "events",
  tags: ["events", "tickets", "sale", "music", "concert"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-34"],
  sampleContent: {
    brand: { name: "Rooftop Sessions", role: "Live music, Lahore", logo: "" },
    headline: { lead: "Rooftop Qawwali", accent: "under the stars." },
    stats: [{ value: "PKR 2,500", label: "early bird, until 15 February" }],
    lede: "One night of qawwali on a rooftop in the old city.",
    cta: { title: "Buy tickets", body: "Early bird ends 15 February.", button: "Buy tickets" },
    contact: { website: "rooftopsessions.pk", email: "", phone: "+92 345 9988776" },
  },
  tree: [
    photo("ticket-photo", { x: 72, y: 72, w: 1056, h: 420 }, "rounded"),
    boundText("ticket-brand", { x: 72, y: 530, w: 1056, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("ticket-stat", { x: 72, y: 590, w: 1056, h: 140 }, "stats.0.value", { size: 110, weight: 800, color: "var(--accent)" }),
    boundText("ticket-stat-l", { x: 72, y: 730, w: 1056, h: 44 }, "stats.0.label", { size: 30 }),
    boundText("ticket-lead", { x: 72, y: 800, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("ticket-accent", { x: 72, y: 910, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("ticket-lede", { x: 72, y: 1040, w: 1056, h: 50 }, "lede", { size: 28 }),
    pin(shape("ticket-cta-bg", { x: 72, y: 1105, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("ticket-cta", { x: 72, y: 1125, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("ticket-web", { x: 420, y: 1125, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
