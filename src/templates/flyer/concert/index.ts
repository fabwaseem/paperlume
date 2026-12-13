import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Concert Night: a dark flyer for a live show. */
export default defineTemplate({
  id: "concert",
  name: "Concert Night",
  kind: "flyer",
  description: "A dark, loud flyer for a live music night",
  style: { accent: "#a78bfa", accent2: "#22d3ee", paper: "#0b0b14", ink: "#ffffff", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "event", "cta", "contact"],
  category: "events",
  tags: ["events", "concert", "music", "live", "gig"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Neon Nights", role: "Live music, Lahore", logo: "" },
    headline: { lead: "One night.", accent: "Three stages." },
    event: { title: "Neon Nights Live", date: "Friday, 19 Dec", time: "Doors 7 pm", place: "Alhamra Arts Council" },
    lede: "Doors open 7 pm. Under 18s with an adult.",
    cta: { title: "Get tickets", body: "Early bird until Thursday.", button: "Get tickets" },
    contact: { website: "neonnights.pk", email: "", phone: "+92 300 2223344" },
  },
  tree: [
    text("concert-live", { x: 72, y: 72, w: 200, h: 48 }, "LIVE", { size: 32, weight: 800, tracking: 0.2, color: "var(--accent-2)" }),
    boundText("concert-date", { x: 700, y: 80, w: 428, h: 40 }, "event.date", { size: 28, align: "right" }),
    boundText("concert-lead", { x: 72, y: 160, w: 1056, h: 130 }, "headline.lead", { size: 110, weight: 800 }),
    boundText("concert-accent", { x: 72, y: 290, w: 1056, h: 130 }, "headline.accent", { size: 110, weight: 800, color: "var(--accent)" }),
    photo("concert-photo", { x: 72, y: 460, w: 1056, h: 520 }, "rounded"),
    boundText("concert-title", { x: 72, y: 1020, w: 1056, h: 50 }, "event.title", { size: 36, weight: 700 }),
    boundText("concert-date2", { x: 72, y: 1080, w: 350, h: 40 }, "event.date", { size: 28 }),
    boundText("concert-time", { x: 440, y: 1080, w: 300, h: 40 }, "event.time", { size: 28 }),
    boundText("concert-place", { x: 760, y: 1080, w: 368, h: 40 }, "event.place", { size: 28 }),
    boundText("concert-lede", { x: 72, y: 1140, w: 1056, h: 90 }, "lede", { size: 30 }),
    pin(shape("concert-cta-bg", { x: 72, y: 1300, w: 320, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("concert-cta", { x: 72, y: 1322, w: 320, h: 44 }, "cta.button", { size: 32, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("concert-web", { x: 430, y: 1322, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
