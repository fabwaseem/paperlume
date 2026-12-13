import { defineTemplate } from "../../types"
import { boundText, pin, shape } from "../../tree"

/** Clearance Sale: a red top band with one giant percent, then the floor picks. */
export default defineTemplate({
  id: "clearance-sale",
  name: "Clearance Sale",
  kind: "flyer",
  description: "A clearance sale flyer led by a giant discount and the floor picks",
  style: { accent: "#b91c1c", accent2: "#fecaca", paper: "#fff7ed", ink: "#1c0f08", headingFont: "archivo", bodyFont: "inter" },
  sections: ["badge", "stats", "areas", "cta", "contact"],
  category: "retail",
  tags: ["clearance", "sale", "furniture", "discount", "home"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a4"],
  sampleContent: {
    brand: { name: "Home Comforts", role: "Furniture store, MM Alam Road", logo: "" },
    headline: { lead: "Clearance sale.", accent: "Up to 70% off." },
    lede: "Sofas, beds, lamps and rugs at clearance prices, while stocks last.",
    badge: "Everything must go",
    stats: [{ value: "70%", label: "off selected lines" }],
    areasTitle: "On the floor this week",
    areas: [
      {
        title: "Living room",
        icon: "star",
        items: [
          { name: "Three-seat sofas", body: "Fabric and leather, from PKR 85,000." },
          { name: "Coffee tables", body: "Solid sheesham, from PKR 18,500." },
        ],
      },
      {
        title: "Bedroom",
        icon: "heart",
        items: [
          { name: "Queen beds with storage", body: "From PKR 65,000, mattress included." },
          { name: "Bedside lamps", body: "Two for PKR 6,000, this week only." },
        ],
      },
    ],
    cta: { title: "Shop the sale", body: "First come, first served on display pieces.", button: "Shop the sale" },
    contact: { website: "homecomforts.pk", email: "", phone: "+92 300 1239876" },
  },
  tree: [
    shape("clearance-sale-band", { x: 0, y: 0, w: 1200, h: 460 }, "rect", { fill: "var(--accent)" }),
    boundText("clearance-sale-brand", { x: 72, y: 64, w: 800, h: 44 }, "brand.name", { size: 32, weight: 800, color: "#ffffff" }),
    boundText("clearance-sale-badge", { x: 72, y: 120, w: 900, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "#ffffff" }),
    boundText("clearance-sale-stat", { x: 72, y: 170, w: 700, h: 210 }, "stats.0.value", { size: 170, weight: 800, color: "#ffffff" }),
    boundText("clearance-sale-stat-l", { x: 72, y: 392, w: 700, h: 44 }, "stats.0.label", { size: 32, color: "#ffffff" }),
    boundText("clearance-sale-lead", { x: 72, y: 520, w: 1056, h: 130 }, "headline.lead", { size: 92, weight: 800 }),
    boundText("clearance-sale-accent", { x: 72, y: 650, w: 1056, h: 130 }, "headline.accent", { size: 92, weight: 800, color: "var(--accent)" }),
    boundText("clearance-sale-lede", { x: 72, y: 800, w: 1000, h: 80 }, "lede", { size: 28, leading: 1.4 }),
    boundText("clearance-sale-title", { x: 72, y: 920, w: 1056, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("clearance-sale-sec-0", { x: 72, y: 980, w: 500, h: 40 }, "areas.0.title", { size: 30, weight: 700 }),
    boundText("clearance-sale-s0-i0", { x: 72, y: 1026, w: 500, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("clearance-sale-s0-i0b", { x: 72, y: 1062, w: 500, h: 72 }, "areas.0.items.0.body", { size: 24 }),
    boundText("clearance-sale-s0-i1", { x: 72, y: 1142, w: 500, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("clearance-sale-s0-i1b", { x: 72, y: 1178, w: 500, h: 72 }, "areas.0.items.1.body", { size: 24 }),
    boundText("clearance-sale-sec-1", { x: 640, y: 980, w: 488, h: 40 }, "areas.1.title", { size: 30, weight: 700 }),
    boundText("clearance-sale-s1-i0", { x: 640, y: 1026, w: 488, h: 36 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("clearance-sale-s1-i0b", { x: 640, y: 1062, w: 488, h: 72 }, "areas.1.items.0.body", { size: 24 }),
    boundText("clearance-sale-s1-i1", { x: 640, y: 1142, w: 488, h: 36 }, "areas.1.items.1.name", { size: 28, weight: 700 }),
    boundText("clearance-sale-s1-i1b", { x: 640, y: 1178, w: 488, h: 72 }, "areas.1.items.1.body", { size: 24 }),
    pin(shape("clearance-sale-cta-bg", { x: 72, y: 1330, w: 360, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("clearance-sale-cta", { x: 72, y: 1350, w: 360, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("clearance-sale-web", { x: 460, y: 1350, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
