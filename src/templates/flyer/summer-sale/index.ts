import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Summer Sale: a loud orange flyer led by one huge discount number. */
export default defineTemplate({
  id: "summer-sale",
  name: "Summer Sale",
  kind: "flyer",
  description: "A loud summer sale flyer with the discount as the hero",
  style: { accent: "#ea580c", accent2: "#0ea5e9", paper: "#fff7ed", ink: "#7c2d12", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["stats", "photo", "cta", "contact"],
  category: "seasonal",
  months: [6, 7],
  tags: ["summer sale", "sale", "discount", "lawn", "june", "july", "seasonal"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "letter"],
  sampleContent: {
    brand: { name: "Libaas Summer Store", role: "Lawn and cotton, Lahore", logo: "" },
    headline: { lead: "Beat the heat.", accent: "Not the prices." },
    lede: "Cotton kurtas, lawn suits and sandals, up to 70 percent off until 31 July.",
    badge: "June to July",
    stats: [
      { value: "70%", label: "off summer styles" },
      { value: "2", label: "months only" },
    ],
    cta: { title: "Shop the summer sale", body: "Up to 70 percent off, in store and online.", button: "Shop the sale" },
    contact: { website: "libaas.pk", email: "", phone: "+92 333 8880011" },
  },
  tree: [
    text("summer-sale-badge", { x: 72, y: 72, w: 700, h: 44 }, "SUMMER SALE", { size: 28, weight: 800, tracking: 0.16, color: "var(--accent)" }),
    boundText("summer-sale-brand", { x: 72, y: 124, w: 700, h: 44 }, "brand.name", { size: 30, weight: 700 }),
    boundText("summer-sale-stat", { x: 72, y: 200, w: 700, h: 240 }, "stats.0.value", { size: 200, weight: 800, color: "var(--accent)", leading: 1 }),
    boundText("summer-sale-stat-label", { x: 72, y: 440, w: 700, h: 44 }, "stats.0.label", { size: 32, weight: 700 }),
    boundText("summer-sale-lead", { x: 72, y: 520, w: 1056, h: 112 }, "headline.lead", { size: 80, weight: 800 }),
    boundText("summer-sale-accent", { x: 72, y: 632, w: 1056, h: 112 }, "headline.accent", { size: 80, weight: 800, color: "var(--accent)" }),
    photo("summer-sale-photo", { x: 72, y: 770, w: 1056, h: 380 }, "rounded"),
    boundText("summer-sale-lede", { x: 72, y: 1180, w: 1056, h: 84 }, "lede", { size: 28, leading: 1.45 }),
    pin(shape("summer-sale-cta-bg", { x: 72, y: 1330, w: 340, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("summer-sale-cta", { x: 72, y: 1352, w: 340, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("summer-sale-web", { x: 440, y: 1352, w: 500, h: 44 }, "contact.website", { size: 26 }), { left: true, bottom: true }),
  ],
})
