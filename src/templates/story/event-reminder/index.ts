import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape } from "../../tree"

/** Event Reminder: a tall story, photo up top, tonight's details below. */
export default defineTemplate({
  id: "event-reminder",
  name: "Event Reminder",
  kind: "story",
  description: "A story reminder for tonight's open mic with details and sign-up",
  style: { accent: "#0369a1", accent2: "#bae6fd", paper: "#f0f9ff", ink: "#082f49", headingFont: "space-grotesk", bodyFont: "inter" },
  sections: ["badge", "photo", "event", "cta", "contact"],
  category: "events",
  tags: ["events", "reminder", "tonight", "open mic", "story"],
  addedAt: "2026-12-13",
  formats: ["ig-story", "phone"],
  sampleContent: {
    brand: { name: "The Backroom", role: "Comedy club, Lahore", logo: "" },
    headline: { lead: "Tonight's", accent: "the night." },
    badge: "Tonight · 7 pm",
    event: { title: "Open Mic Night", date: "Friday, 20 February", time: "7 to 10 pm", place: "The Backroom, MM Alam Road" },
    lede: "Ten slots, first come first served. Bring your best five minutes.",
    cta: { title: "Grab a slot", body: "Sign up at the door from 6:30 pm.", button: "Grab a slot" },
    contact: { website: "backroom.pk", email: "", phone: "+92 321 5550142" },
  },
  tree: [
    photo("eventrem-photo", { x: 0, y: 0, w: 1200, h: 1100 }),
    boundText("eventrem-brand", { x: 72, y: 1140, w: 1056, h: 48 }, "brand.name", { size: 40, weight: 800 }),
    boundText("eventrem-badge", { x: 72, y: 1200, w: 1056, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("eventrem-lead", { x: 72, y: 1260, w: 1056, h: 140 }, "headline.lead", { size: 100, weight: 800 }),
    boundText("eventrem-accent", { x: 72, y: 1400, w: 1056, h: 140 }, "headline.accent", { size: 100, weight: 800, color: "var(--accent)" }),
    boundText("eventrem-event", { x: 72, y: 1580, w: 1056, h: 50 }, "event.title", { size: 36, weight: 700 }),
    boundText("eventrem-date", { x: 72, y: 1640, w: 1056, h: 44 }, "event.date", { size: 30 }),
    boundText("eventrem-time", { x: 72, y: 1690, w: 1056, h: 44 }, "event.time", { size: 30 }),
    boundText("eventrem-place", { x: 72, y: 1740, w: 1056, h: 44 }, "event.place", { size: 30 }),
    divider("eventrem-rule", 72, 1830, 1056),
    boundText("eventrem-lede", { x: 72, y: 1870, w: 1056, h: 90 }, "lede", { size: 30, leading: 1.4 }),
    pin(shape("eventrem-cta-bg", { x: 72, y: 2000, w: 380, h: 90 }, "rect", { fill: "var(--accent)", radius: 45 }), { left: true, bottom: true }),
    pin(boundText("eventrem-cta", { x: 72, y: 2022, w: 380, h: 48 }, "cta.button", { size: 34, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("eventrem-phone", { x: 490, y: 2022, w: 500, h: 48 }, "contact.phone", { size: 30 }), { left: true, bottom: true }),
  ],
})
