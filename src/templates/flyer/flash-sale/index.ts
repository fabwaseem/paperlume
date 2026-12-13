import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape } from "../../tree"

/** Flash Sale: a dark flyer with a countdown, tonight's deals and a photo. */
export default defineTemplate({
  id: "flash-sale",
  name: "Flash Sale",
  kind: "flyer",
  description: "A dark flash sale flyer with a countdown and tonight's deals",
  style: { accent: "#ea580c", accent2: "#fdba74", paper: "#450a0a", ink: "#fff7ed", headingFont: "unbounded", bodyFont: "manrope" },
  sections: ["badge", "stats", "areas", "photo", "cta", "contact"],
  category: "retail",
  tags: ["flash sale", "electronics", "tonight only", "deals", "discount"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "pinterest"],
  sampleContent: {
    brand: { name: "TechZone", role: "Electronics store, Hall Road", logo: "" },
    headline: { lead: "Flash sale.", accent: "Four hours only." },
    badge: "Tonight only · 8 pm to midnight",
    stats: [
      { value: "04", label: "hours left" },
      { value: "59", label: "minutes left" },
      { value: "32", label: "seconds left" },
    ],
    areasTitle: "Tonight's deals",
    areas: [
      {
        title: "Audio",
        icon: "zap",
        items: [{ name: "Wireless earbuds", body: "PKR 4,999, was PKR 9,999." }],
      },
      {
        title: "Wearables",
        icon: "star",
        items: [{ name: "Smartwatch Series 6", body: "PKR 12,999, was PKR 19,999." }],
      },
    ],
    cta: { title: "Shop tonight", body: "Doors open at 8 pm sharp.", button: "Shop tonight" },
    contact: { website: "techzone.pk", email: "", phone: "+92 300 1122334" },
  },
  tree: [
    shape("flash-sale-bg", { x: 0, y: 0, w: 1200, h: 1500 }, "rect", { fill: "var(--paper)" }),
    boundText("flash-sale-brand", { x: 72, y: 72, w: 800, h: 44 }, "brand.name", { size: 32, weight: 800, color: "var(--accent-2)" }),
    boundText("flash-sale-badge", { x: 72, y: 130, w: 900, h: 44 }, "badge", { size: 28, weight: 800, tracking: 0.16, color: "var(--accent-2)" }),
    boundText("flash-sale-lead", { x: 72, y: 210, w: 1056, h: 160 }, "headline.lead", { size: 110, weight: 800 }),
    boundText("flash-sale-accent", { x: 72, y: 370, w: 1056, h: 160 }, "headline.accent", { size: 110, weight: 800, color: "var(--accent)" }),
    boundText("flash-sale-s0", { x: 72, y: 580, w: 336, h: 96 }, "stats.0.value", { size: 72, weight: 800 }),
    boundText("flash-sale-s0l", { x: 72, y: 676, w: 336, h: 40 }, "stats.0.label", { size: 26, color: "var(--accent-2)" }),
    boundText("flash-sale-s1", { x: 432, y: 580, w: 336, h: 96 }, "stats.1.value", { size: 72, weight: 800 }),
    boundText("flash-sale-s1l", { x: 432, y: 676, w: 336, h: 40 }, "stats.1.label", { size: 26, color: "var(--accent-2)" }),
    boundText("flash-sale-s2", { x: 792, y: 580, w: 336, h: 96 }, "stats.2.value", { size: 72, weight: 800 }),
    boundText("flash-sale-s2l", { x: 792, y: 676, w: 336, h: 40 }, "stats.2.label", { size: 26, color: "var(--accent-2)" }),
    divider("flash-sale-rule", 72, 760, 1056, "var(--accent)"),
    boundText("flash-sale-title", { x: 72, y: 810, w: 1056, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("flash-sale-sec-0", { x: 72, y: 870, w: 500, h: 40 }, "areas.0.title", { size: 30, weight: 700 }),
    boundText("flash-sale-s0-i0", { x: 72, y: 916, w: 500, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("flash-sale-s0-i0b", { x: 72, y: 952, w: 500, h: 72 }, "areas.0.items.0.body", { size: 24 }),
    boundText("flash-sale-sec-1", { x: 640, y: 870, w: 488, h: 40 }, "areas.1.title", { size: 30, weight: 700 }),
    boundText("flash-sale-s1-i0", { x: 640, y: 916, w: 488, h: 36 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("flash-sale-s1-i0b", { x: 640, y: 952, w: 488, h: 72 }, "areas.1.items.0.body", { size: 24 }),
    photo("flash-sale-photo", { x: 72, y: 1070, w: 1056, h: 220 }, "rounded"),
    pin(shape("flash-sale-cta-bg", { x: 72, y: 1340, w: 360, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("flash-sale-cta", { x: 72, y: 1360, w: 360, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("flash-sale-web", { x: 460, y: 1360, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
