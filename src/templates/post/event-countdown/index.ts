import { defineTemplate } from "../../types"
import { boundText, divider, pin, qr, shape, text } from "../../tree"

/** Event Countdown: no photo, just the countdown numbers, details and a QR. */
export default defineTemplate({
  id: "event-countdown",
  name: "Event Countdown",
  kind: "post",
  description: "A countdown post with big numbers, festival details and a QR code",
  style: { accent: "#7c2d12", accent2: "#fed7aa", paper: "#fff7ed", ink: "#431407", headingFont: "archivo", bodyFont: "inter" },
  sections: ["badge", "stats", "event", "qr", "cta", "contact"],
  category: "events",
  tags: ["events", "countdown", "festival", "tickets", "coming soon"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Lahore Lit Fest", role: "Literary festival, Alhamra", logo: "" },
    headline: { lead: "Only 9 days", accent: "to go." },
    badge: "Lahore Lit Fest · 2026",
    stats: [
      { value: "09", label: "days to go" },
      { value: "24", label: "sessions" },
      { value: "18", label: "authors" },
    ],
    event: { title: "Lahore Literary Festival", date: "27 February to 1 March", time: "10 am to 9 pm daily", place: "Alhamra Arts Centre, Mall Road" },
    cta: { title: "Get your pass", body: "Day passes from PKR 500.", button: "Get a pass" },
    contact: { website: "lahorelitfest.pk", email: "", phone: "+92 300 1212121" },
  },
  tree: [
    boundText("count-brand", { x: 72, y: 64, w: 1056, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("count-badge", { x: 72, y: 130, w: 1056, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("count-lead", { x: 72, y: 200, w: 1056, h: 130 }, "headline.lead", { size: 96, weight: 800 }),
    boundText("count-accent", { x: 72, y: 330, w: 1056, h: 130 }, "headline.accent", { size: 96, weight: 800, color: "var(--accent)" }),
    boundText("count-s0", { x: 72, y: 500, w: 320, h: 120 }, "stats.0.value", { size: 96, weight: 800, color: "var(--accent)" }),
    boundText("count-s0l", { x: 72, y: 620, w: 320, h: 40 }, "stats.0.label", { size: 28 }),
    boundText("count-s1", { x: 440, y: 500, w: 320, h: 120 }, "stats.1.value", { size: 96, weight: 800, color: "var(--accent)" }),
    boundText("count-s1l", { x: 440, y: 620, w: 320, h: 40 }, "stats.1.label", { size: 28 }),
    boundText("count-s2", { x: 808, y: 500, w: 320, h: 120 }, "stats.2.value", { size: 96, weight: 800, color: "var(--accent)" }),
    boundText("count-s2l", { x: 808, y: 620, w: 320, h: 40 }, "stats.2.label", { size: 28 }),
    divider("count-rule", 72, 690, 1056),
    boundText("count-event", { x: 72, y: 730, w: 1056, h: 44 }, "event.title", { size: 32, weight: 700 }),
    boundText("count-date", { x: 72, y: 782, w: 1056, h: 40 }, "event.date", { size: 28 }),
    boundText("count-time", { x: 72, y: 824, w: 1056, h: 40 }, "event.time", { size: 28 }),
    boundText("count-place", { x: 72, y: 866, w: 1056, h: 40 }, "event.place", { size: 28 }),
    pin(shape("count-cta-bg", { x: 72, y: 940, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("count-cta", { x: 72, y: 960, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("count-web", { x: 430, y: 960, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
    qr("count-qr", { x: 72, y: 1060, w: 120, h: 120 }),
    text("count-qr-label", { x: 210, y: 1100, w: 500, h: 40 }, "Scan for the full programme", { size: 26, weight: 700 }),
  ],
})
