import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Weekend Market: stall lists in two columns, a photo, and the stall count. */
export default defineTemplate({
  id: "weekend-market",
  name: "Weekend Market",
  kind: "flyer",
  description: "A weekend market flyer with stalls, a photo and free entry",
  style: { accent: "#15803d", accent2: "#bbf7d0", paper: "#f0fdf4", ink: "#052e16", headingFont: "bricolage", bodyFont: "manrope" },
  sections: ["badge", "areas", "photo", "stats", "cta", "contact"],
  category: "retail",
  tags: ["market", "weekend", "bazaar", "stalls", "food"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "ig-34"],
  sampleContent: {
    brand: { name: "Sunday Bazaar", role: "Weekend market, Racecourse Park", logo: "" },
    headline: { lead: "The weekend", accent: "market is back." },
    lede: "Forty stalls, live music and street food, under the old banyan trees.",
    badge: "Every Saturday and Sunday",
    areasTitle: "Find it at the market",
    areas: [
      {
        title: "Fresh and local",
        icon: "star",
        items: [
          { name: "Farm vegetables", body: "Picked that morning, PKR 120 a kilo." },
          { name: "Desi ghee and honey", body: "From Punjab farms, tasted before you buy." },
        ],
      },
      {
        title: "Crafts and more",
        icon: "heart",
        items: [
          { name: "Handmade pottery", body: "Multani blue pottery, from PKR 1,500." },
          { name: "Vintage clothes", body: "One-off pieces, nothing over PKR 3,000." },
        ],
      },
    ],
    stats: [
      { value: "40", label: "stalls every week" },
      { value: "12", label: "food stalls" },
      { value: "Free", label: "entry for everyone" },
    ],
    cta: { title: "Plan your visit", body: "Gates open at 9 am, rain or shine.", button: "Plan your visit" },
    contact: { website: "sundaybazaar.pk", email: "", phone: "+92 300 7778889" },
  },
  tree: [
    boundText("weekend-market-brand", { x: 72, y: 72, w: 800, h: 44 }, "brand.name", { size: 32, weight: 800 }),
    boundText("weekend-market-badge", { x: 72, y: 126, w: 900, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.12, color: "var(--accent)" }),
    boundText("weekend-market-lead", { x: 72, y: 190, w: 1056, h: 130 }, "headline.lead", { size: 92, weight: 800 }),
    boundText("weekend-market-accent", { x: 72, y: 320, w: 1056, h: 130 }, "headline.accent", { size: 92, weight: 800, color: "var(--accent)" }),
    boundText("weekend-market-lede", { x: 72, y: 470, w: 1000, h: 80 }, "lede", { size: 28, leading: 1.4 }),
    boundText("weekend-market-title", { x: 72, y: 590, w: 1056, h: 44 }, "areasTitle", { size: 34, weight: 700 }),
    boundText("weekend-market-sec-0", { x: 72, y: 650, w: 500, h: 40 }, "areas.0.title", { size: 30, weight: 700 }),
    boundText("weekend-market-s0-i0", { x: 72, y: 696, w: 500, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("weekend-market-s0-i0b", { x: 72, y: 732, w: 500, h: 72 }, "areas.0.items.0.body", { size: 24 }),
    boundText("weekend-market-s0-i1", { x: 72, y: 812, w: 500, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("weekend-market-s0-i1b", { x: 72, y: 848, w: 500, h: 72 }, "areas.0.items.1.body", { size: 24 }),
    boundText("weekend-market-sec-1", { x: 640, y: 650, w: 488, h: 40 }, "areas.1.title", { size: 30, weight: 700 }),
    boundText("weekend-market-s1-i0", { x: 640, y: 696, w: 488, h: 36 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("weekend-market-s1-i0b", { x: 640, y: 732, w: 488, h: 72 }, "areas.1.items.0.body", { size: 24 }),
    boundText("weekend-market-s1-i1", { x: 640, y: 812, w: 488, h: 36 }, "areas.1.items.1.name", { size: 28, weight: 700 }),
    boundText("weekend-market-s1-i1b", { x: 640, y: 848, w: 488, h: 72 }, "areas.1.items.1.body", { size: 24 }),
    photo("weekend-market-photo", { x: 72, y: 960, w: 1056, h: 300 }, "rounded"),
    boundText("weekend-market-s0", { x: 72, y: 1300, w: 320, h: 56 }, "stats.0.value", { size: 40, weight: 800, color: "var(--accent)" }),
    boundText("weekend-market-s0l", { x: 72, y: 1356, w: 320, h: 36 }, "stats.0.label", { size: 24 }),
    boundText("weekend-market-s1", { x: 440, y: 1300, w: 320, h: 56 }, "stats.1.value", { size: 40, weight: 800, color: "var(--accent)" }),
    boundText("weekend-market-s1l", { x: 440, y: 1356, w: 320, h: 36 }, "stats.1.label", { size: 24 }),
    boundText("weekend-market-s2", { x: 808, y: 1300, w: 320, h: 56 }, "stats.2.value", { size: 40, weight: 800, color: "var(--accent)" }),
    boundText("weekend-market-s2l", { x: 808, y: 1356, w: 320, h: 36 }, "stats.2.label", { size: 24 }),
    pin(shape("weekend-market-cta-bg", { x: 72, y: 1410, w: 340, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("weekend-market-cta", { x: 72, y: 1428, w: 340, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("weekend-market-web", { x: 460, y: 1428, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
