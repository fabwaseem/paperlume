import { defineTemplate } from "../../types"
import { boundText, icon, photo, pin, shape, text } from "../../tree"

/** Ramadan: a deep-green flyer with the iftar photo down the right side. */
export default defineTemplate({
  id: "ramadan",
  name: "Ramadan",
  kind: "flyer",
  description: "A deep-green Ramadan flyer for iftar tables and family specials",
  style: { accent: "#d4a017", accent2: "#fde68a", paper: "#0b3d2e", ink: "#fefce8", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "stats", "areas", "cta", "contact"],
  category: "seasonal",
  months: [2, 3],
  tags: ["ramadan", "iftar", "fasting", "family", "dinner", "seasonal"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "ig-34"],
  sampleContent: {
    brand: { name: "Dastarkhwan House", role: "Family restaurant, Lahore", logo: "" },
    headline: { lead: "Iftar, together", accent: "at sunset." },
    lede: "Dates, rooh afza and a table full of family favourites, served from Maghrib till late.",
    badge: "Ramadan 1447",
    stats: [
      { value: "30", label: "nights of iftar" },
      { value: "7", label: "pm till late" },
    ],
    areasTitle: "Iftar specials",
    areas: [
      {
        title: "From the grill",
        icon: "star",
        items: [
          { name: "Seekh kebab platter", body: "Charcoal seekh kebabs, naan and mint chutney." },
          { name: "Chicken karahi", body: "Slow-cooked karahi with green chillies and ginger." },
        ],
      },
      {
        title: "Sweet endings",
        icon: "heart",
        items: [
          { name: "Dates and kheer", body: "Medjool dates with chilled kheer and pistachio." },
          { name: "Rooh afza sharbat", body: "The classic iftar cooler, served ice cold." },
        ],
      },
    ],
    cta: { title: "Book your iftar table", body: "Family tables from Maghrib every evening.", button: "Book iftar" },
    contact: { website: "dastarkhwan.pk", email: "", phone: "+92 321 9876543" },
  },
  tree: [
    pin(shape("ramadan-bg", { x: 0, y: 0, w: 1200, h: 1500 }, "rect", { fill: "var(--paper)" }), { left: true, right: true, top: true, bottom: true }),
    icon("ramadan-icon", { x: 72, y: 64, w: 64, h: 64 }, "star", "var(--accent-2)"),
    boundText("ramadan-brand", { x: 160, y: 72, w: 600, h: 44 }, "brand.name", { size: 30, weight: 700 }),
    text("ramadan-date", { x: 800, y: 72, w: 328, h: 40 }, "RAMADAN 1447", { size: 26, weight: 800, tracking: 0.12, align: "right", color: "var(--accent-2)" }),
    boundText("ramadan-lead", { x: 72, y: 170, w: 1056, h: 112 }, "headline.lead", { size: 80, weight: 800 }),
    boundText("ramadan-accent", { x: 72, y: 282, w: 1056, h: 112 }, "headline.accent", { size: 80, weight: 800, italic: true, color: "var(--accent-2)" }),
    photo("ramadan-photo", { x: 640, y: 430, w: 488, h: 520 }, "rounded"),
    boundText("ramadan-lede", { x: 72, y: 430, w: 520, h: 150 }, "lede", { size: 28, leading: 1.5 }),
    boundText("ramadan-stat", { x: 72, y: 620, w: 520, h: 150 }, "stats.0.value", { size: 120, weight: 800, color: "var(--accent-2)" }),
    boundText("ramadan-stat-label", { x: 72, y: 770, w: 520, h: 44 }, "stats.0.label", { size: 28 }),
    boundText("ramadan-menu", { x: 72, y: 980, w: 1056, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("ramadan-sec-0", { x: 72, y: 1036, w: 500, h: 40 }, "areas.0.title", { size: 28, weight: 700 }),
    boundText("ramadan-s0-i0", { x: 72, y: 1080, w: 500, h: 36 }, "areas.0.items.0.name", { size: 26, weight: 700 }),
    boundText("ramadan-s0-i0b", { x: 72, y: 1116, w: 500, h: 72 }, "areas.0.items.0.body", { size: 22 }),
    boundText("ramadan-s0-i1", { x: 72, y: 1196, w: 500, h: 36 }, "areas.0.items.1.name", { size: 26, weight: 700 }),
    boundText("ramadan-s0-i1b", { x: 72, y: 1232, w: 500, h: 72 }, "areas.0.items.1.body", { size: 22 }),
    boundText("ramadan-sec-1", { x: 640, y: 1036, w: 488, h: 40 }, "areas.1.title", { size: 28, weight: 700 }),
    boundText("ramadan-s1-i0", { x: 640, y: 1080, w: 488, h: 36 }, "areas.1.items.0.name", { size: 26, weight: 700 }),
    boundText("ramadan-s1-i0b", { x: 640, y: 1116, w: 488, h: 72 }, "areas.1.items.0.body", { size: 22 }),
    boundText("ramadan-s1-i1", { x: 640, y: 1196, w: 488, h: 36 }, "areas.1.items.1.name", { size: 26, weight: 700 }),
    boundText("ramadan-s1-i1b", { x: 640, y: 1232, w: 488, h: 72 }, "areas.1.items.1.body", { size: 22 }),
    pin(shape("ramadan-cta-bg", { x: 72, y: 1360, w: 340, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("ramadan-cta", { x: 72, y: 1382, w: 340, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("ramadan-web", { x: 440, y: 1382, w: 500, h: 44 }, "contact.website", { size: 26, color: "var(--accent-2)" }), { left: true, bottom: true }),
  ],
})
