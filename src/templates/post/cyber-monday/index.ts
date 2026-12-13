import { defineTemplate } from "../../types"
import { boundText, pin, shape, text } from "../../tree"

/** Cyber Monday: a loud dark square post, big type and one huge number. */
export default defineTemplate({
  id: "cyber-monday",
  name: "Cyber Monday",
  kind: "post",
  description: "A loud dark square post for a one-day Cyber Monday tech sale",
  style: { accent: "#38bdf8", accent2: "#facc15", paper: "#0f172a", ink: "#f8fafc", headingFont: "space-grotesk", bodyFont: "inter" },
  sections: ["stats", "cta", "contact"],
  category: "seasonal",
  months: [11],
  tags: ["cyber monday", "sale", "tech", "online", "november", "seasonal"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "TechZone PK", role: "Gadgets and laptops", logo: "" },
    headline: { lead: "Click. Save.", accent: "Repeat." },
    lede: "Laptops, headphones and smartwatches, online only, one day only.",
    badge: "30 November",
    stats: [{ value: "80%", label: "off tech and gadgets" }],
    cta: { title: "Shop Cyber Monday", body: "Use code CYBER at the checkout.", button: "Shop online" },
    contact: { website: "techzone.pk", email: "", phone: "+92 300 9990001" },
  },
  tree: [
    text("cyber-monday-badge", { x: 72, y: 72, w: 700, h: 44 }, "CYBER MONDAY", { size: 28, weight: 800, tracking: 0.16, color: "var(--accent-2)" }),
    text("cyber-monday-date", { x: 800, y: 72, w: 328, h: 44 }, "30 NOVEMBER", { size: 26, weight: 800, tracking: 0.12, align: "right", color: "var(--accent-2)" }),
    boundText("cyber-monday-brand", { x: 72, y: 124, w: 600, h: 44 }, "brand.name", { size: 30, weight: 700 }),
    boundText("cyber-monday-lead", { x: 72, y: 200, w: 1056, h: 150 }, "headline.lead", { size: 120, weight: 800 }),
    boundText("cyber-monday-accent", { x: 72, y: 350, w: 1056, h: 150 }, "headline.accent", { size: 120, weight: 800, color: "var(--accent)" }),
    boundText("cyber-monday-stat", { x: 72, y: 540, w: 700, h: 225 }, "stats.0.value", { size: 180, weight: 800, color: "var(--accent-2)", leading: 1 }),
    boundText("cyber-monday-stat-label", { x: 72, y: 765, w: 700, h: 44 }, "stats.0.label", { size: 32, weight: 700 }),
    boundText("cyber-monday-lede", { x: 72, y: 840, w: 1056, h: 80 }, "lede", { size: 28, leading: 1.45 }),
    pin(shape("cyber-monday-cta-bg", { x: 72, y: 980, w: 340, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("cyber-monday-cta", { x: 72, y: 1002, w: 340, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("cyber-monday-web", { x: 440, y: 1002, w: 500, h: 44 }, "contact.website", { size: 26, color: "var(--accent-2)" }), { left: true, bottom: true }),
  ],
})
