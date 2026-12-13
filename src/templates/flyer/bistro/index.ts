import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape, text } from "../../tree"

/**
 * Bistro: a restaurant flyer as an element tree. The menu comes from
 * the design's areas, so the dishes are editable in the Content panel.
 */
export default defineTemplate({
  id: "bistro",
  name: "Bistro",
  kind: "flyer",
  description: "A warm menu flyer for a neighbourhood restaurant",
  style: { accent: "#b45309", accent2: "#fde68a", paper: "#fdf8ef", ink: "#24170b", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "areas", "cta", "contact"],
  category: "restaurant",
  tags: ["restaurant", "menu", "food", "dinner", "cafe"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Olive & Ember", role: "Neighbourhood kitchen", logo: "" },
    headline: { lead: "Dinner, the way", accent: "it used to taste." },
    areasTitle: "Tonight's menu",
    areas: [
      {
        title: "Starters",
        icon: "star",
        items: [
          { name: "Charred hummus", body: "Smoked chickpeas, olive oil, warm flatbread." },
          { name: "Lentil soup", body: "Slow-cooked lentils, lemon, fresh herbs." },
        ],
      },
      {
        title: "Mains",
        icon: "heart",
        items: [
          { name: "Ember chicken", body: "Charcoal-grilled, garlic butter, seasonal greens." },
          { name: "Wild mushroom risotto", body: "Carnaroli rice, parmesan, truffle oil." },
        ],
      },
    ],
    cta: { title: "Book a table", body: "Walk-ins welcome, bookings for the weekend.", button: "Book a table" },
    contact: { website: "oliveandember.pk", email: "", phone: "+92 300 1234567" },
  },
  tree: [
    boundText("bistro-brand", { x: 72, y: 64, w: 700, h: 48 }, "brand.name", { size: 38, weight: 800 }),
    text("bistro-est", { x: 880, y: 76, w: 248, h: 36 }, "EST. 2012", { size: 24, tracking: 0.12, align: "right" }),
    divider("bistro-rule", 72, 140, 1056),
    boundText("bistro-lead", { x: 72, y: 172, w: 1056, h: 110 }, "headline.lead", { size: 92, weight: 800 }),
    boundText("bistro-accent", { x: 72, y: 282, w: 1056, h: 110 }, "headline.accent", { size: 92, weight: 800, color: "var(--accent)" }),
    photo("bistro-photo", { x: 72, y: 430, w: 1056, h: 440 }, "rounded"),
    boundText("bistro-menu", { x: 72, y: 910, w: 1056, h: 44 }, "areasTitle", { size: 34, weight: 700 }),
    boundText("bistro-sec-0", { x: 72, y: 966, w: 500, h: 40 }, "areas.0.title", { size: 30, weight: 700 }),
    boundText("bistro-s0-i0", { x: 72, y: 1012, w: 500, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("bistro-s0-i0b", { x: 72, y: 1048, w: 500, h: 72 }, "areas.0.items.0.body", { size: 24 }),
    boundText("bistro-s0-i1", { x: 72, y: 1128, w: 500, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("bistro-s0-i1b", { x: 72, y: 1164, w: 500, h: 72 }, "areas.0.items.1.body", { size: 24 }),
    boundText("bistro-sec-1", { x: 640, y: 966, w: 488, h: 40 }, "areas.1.title", { size: 30, weight: 700 }),
    boundText("bistro-s1-i0", { x: 640, y: 1012, w: 488, h: 36 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("bistro-s1-i0b", { x: 640, y: 1048, w: 488, h: 72 }, "areas.1.items.0.body", { size: 24 }),
    boundText("bistro-s1-i1", { x: 640, y: 1128, w: 488, h: 36 }, "areas.1.items.1.name", { size: 28, weight: 700 }),
    boundText("bistro-s1-i1b", { x: 640, y: 1164, w: 488, h: 72 }, "areas.1.items.1.body", { size: 24 }),
    pin(shape("bistro-cta-bg", { x: 72, y: 1330, w: 300, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("bistro-cta", { x: 72, y: 1352, w: 300, h: 44 }, "cta.button", { size: 32, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("bistro-phone", { x: 420, y: 1352, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
