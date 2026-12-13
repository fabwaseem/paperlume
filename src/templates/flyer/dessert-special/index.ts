import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Dessert Special: one giant discount, photo, three sweets, CTA. */
export default defineTemplate({
  id: "dessert-special",
  name: "Dessert Special",
  kind: "flyer",
  description: "A sweet pink flyer led by a half-price dessert offer",
  style: { accent: "#be185d", accent2: "#fbcfe8", paper: "#fff1f2", ink: "#3b0a1e", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "stats", "photo", "areas", "cta", "contact"],
  category: "restaurant",
  tags: ["restaurant", "dessert", "sweet", "offer", "cake"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "pinterest"],
  sampleContent: {
    brand: { name: "Sugar Rush", role: "Dessert bar in Model Town", logo: "" },
    badge: "This weekend only",
    headline: { lead: "Save room", accent: "for dessert." },
    stats: [{ value: "50% OFF", label: "on all desserts, this weekend" }],
    areasTitle: "Tonight's sweets",
    areas: [
      {
        title: "Sweets",
        icon: "heart",
        items: [
          { name: "Molten lava cake", body: "Dark chocolate centre, vanilla ice cream, Rs 650." },
          { name: "Rasmalai trifle", body: "Saffron milk, sponge, pistachio dust, Rs 550." },
          { name: "Gulab jamun sundae", body: "Warm jamun, kulfi, rose syrup, Rs 600." },
        ],
      },
    ],
    cta: { title: "Save a table", body: "Desserts from 6 pm, while they last.", button: "Save a table" },
    contact: { website: "sugarrush.pk", email: "", phone: "+92 300 4455667" },
  },
  tree: [
    boundText("dessert-stat", { x: 72, y: 64, w: 1056, h: 180 }, "stats.0.value", { size: 150, weight: 800, color: "var(--accent)" }),
    boundText("dessert-stat-l", { x: 72, y: 250, w: 900, h: 44 }, "stats.0.label", { size: 30 }),
    boundText("dessert-lead", { x: 72, y: 320, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("dessert-accent", { x: 72, y: 430, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    photo("dessert-photo", { x: 72, y: 560, w: 1056, h: 400 }, "rounded"),
    boundText("dessert-title", { x: 72, y: 1000, w: 1056, h: 44 }, "areasTitle", { size: 34, weight: 700 }),
    boundText("dessert-i0", { x: 72, y: 1060, w: 1056, h: 40 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("dessert-i0b", { x: 72, y: 1100, w: 1056, h: 40 }, "areas.0.items.0.body", { size: 24 }),
    boundText("dessert-i1", { x: 72, y: 1160, w: 1056, h: 40 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("dessert-i1b", { x: 72, y: 1200, w: 1056, h: 40 }, "areas.0.items.1.body", { size: 24 }),
    boundText("dessert-i2", { x: 72, y: 1260, w: 1056, h: 40 }, "areas.0.items.2.name", { size: 28, weight: 700 }),
    boundText("dessert-i2b", { x: 72, y: 1300, w: 1056, h: 40 }, "areas.0.items.2.body", { size: 24 }),
    pin(shape("dessert-cta-bg", { x: 72, y: 1380, w: 340, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("dessert-cta", { x: 72, y: 1402, w: 340, h: 44 }, "cta.button", { size: 32, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("dessert-web", { x: 450, y: 1402, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
