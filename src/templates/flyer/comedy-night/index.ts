import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Comedy Night: dark flyer, big type, event details, photo and proof stats. */
export default defineTemplate({
  id: "comedy-night",
  name: "Comedy Night",
  kind: "flyer",
  description: "A dark comedy night flyer with event details and show stats",
  style: { accent: "#f59e0b", accent2: "#fde68a", paper: "#1c1917", ink: "#fafaf9", headingFont: "bricolage", bodyFont: "inter" },
  sections: ["badge", "event", "stats", "photo", "cta", "contact"],
  category: "events",
  tags: ["events", "comedy", "night", "standup", "show"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a4"],
  sampleContent: {
    brand: { name: "The Backroom", role: "Comedy club, Lahore", logo: "" },
    headline: { lead: "Laugh till", accent: "it hurts." },
    badge: "Friday · 8 pm · Tickets PKR 1,500",
    lede: "Five of Lahore's sharpest comics, one stage, zero filters.",
    event: { title: "Comedy Night at The Backroom", date: "Friday, 20 February", time: "Doors 7:30 pm, show 8 pm", place: "The Backroom, MM Alam Road" },
    stats: [
      { value: "5", label: "comedians" },
      { value: "90", label: "minutes of laughs" },
      { value: "150", label: "seats only" },
    ],
    cta: { title: "Book your seat", body: "Seats go fast on Fridays.", button: "Book a seat" },
    contact: { website: "backroom.pk", email: "", phone: "+92 321 5550142" },
  },
  tree: [
    boundText("comedy-brand", { x: 72, y: 64, w: 1056, h: 48 }, "brand.name", { size: 38, weight: 800 }),
    boundText("comedy-badge", { x: 72, y: 128, w: 1056, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "var(--accent-2)" }),
    boundText("comedy-lead", { x: 72, y: 200, w: 1056, h: 140 }, "headline.lead", { size: 96, weight: 800 }),
    boundText("comedy-accent", { x: 72, y: 340, w: 1056, h: 140 }, "headline.accent", { size: 96, weight: 800, color: "var(--accent)" }),
    boundText("comedy-lede", { x: 72, y: 500, w: 1056, h: 50 }, "lede", { size: 30 }),
    boundText("comedy-event", { x: 72, y: 580, w: 1056, h: 44 }, "event.title", { size: 32, weight: 700 }),
    boundText("comedy-date", { x: 72, y: 630, w: 1056, h: 40 }, "event.date", { size: 28 }),
    boundText("comedy-time", { x: 72, y: 672, w: 1056, h: 40 }, "event.time", { size: 28 }),
    boundText("comedy-place", { x: 72, y: 714, w: 1056, h: 40 }, "event.place", { size: 28 }),
    photo("comedy-photo", { x: 72, y: 790, w: 1056, h: 420 }, "rounded"),
    boundText("comedy-s0", { x: 72, y: 1240, w: 320, h: 70 }, "stats.0.value", { size: 52, weight: 800, color: "var(--accent)" }),
    boundText("comedy-s0l", { x: 72, y: 1310, w: 320, h: 36 }, "stats.0.label", { size: 28 }),
    boundText("comedy-s1", { x: 440, y: 1240, w: 320, h: 70 }, "stats.1.value", { size: 52, weight: 800, color: "var(--accent)" }),
    boundText("comedy-s1l", { x: 440, y: 1310, w: 320, h: 36 }, "stats.1.label", { size: 28 }),
    boundText("comedy-s2", { x: 808, y: 1240, w: 320, h: 70 }, "stats.2.value", { size: 52, weight: 800, color: "var(--accent)" }),
    boundText("comedy-s2l", { x: 808, y: 1310, w: 320, h: 36 }, "stats.2.label", { size: 28 }),
    pin(shape("comedy-cta-bg", { x: 72, y: 1390, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("comedy-cta", { x: 72, y: 1410, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("comedy-web", { x: 430, y: 1410, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
