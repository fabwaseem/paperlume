import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Pizza Night: full-bleed photo up top, big price, tonight's pies, CTA. */
export default defineTemplate({
  id: "pizza-night",
  name: "Pizza Night",
  kind: "flyer",
  description: "A dark Friday pizza night flyer with a two-for-one price",
  style: { accent: "#dc2626", accent2: "#fbbf24", paper: "#171006", ink: "#fff7ed", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "photo", "stats", "cta", "contact"],
  category: "restaurant",
  tags: ["restaurant", "pizza", "friday", "deal", "dinner"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "ig-34"],
  sampleContent: {
    brand: { name: "Slice House", role: "Pizza on MM Alam Road", logo: "" },
    badge: "Friday night only",
    headline: { lead: "Pizza night,", accent: "two for one." },
    stats: [{ value: "Rs 999", label: "large pizza, dine in" }],
    lede: "Any two large pizzas, any toppings, every Friday from 6 pm.",
    cta: { title: "Order a pizza", body: "Dine in or takeaway, Fridays from 6 pm.", button: "Order now" },
    contact: { website: "slicehouse.pk", email: "", phone: "+92 321 9988776" },
  },
  tree: [
    photo("pizza-photo", { x: 0, y: 0, w: 1200, h: 600 }, "rounded"),
    boundText("pizza-brand", { x: 72, y: 56, w: 700, h: 48 }, "brand.name", { size: 38, weight: 800, color: "#ffffff" }),
    text("pizza-est", { x: 800, y: 64, w: 328, h: 36 }, "MM ALAM ROAD", { size: 22, tracking: 0.12, align: "right", color: "#ffffff" }),
    boundText("pizza-badge", { x: 72, y: 660, w: 600, h: 44 }, "badge", { size: 28, weight: 800, tracking: 0.1, color: "var(--accent-2)" }),
    boundText("pizza-lead", { x: 72, y: 720, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("pizza-accent", { x: 72, y: 830, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent-2)" }),
    boundText("pizza-stat", { x: 72, y: 970, w: 420, h: 100 }, "stats.0.value", { size: 80, weight: 800, color: "var(--accent-2)" }),
    boundText("pizza-stat-l", { x: 72, y: 1070, w: 420, h: 40 }, "stats.0.label", { size: 26 }),
    boundText("pizza-lede", { x: 520, y: 980, w: 608, h: 110 }, "lede", { size: 26, leading: 1.4 }),
    text("pizza-pie-1", { x: 72, y: 1140, w: 1056, h: 44 }, "Chicken Tikka  ·  Rs 999", { size: 28, weight: 700 }),
    text("pizza-pie-2", { x: 72, y: 1192, w: 1056, h: 44 }, "Fajita Sensation  ·  Rs 1,099", { size: 28, weight: 700 }),
    text("pizza-pie-3", { x: 72, y: 1244, w: 1056, h: 44 }, "Cheese Burst  ·  Rs 899", { size: 28, weight: 700 }),
    pin(shape("pizza-cta-bg", { x: 72, y: 1330, w: 300, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("pizza-cta", { x: 72, y: 1352, w: 300, h: 44 }, "cta.button", { size: 32, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("pizza-phone", { x: 420, y: 1352, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
