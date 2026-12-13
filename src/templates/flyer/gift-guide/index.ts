import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape } from "../../tree"

/** Gift Guide: photo top band, two budget columns, and a price stat. */
export default defineTemplate({
  id: "gift-guide",
  name: "Gift Guide",
  kind: "flyer",
  description: "A gift guide flyer with picks under two budgets",
  style: { accent: "#be185d", accent2: "#fbcfe8", paper: "#fdf2f8", ink: "#2b0a1c", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "photo", "areas", "stats", "cta", "contact"],
  category: "retail",
  tags: ["gift guide", "gifts", "presents", "shopping", "hamper"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a5"],
  sampleContent: {
    brand: { name: "Wrap and Co.", role: "Gift shop, Gulberg Galleria", logo: "" },
    headline: { lead: "Gifts they will", accent: "actually love." },
    badge: "For every budget",
    areasTitle: "Our top picks",
    areas: [
      {
        title: "Under PKR 2,000",
        icon: "star",
        items: [
          { name: "Scented candle set", body: "Three soy candles, PKR 1,800." },
          { name: "Handmade notebook", body: "Leather cover, PKR 1,500." },
        ],
      },
      {
        title: "Under PKR 5,000",
        icon: "heart",
        items: [
          { name: "Tea gift hamper", body: "Six teas and a teapot, PKR 4,500." },
          { name: "Photo frame bundle", body: "Three oak frames, PKR 3,200." },
        ],
      },
    ],
    stats: [
      { value: "Under 5k", label: "thoughtful picks" },
      { value: "PKR 2,500", label: "most popular price" },
    ],
    cta: { title: "Shop gift ideas", body: "Free gift wrap on every order.", button: "Shop gift ideas" },
    contact: { website: "wrapandco.pk", email: "", phone: "+92 333 4455667" },
  },
  tree: [
    photo("gift-guide-photo", { x: 0, y: 0, w: 1200, h: 480 }),
    boundText("gift-guide-brand", { x: 72, y: 520, w: 800, h: 44 }, "brand.name", { size: 32, weight: 800 }),
    boundText("gift-guide-badge", { x: 72, y: 574, w: 900, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.12, color: "var(--accent)" }),
    boundText("gift-guide-lead", { x: 72, y: 640, w: 1056, h: 125 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("gift-guide-accent", { x: 72, y: 765, w: 1056, h: 125 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("gift-guide-title", { x: 72, y: 920, w: 1056, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("gift-guide-sec-0", { x: 72, y: 980, w: 500, h: 40 }, "areas.0.title", { size: 30, weight: 700 }),
    boundText("gift-guide-s0-i0", { x: 72, y: 1026, w: 500, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("gift-guide-s0-i0b", { x: 72, y: 1062, w: 500, h: 72 }, "areas.0.items.0.body", { size: 24 }),
    boundText("gift-guide-s0-i1", { x: 72, y: 1142, w: 500, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("gift-guide-s0-i1b", { x: 72, y: 1178, w: 500, h: 72 }, "areas.0.items.1.body", { size: 24 }),
    boundText("gift-guide-sec-1", { x: 640, y: 980, w: 488, h: 40 }, "areas.1.title", { size: 30, weight: 700 }),
    boundText("gift-guide-s1-i0", { x: 640, y: 1026, w: 488, h: 36 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("gift-guide-s1-i0b", { x: 640, y: 1062, w: 488, h: 72 }, "areas.1.items.0.body", { size: 24 }),
    boundText("gift-guide-s1-i1", { x: 640, y: 1142, w: 488, h: 36 }, "areas.1.items.1.name", { size: 28, weight: 700 }),
    boundText("gift-guide-s1-i1b", { x: 640, y: 1178, w: 488, h: 72 }, "areas.1.items.1.body", { size: 24 }),
    divider("gift-guide-rule", 72, 1290, 1056),
    boundText("gift-guide-s0", { x: 72, y: 1320, w: 300, h: 56 }, "stats.0.value", { size: 40, weight: 800, color: "var(--accent)" }),
    boundText("gift-guide-s0l", { x: 72, y: 1376, w: 300, h: 36 }, "stats.0.label", { size: 24 }),
    boundText("gift-guide-s1", { x: 420, y: 1320, w: 300, h: 56 }, "stats.1.value", { size: 40, weight: 800, color: "var(--accent)" }),
    boundText("gift-guide-s1l", { x: 420, y: 1376, w: 300, h: 36 }, "stats.1.label", { size: 24 }),
    pin(shape("gift-guide-cta-bg", { x: 760, y: 1320, w: 368, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("gift-guide-cta", { x: 760, y: 1340, w: 368, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
  ],
})
