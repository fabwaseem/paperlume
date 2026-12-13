import { defineTemplate } from "../../types"
import { boundText, pin, shape, text } from "../../tree"

/** Black Friday: a loud flyer for a November sale, the discount huge. */
export default defineTemplate({
  id: "black-friday",
  name: "Black Friday",
  kind: "flyer",
  description: "A loud Black Friday flyer with the discount as the hero",
  style: { accent: "#cfff1a", accent2: "#ffffff", paper: "#0b0b0b", ink: "#ffffff", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["stats", "cta", "contact"],
  category: "seasonal",
  months: [11],
  tags: ["black friday", "sale", "discount", "november", "retail", "seasonal"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Nord Supply", role: "Everyday gear", logo: "" },
    headline: { lead: "Black", accent: "Friday." },
    lede: "One weekend, the whole shop. Online and in store, while stock lasts.",
    badge: "24–27 November",
    stats: [
      { value: "50%", label: "off everything" },
      { value: "2", label: "days only" },
      { value: "24/7", label: "online" },
    ],
    cta: { title: "Shop the sale", body: "Use code FRIDAY at the checkout.", button: "Shop now" },
    contact: { website: "nordsupply.com", email: "", phone: "" },
  },
  tree: [
    text("bf-badge", { x: 72, y: 72, w: 700, h: 44 }, "BLACK FRIDAY · 24–27 NOV", { size: 26, weight: 800, tracking: 0.16, color: "var(--accent)" }),
    boundText("bf-brand", { x: 72, y: 124, w: 500, h: 44 }, "brand.name", { size: 30, weight: 700 }),
    boundText("bf-lead", { x: 72, y: 230, w: 1056, h: 200 }, "headline.lead", { size: 170, weight: 800, leading: 0.98 }),
    boundText("bf-accent", { x: 72, y: 420, w: 1056, h: 200 }, "headline.accent", { size: 170, weight: 800, color: "var(--accent)", leading: 0.98 }),
    boundText("bf-stat", { x: 72, y: 690, w: 720, h: 220 }, "stats.0.value", { size: 220, weight: 800, color: "var(--accent)", leading: 1 }),
    boundText("bf-stat-label", { x: 80, y: 910, w: 720, h: 44 }, "stats.0.label", { size: 32, weight: 700 }),
    boundText("bf-lede", { x: 760, y: 760, w: 368, h: 180 }, "lede", { size: 28, leading: 1.5 }),
    shape("bf-rule", { x: 72, y: 1010, w: 1056, h: 4 }, "rect", { fill: "var(--accent)" }),
    boundText("bf-code", { x: 72, y: 1060, w: 640, h: 60 }, "cta.body", { size: 30, weight: 700, color: "var(--accent-2)" }),
    pin(shape("bf-cta-bg", { x: 72, y: 1300, w: 380, h: 92 }, "rect", { fill: "var(--accent)", radius: 46 }), { left: true, bottom: true }),
    pin(boundText("bf-cta", { x: 72, y: 1324, w: 380, h: 44 }, "cta.button", { size: 32, weight: 800, align: "center", color: "var(--on-accent)" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("bf-web", { x: 480, y: 1324, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
