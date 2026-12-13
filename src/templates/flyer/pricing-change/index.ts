import { defineTemplate } from "../../types"
import { boundText, divider, pin, shape } from "../../tree"

/** Pricing Change: a calm flyer that states the new price plainly, then lists what changes per plan. */
export default defineTemplate({
  id: "pricing-change",
  name: "Pricing Change",
  kind: "flyer",
  description: "A plain, honest flyer for a price change, with the new plans listed below",
  style: { accent: "#0d9488", accent2: "#99f6e4", paper: "#f0fdfa", ink: "#042f2e", headingFont: "manrope", bodyFont: "manrope" },
  sections: ["badge", "statement", "areas", "cta", "contact"],
  category: "saas",
  tags: ["pricing", "plans", "price change", "saas", "billing"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a5"],
  sampleContent: {
    brand: { name: "Hirely", role: "Hiring software for small teams", logo: "" },
    headline: { lead: "One price.", accent: "No surprises." },
    lede: "Current customers keep their price until March.",
    badge: "New pricing from 1 January",
    statement: { lead: "Every plan now includes unlimited seats,", accent: "and the price you see is the price you pay." },
    areasTitle: "What changes on 1 January",
    areas: [
      {
        title: "Starter",
        icon: "users",
        items: [
          { name: "PKR 4,999 a month", body: "Was PKR 3,999. Unlimited seats and job posts included." },
          { name: "Everything stays", body: "No feature moves to a higher plan. Nothing is removed." },
        ],
      },
      {
        title: "Growth",
        icon: "rocket",
        items: [{ name: "PKR 9,999 a month", body: "Was PKR 8,499. Adds hiring reports and API access." }],
      },
    ],
    cta: { title: "See the new pricing", body: "Current customers keep their price until March.", button: "See new pricing" },
    contact: { website: "hirely.pk", email: "", phone: "+92 333 2233445" },
  },
  tree: [
    boundText("pricing-change-badge", { x: 72, y: 64, w: 700, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.12, color: "var(--accent)" }),
    boundText("pricing-change-brand", { x: 72, y: 120, w: 700, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("pricing-change-lead", { x: 72, y: 190, w: 1056, h: 120 }, "headline.lead", { size: 96, weight: 800 }),
    boundText("pricing-change-accent", { x: 72, y: 310, w: 1056, h: 120 }, "headline.accent", { size: 96, weight: 800, color: "var(--accent)" }),
    boundText("pricing-change-stmt", { x: 72, y: 450, w: 1056, h: 56 }, "statement.lead", { size: 32 }),
    boundText("pricing-change-stmt2", { x: 72, y: 506, w: 1056, h: 56 }, "statement.accent", { size: 32, weight: 700, color: "var(--accent)" }),
    divider("pricing-change-rule", 72, 590, 1056),
    boundText("pricing-change-areas-title", { x: 72, y: 620, w: 1056, h: 44 }, "areasTitle", { size: 34, weight: 700 }),
    boundText("pricing-change-sec-0", { x: 72, y: 684, w: 500, h: 40 }, "areas.0.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("pricing-change-s0-i0", { x: 72, y: 730, w: 500, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("pricing-change-s0-i0b", { x: 72, y: 766, w: 500, h: 72 }, "areas.0.items.0.body", { size: 24 }),
    boundText("pricing-change-s0-i1", { x: 72, y: 850, w: 500, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("pricing-change-s0-i1b", { x: 72, y: 886, w: 500, h: 72 }, "areas.0.items.1.body", { size: 24 }),
    boundText("pricing-change-sec-1", { x: 640, y: 684, w: 488, h: 40 }, "areas.1.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("pricing-change-s1-i0", { x: 640, y: 730, w: 488, h: 36 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("pricing-change-s1-i0b", { x: 640, y: 766, w: 488, h: 72 }, "areas.1.items.0.body", { size: 24 }),
    pin(shape("pricing-change-cta-bg", { x: 72, y: 1200, w: 380, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("pricing-change-cta", { x: 72, y: 1220, w: 380, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("pricing-change-phone", { x: 480, y: 1222, w: 500, h: 40 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
    pin(boundText("pricing-change-lede", { x: 72, y: 1330, w: 1056, h: 40 }, "lede", { size: 26 }), { left: true, bottom: true }),
  ],
})
