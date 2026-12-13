import { defineTemplate } from "../../types"
import { boundText, divider, pin, shape, text } from "../../tree"

/** Product Update: a light flyer led by a big headline, with a what is new list and proof numbers. */
export default defineTemplate({
  id: "product-update",
  name: "Product Update",
  kind: "flyer",
  description: "Announce a new version with the headline changes and the numbers behind them",
  style: { accent: "#2563eb", accent2: "#bfdbfe", paper: "#f8fafc", ink: "#0f172a", headingFont: "archivo", bodyFont: "inter" },
  sections: ["badge", "stats", "areas", "cta", "contact"],
  category: "saas",
  tags: ["product update", "release", "version", "saas", "features"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "ig-34"],
  sampleContent: {
    brand: { name: "Pulseboard", role: "Analytics for growing teams", logo: "" },
    headline: { lead: "Search that", accent: "finally keeps up." },
    lede: "Version 4.2 rebuilds search from the ground up, so the report you need is one query away.",
    badge: "Version 4.2 is live",
    areasTitle: "What is new in 4.2",
    areas: [
      {
        title: "Search",
        icon: "search",
        items: [
          { name: "Instant filters", body: "Filter by team, date and status without reloading the page." },
          { name: "Saved searches", body: "Pin the queries you run every morning to your sidebar." },
        ],
      },
    ],
    stats: [
      { value: "3x", label: "faster search results" },
      { value: "40%", label: "less time on reports" },
      { value: "12", label: "new integrations" },
    ],
    cta: { title: "Update to 4.2", body: "Update from your dashboard in one click.", button: "Update now" },
    contact: { website: "pulseboard.pk", email: "", phone: "+92 321 7788990" },
  },
  tree: [
    shape("product-update-bar", { x: 0, y: 0, w: 1200, h: 16 }, "rect", { fill: "var(--accent)" }),
    boundText("product-update-brand", { x: 72, y: 64, w: 700, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("product-update-badge", { x: 72, y: 130, w: 500, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.12, color: "var(--accent)" }),
    boundText("product-update-lead", { x: 72, y: 190, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("product-update-accent", { x: 72, y: 300, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("product-update-lede", { x: 72, y: 430, w: 1000, h: 84 }, "lede", { size: 28 }),
    boundText("product-update-areas-title", { x: 72, y: 550, w: 1056, h: 44 }, "areasTitle", { size: 34, weight: 700 }),
    boundText("product-update-sec-0", { x: 72, y: 620, w: 1056, h: 40 }, "areas.0.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("product-update-s0-i0", { x: 72, y: 668, w: 1056, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("product-update-s0-i0b", { x: 72, y: 704, w: 1056, h: 72 }, "areas.0.items.0.body", { size: 24 }),
    boundText("product-update-s0-i1", { x: 72, y: 792, w: 1056, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("product-update-s0-i1b", { x: 72, y: 828, w: 1056, h: 72 }, "areas.0.items.1.body", { size: 24 }),
    boundText("product-update-st0", { x: 72, y: 940, w: 300, h: 70 }, "stats.0.value", { size: 56, weight: 800, color: "var(--accent)" }),
    boundText("product-update-st0l", { x: 72, y: 1010, w: 300, h: 40 }, "stats.0.label", { size: 26 }),
    boundText("product-update-st1", { x: 440, y: 940, w: 300, h: 70 }, "stats.1.value", { size: 56, weight: 800, color: "var(--accent)" }),
    boundText("product-update-st1l", { x: 440, y: 1010, w: 300, h: 40 }, "stats.1.label", { size: 26 }),
    boundText("product-update-st2", { x: 808, y: 940, w: 300, h: 70 }, "stats.2.value", { size: 56, weight: 800, color: "var(--accent)" }),
    boundText("product-update-st2l", { x: 808, y: 1010, w: 300, h: 40 }, "stats.2.label", { size: 26 }),
    divider("product-update-rule", 72, 1080, 1056),
    pin(shape("product-update-cta-bg", { x: 72, y: 1140, w: 340, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("product-update-cta", { x: 72, y: 1160, w: 340, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("product-update-ctab", { x: 450, y: 1162, w: 600, h: 40 }, "cta.body", { size: 26 }), { left: true, bottom: true }),
    pin(boundText("product-update-web", { x: 72, y: 1280, w: 600, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
    pin(text("product-update-note", { x: 72, y: 1330, w: 600, h: 40 }, "Free for every plan.", { size: 26, color: "var(--accent)" }), { left: true, bottom: true }),
  ],
})
