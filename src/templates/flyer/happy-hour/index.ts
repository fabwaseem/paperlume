import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape, text } from "../../tree"

/** Happy Hour: side photo, headline on the right, event strip at the bottom. */
export default defineTemplate({
  id: "happy-hour",
  name: "Happy Hour",
  kind: "flyer",
  description: "A dark rooftop happy hour flyer with a side photo and event times",
  style: { accent: "#0d9488", accent2: "#5eead4", paper: "#042f2e", ink: "#ffffff", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["badge", "photo", "stats", "event", "cta", "contact"],
  category: "restaurant",
  tags: ["restaurant", "happy hour", "drinks", "rooftop", "evening"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "letter"],
  sampleContent: {
    brand: { name: "The Rooftop", role: "Rooftop bar, MM Alam Road", logo: "" },
    badge: "Every day, 5 to 7 pm",
    headline: { lead: "Happy hour,", accent: "half price." },
    stats: [{ value: "50%", label: "off mocktails and starters" }],
    lede: "Two hours, every evening, at the rooftop bar above the city lights.",
    event: { title: "Rooftop Happy Hour", date: "Monday to Sunday", time: "5 pm to 7 pm", place: "The Rooftop, MM Alam Road" },
    cta: { title: "Reserve a table", body: "Sunset tables go first, book ahead.", button: "Reserve a table" },
    contact: { website: "therooftop.pk", email: "", phone: "+92 321 3344556" },
  },
  tree: [
    photo("happy-photo", { x: 72, y: 64, w: 500, h: 880 }, "rounded"),
    boundText("happy-brand", { x: 620, y: 64, w: 508, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("happy-badge", { x: 620, y: 124, w: 508, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.1, color: "var(--accent-2)" }),
    boundText("happy-lead", { x: 620, y: 184, w: 508, h: 240 }, "headline.lead", { size: 84, weight: 800 }),
    boundText("happy-accent", { x: 620, y: 424, w: 508, h: 120 }, "headline.accent", { size: 84, weight: 800, color: "var(--accent-2)" }),
    boundText("happy-stat", { x: 620, y: 580, w: 300, h: 90 }, "stats.0.value", { size: 72, weight: 800, color: "var(--accent-2)" }),
    boundText("happy-stat-l", { x: 620, y: 670, w: 508, h: 40 }, "stats.0.label", { size: 26 }),
    boundText("happy-lede", { x: 620, y: 730, w: 508, h: 110 }, "lede", { size: 26, leading: 1.4 }),
    divider("happy-rule", 72, 1000, 1056),
    boundText("happy-event", { x: 72, y: 1040, w: 1056, h: 44 }, "event.title", { size: 32, weight: 700 }),
    boundText("happy-date", { x: 72, y: 1094, w: 350, h: 40 }, "event.date", { size: 28 }),
    boundText("happy-time", { x: 440, y: 1094, w: 300, h: 40 }, "event.time", { size: 28 }),
    boundText("happy-place", { x: 760, y: 1094, w: 368, h: 40 }, "event.place", { size: 28 }),
    text("happy-note", { x: 72, y: 1160, w: 1056, h: 40 }, "Mint margaritas, loaded fries, and sunset views.", { size: 26 }),
    pin(shape("happy-cta-bg", { x: 72, y: 1330, w: 340, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("happy-cta", { x: 72, y: 1352, w: 340, h: 44 }, "cta.button", { size: 30, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("happy-phone", { x: 450, y: 1352, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
