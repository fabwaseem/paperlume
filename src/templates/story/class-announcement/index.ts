import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape } from "../../tree"

/** Class Announcement: a tall story with the new time, a photo, and the room. */
export default defineTemplate({
  id: "class-announcement",
  name: "Class Announcement",
  kind: "story",
  description: "A class announcement story with the new time, place and what to bring",
  style: { accent: "#2563eb", accent2: "#93c5fd", paper: "#f6f9ff", ink: "#0a1226", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["badge", "photo", "event", "statement", "cta", "contact"],
  category: "education",
  tags: ["announcement", "class", "timetable", "school", "maths"],
  addedAt: "2026-12-13",
  formats: ["ig-story", "phone"],
  sampleContent: {
    brand: { name: "Bright Minds Academy", role: "After-school learning, Lahore", logo: "" },
    headline: { lead: "Morning batch", accent: "moves to 9 am." },
    lede: "From Monday, all Grade 9 maths classes start an hour later.",
    badge: "New timetable",
    event: { title: "Grade 9 Maths, morning batch", date: "From Monday 15 June", time: "9 am to 11 am", place: "Room 4, Main Campus" },
    statement: { lead: "Bring your geometry box", accent: "and last week's worksheet." },
    cta: { title: "Got it", body: "Tell your classmates about the change.", button: "Got it" },
    contact: { website: "brightminds.pk", email: "", phone: "+92 300 2345678" },
  },
  tree: [
    boundText("class-announcement-brand", { x: 72, y: 80, w: 800, h: 48 }, "brand.name", { size: 40, weight: 800 }),
    boundText("class-announcement-badge", { x: 72, y: 150, w: 900, h: 44 }, "badge", { size: 28, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("class-announcement-lead", { x: 72, y: 230, w: 1056, h: 150 }, "headline.lead", { size: 104, weight: 800 }),
    boundText("class-announcement-accent", { x: 72, y: 380, w: 1056, h: 150 }, "headline.accent", { size: 104, weight: 800, color: "var(--accent)" }),
    boundText("class-announcement-lede", { x: 72, y: 550, w: 1000, h: 100 }, "lede", { size: 30, leading: 1.4 }),
    photo("class-announcement-photo", { x: 72, y: 690, w: 1056, h: 700 }, "rounded"),
    boundText("class-announcement-event", { x: 72, y: 1440, w: 1056, h: 48 }, "event.title", { size: 34, weight: 700 }),
    boundText("class-announcement-date", { x: 72, y: 1500, w: 500, h: 44 }, "event.date", { size: 28 }),
    boundText("class-announcement-time", { x: 600, y: 1500, w: 528, h: 44 }, "event.time", { size: 28 }),
    boundText("class-announcement-place", { x: 72, y: 1550, w: 1056, h: 44 }, "event.place", { size: 28 }),
    divider("class-announcement-rule", 72, 1650, 1056),
    boundText("class-announcement-st-lead", { x: 72, y: 1700, w: 1056, h: 70 }, "statement.lead", { size: 36 }),
    boundText("class-announcement-st-accent", { x: 72, y: 1770, w: 1056, h: 70 }, "statement.accent", { size: 36, color: "var(--accent)" }),
    pin(shape("class-announcement-cta-bg", { x: 72, y: 1960, w: 400, h: 90 }, "rect", { fill: "var(--accent)", radius: 45 }), { left: true, bottom: true }),
    pin(boundText("class-announcement-cta", { x: 72, y: 1982, w: 400, h: 48 }, "cta.button", { size: 34, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("class-announcement-phone", { x: 510, y: 1982, w: 500, h: 48 }, "contact.phone", { size: 30 }), { left: true, bottom: true }),
  ],
})
