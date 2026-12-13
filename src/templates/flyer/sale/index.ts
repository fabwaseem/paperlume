import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Sale: a retail flyer led by one big discount. */
export default defineTemplate({
  id: "sale",
  name: "Winter Sale",
  kind: "flyer",
  description: "A loud sale flyer, one big discount up top",
  style: { accent: "#ea580c", accent2: "#fed7aa", paper: "#fffaf5", ink: "#1c120b", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "stats", "cta", "contact"],
  category: "retail",
  tags: ["retail", "sale", "discount", "shop", "offer"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Thread & Co.", role: "Everyday clothing", logo: "" },
    headline: { lead: "Warm up,", accent: "for less." },
    stats: [{ value: "UP TO 50%", label: "off winter coats & boots" }],
    lede: "In store and online, while sizes last.",
    cta: { title: "Shop the sale", body: "While sizes last.", button: "Shop the sale" },
    contact: { website: "threadandco.pk", email: "", phone: "+92 300 5556677" },
  },
  tree: [
    text("sale-badge", { x: 72, y: 72, w: 400, h: 44 }, "WINTER SALE", { size: 28, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("sale-stat", { x: 72, y: 140, w: 1056, h: 160 }, "stats.0.value", { size: 150, weight: 800, color: "var(--accent)" }),
    boundText("sale-stat-l", { x: 72, y: 310, w: 1056, h: 44 }, "stats.0.label", { size: 32 }),
    boundText("sale-lead", { x: 72, y: 390, w: 1056, h: 120 }, "headline.lead", { size: 96, weight: 800 }),
    boundText("sale-accent", { x: 72, y: 510, w: 1056, h: 120 }, "headline.accent", { size: 96, weight: 800 }),
    photo("sale-photo", { x: 72, y: 660, w: 1056, h: 420 }, "rounded"),
    boundText("sale-lede", { x: 72, y: 1110, w: 1056, h: 50 }, "lede", { size: 30 }),
    pin(shape("sale-cta-bg", { x: 72, y: 1300, w: 320, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("sale-cta", { x: 72, y: 1322, w: 320, h: 44 }, "cta.button", { size: 32, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("sale-web", { x: 430, y: 1322, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
