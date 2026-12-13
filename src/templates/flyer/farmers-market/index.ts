import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Farmers Market: photo top, two-column stall list, contact at the foot. */
export default defineTemplate({
  id: "farmers-market",
  name: "Farmers Market",
  kind: "flyer",
  description: "A warm farmers market flyer with this Sunday's stalls in two columns",
  style: { accent: "#15803d", accent2: "#bbf7d0", paper: "#fefce8", ink: "#14532d", headingFont: "bricolage", bodyFont: "inter" },
  sections: ["photo", "badge", "areas", "cta", "contact"],
  category: "events",
  tags: ["events", "market", "farmers", "food", "sunday"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "pinterest"],
  sampleContent: {
    brand: { name: "Sunday Farmers Market", role: "Weekly market, Model Town Park", logo: "" },
    headline: { lead: "Fresh from", accent: "the farm." },
    badge: "Every Sunday · 8 am to 1 pm",
    areasTitle: "This Sunday's stalls",
    areas: [
      {
        title: "Fresh produce",
        icon: "sparkles",
        items: [
          { name: "Organic vegetables", body: "Seasonal greens, tomatoes and herbs from Kasur farms." },
          { name: "Farm eggs and honey", body: "Free-range eggs and raw honey, straight from the hive." },
        ],
      },
      {
        title: "Baked and brewed",
        icon: "heart",
        items: [
          { name: "Sourdough and jams", body: "Wood-fired bread and small-batch jams, baked Friday." },
          { name: "Chai and coffee", body: "Karak chai and pour-over coffee while you browse." },
        ],
      },
    ],
    cta: { title: "Visit this Sunday", body: "Free entry, parking at Gate 2.", button: "See the stalls" },
    contact: { website: "sundaymarket.pk", email: "", phone: "+92 321 8880011" },
  },
  tree: [
    photo("market-photo", { x: 72, y: 64, w: 1056, h: 380 }, "rounded"),
    boundText("market-brand", { x: 72, y: 480, w: 1056, h: 48 }, "brand.name", { size: 38, weight: 800 }),
    boundText("market-badge", { x: 72, y: 540, w: 1056, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("market-lead", { x: 72, y: 600, w: 1056, h: 120 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("market-accent", { x: 72, y: 720, w: 1056, h: 120 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("market-areas-title", { x: 72, y: 870, w: 1056, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("market-sec-0", { x: 72, y: 930, w: 500, h: 40 }, "areas.0.title", { size: 30, weight: 700 }),
    boundText("market-s0-i0", { x: 72, y: 976, w: 500, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("market-s0-i0b", { x: 72, y: 1012, w: 500, h: 72 }, "areas.0.items.0.body", { size: 24 }),
    boundText("market-s0-i1", { x: 72, y: 1092, w: 500, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("market-s0-i1b", { x: 72, y: 1128, w: 500, h: 72 }, "areas.0.items.1.body", { size: 24 }),
    boundText("market-sec-1", { x: 640, y: 930, w: 488, h: 40 }, "areas.1.title", { size: 30, weight: 700 }),
    boundText("market-s1-i0", { x: 640, y: 976, w: 488, h: 36 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("market-s1-i0b", { x: 640, y: 1012, w: 488, h: 72 }, "areas.1.items.0.body", { size: 24 }),
    boundText("market-s1-i1", { x: 640, y: 1092, w: 488, h: 36 }, "areas.1.items.1.name", { size: 28, weight: 700 }),
    boundText("market-s1-i1b", { x: 640, y: 1128, w: 488, h: 72 }, "areas.1.items.1.body", { size: 24 }),
    pin(shape("market-cta-bg", { x: 72, y: 1260, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("market-cta", { x: 72, y: 1280, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("market-web", { x: 430, y: 1280, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
    pin(boundText("market-phone", { x: 72, y: 1380, w: 500, h: 40 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
