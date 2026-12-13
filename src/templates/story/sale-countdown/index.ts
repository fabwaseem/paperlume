import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape } from "../../tree"

/** Sale Countdown: a dark story with a giant countdown, a photo, and the stock. */
export default defineTemplate({
  id: "sale-countdown",
  name: "Sale Countdown",
  kind: "story",
  description: "A dark sale countdown story with the clock, a photo and what is left",
  style: { accent: "#f59e0b", accent2: "#fde68a", paper: "#0f172a", ink: "#f8fafc", headingFont: "archivo", bodyFont: "inter" },
  sections: ["badge", "stats", "photo", "areas", "cta", "contact"],
  category: "retail",
  tags: ["sale countdown", "countdown", "shoes", "sale ends", "weekend"],
  addedAt: "2026-12-13",
  formats: ["ig-story", "phone"],
  sampleContent: {
    brand: { name: "Sole House", role: "Shoe store, Liberty Market", logo: "" },
    headline: { lead: "Sale ends", accent: "in 2 days." },
    badge: "Ends Sunday midnight",
    stats: [
      { value: "02", label: "days left" },
      { value: "14", label: "hours left" },
      { value: "36", label: "minutes left" },
    ],
    lede: "Up to 50% off shoes, bags and jackets, in store and online.",
    areasTitle: "Still in stock",
    areas: [
      {
        title: "This weekend",
        icon: "star",
        items: [
          { name: "Running shoes", body: "PKR 7,999, was PKR 14,999." },
          { name: "Leather jackets", body: "PKR 12,500, was PKR 24,999." },
        ],
      },
    ],
    cta: { title: "Shop the sale", body: "Sale ends Sunday at midnight.", button: "Shop the sale" },
    contact: { website: "solehouse.pk", email: "", phone: "+92 300 4455667" },
  },
  tree: [
    shape("sale-countdown-bg", { x: 0, y: 0, w: 1200, h: 2133 }, "rect", { fill: "var(--paper)" }),
    boundText("sale-countdown-brand", { x: 72, y: 90, w: 800, h: 48 }, "brand.name", { size: 40, weight: 800 }),
    boundText("sale-countdown-badge", { x: 72, y: 160, w: 900, h: 44 }, "badge", { size: 28, weight: 800, tracking: 0.16, color: "var(--accent-2)" }),
    boundText("sale-countdown-lead", { x: 72, y: 250, w: 1056, h: 160 }, "headline.lead", { size: 110, weight: 800 }),
    boundText("sale-countdown-accent", { x: 72, y: 410, w: 1056, h: 160 }, "headline.accent", { size: 110, weight: 800, color: "var(--accent)" }),
    boundText("sale-countdown-s0", { x: 72, y: 630, w: 336, h: 170 }, "stats.0.value", { size: 120, weight: 800, align: "center" }),
    boundText("sale-countdown-s0l", { x: 72, y: 800, w: 336, h: 44 }, "stats.0.label", { size: 28, color: "var(--accent-2)", align: "center" }),
    boundText("sale-countdown-s1", { x: 432, y: 630, w: 336, h: 170 }, "stats.1.value", { size: 120, weight: 800, align: "center" }),
    boundText("sale-countdown-s1l", { x: 432, y: 800, w: 336, h: 44 }, "stats.1.label", { size: 28, color: "var(--accent-2)", align: "center" }),
    boundText("sale-countdown-s2", { x: 792, y: 630, w: 336, h: 170 }, "stats.2.value", { size: 120, weight: 800, align: "center" }),
    boundText("sale-countdown-s2l", { x: 792, y: 800, w: 336, h: 44 }, "stats.2.label", { size: 28, color: "var(--accent-2)", align: "center" }),
    divider("sale-countdown-rule", 72, 890, 1056, "var(--accent)"),
    boundText("sale-countdown-lede", { x: 72, y: 950, w: 1000, h: 100 }, "lede", { size: 30, leading: 1.4 }),
    photo("sale-countdown-photo", { x: 72, y: 1110, w: 1056, h: 560 }, "rounded"),
    boundText("sale-countdown-title", { x: 72, y: 1730, w: 1056, h: 48 }, "areasTitle", { size: 34, weight: 700 }),
    boundText("sale-countdown-sec-0", { x: 72, y: 1790, w: 1056, h: 44 }, "areas.0.title", { size: 30, weight: 700 }),
    boundText("sale-countdown-s0-i0", { x: 72, y: 1840, w: 1056, h: 40 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("sale-countdown-s0-i0b", { x: 72, y: 1880, w: 1056, h: 44 }, "areas.0.items.0.body", { size: 24 }),
    boundText("sale-countdown-s0-i1", { x: 72, y: 1930, w: 1056, h: 40 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("sale-countdown-s0-i1b", { x: 72, y: 1970, w: 1056, h: 44 }, "areas.0.items.1.body", { size: 24 }),
    pin(shape("sale-countdown-cta-bg", { x: 72, y: 2040, w: 360, h: 90 }, "rect", { fill: "var(--accent)", radius: 45 }), { left: true, bottom: true }),
    pin(boundText("sale-countdown-cta", { x: 72, y: 2062, w: 360, h: 48 }, "cta.button", { size: 34, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("sale-countdown-web", { x: 470, y: 2062, w: 500, h: 48 }, "contact.website", { size: 30 }), { left: true, bottom: true }),
  ],
})
