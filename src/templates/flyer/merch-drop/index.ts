import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Merch Drop: a photo on the right, the drop headline on the left and the items listed below. */
export default defineTemplate({
  id: "merch-drop",
  name: "Merch Drop",
  kind: "flyer",
  description: "A merch drop flyer with a photo, the drop items and prices, and a shop link",
  style: { accent: "#111827", accent2: "#d1d5db", paper: "#f9fafb", ink: "#111827", headingFont: "montserrat", bodyFont: "inter" },
  sections: ["photo", "badge", "areas", "cta", "contact"],
  category: "creator",
  tags: ["merch", "drop", "shop", "creator", "clothing"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "pinterest"],
  sampleContent: {
    brand: { name: "Wasi Gaming", role: "PC gaming, live from Lahore", logo: "" },
    headline: { lead: "Wear the", accent: "grind." },
    lede: "Heavyweight tees and hoodies, printed in Lahore, shipped across Pakistan.",
    badge: "New drop",
    areasTitle: "The drop",
    areas: [
      {
        title: "Tees",
        icon: "star",
        items: [
          { name: "Grind Tee, PKR 1,999", body: "240 GSM cotton, boxy fit, black and sand." },
          { name: "FPS Tee, PKR 1,799", body: "The 30 FPS mission, printed on the back." },
        ],
      },
      {
        title: "Hoodies",
        icon: "heart",
        items: [{ name: "Stream Hoodie, PKR 3,499", body: "Brushed fleece, kangaroo pocket, sizes S to XXL." }],
      },
    ],
    cta: { title: "Shop the drop", body: "Limited run. When sizes sell out, they are gone.", button: "Shop the drop" },
    contact: { website: "wasigaming.pk", email: "", phone: "+92 300 5566778" },
  },
  tree: [
    photo("merch-drop-photo", { x: 640, y: 72, w: 488, h: 560 }, "rounded"),
    boundText("merch-drop-badge", { x: 72, y: 72, w: 400, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("merch-drop-brand", { x: 72, y: 130, w: 500, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("merch-drop-lead", { x: 72, y: 200, w: 540, h: 110 }, "headline.lead", { size: 80, weight: 800 }),
    boundText("merch-drop-accent", { x: 72, y: 310, w: 540, h: 110 }, "headline.accent", { size: 80, weight: 800, color: "var(--accent)" }),
    boundText("merch-drop-lede", { x: 72, y: 440, w: 540, h: 84 }, "lede", { size: 26 }),
    boundText("merch-drop-areas-title", { x: 72, y: 660, w: 1056, h: 44 }, "areasTitle", { size: 34, weight: 700 }),
    boundText("merch-drop-sec-0", { x: 72, y: 724, w: 1056, h: 40 }, "areas.0.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("merch-drop-s0-i0", { x: 72, y: 770, w: 1056, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("merch-drop-s0-i0b", { x: 72, y: 806, w: 1056, h: 72 }, "areas.0.items.0.body", { size: 24 }),
    boundText("merch-drop-s0-i1", { x: 72, y: 890, w: 1056, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("merch-drop-s0-i1b", { x: 72, y: 926, w: 1056, h: 72 }, "areas.0.items.1.body", { size: 24 }),
    boundText("merch-drop-sec-1", { x: 72, y: 1030, w: 1056, h: 40 }, "areas.1.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("merch-drop-s1-i0", { x: 72, y: 1076, w: 1056, h: 36 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("merch-drop-s1-i0b", { x: 72, y: 1112, w: 1056, h: 72 }, "areas.1.items.0.body", { size: 24 }),
    pin(shape("merch-drop-cta-bg", { x: 72, y: 1240, w: 340, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("merch-drop-cta", { x: 72, y: 1260, w: 340, h: 44 }, "cta.button", { size: 30, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("merch-drop-web", { x: 440, y: 1262, w: 500, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
