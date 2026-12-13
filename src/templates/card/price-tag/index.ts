import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, qr, shape } from "../../tree"

/**
 * Price Tag: 70 × 100 mm portrait, made to be bulk-filled from a
 * product list. The photo up top, the name and details under it, the
 * price big at the foot with the offer pill and a QR code to the
 * product page. Laid out at 1200 × 1714.
 */
export default defineTemplate({
  id: "price-tag",
  name: "Price Tag",
  kind: "card",
  format: "price-tag",
  formats: ["price-tag", "a6"],
  description: "A shelf price tag with photo, offer pill and QR code, ready for a product spreadsheet",
  style: { accent: "#b91c1c", accent2: "#fee2e2", paper: "#ffffff", ink: "#1c1917", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["badge", "photo", "qr", "stats"],
  category: "bulk",
  tags: ["price tag", "tag", "retail", "shelf", "product", "bulk", "print"],
  addedAt: "2026-12-14",
  bulk: {
    fields: [
      { path: "headline.lead", label: "Product", sample: "Stoneware mug" },
      { path: "lede", label: "Details", sample: "Hand-glazed, 350 ml. Dishwasher safe." },
      { path: "stats.0.value", label: "Price", sample: "Rs 1,450" },
      { path: "badge", label: "Offer", sample: "Save 20%" },
      { path: "__photo", label: "Photo", sample: "stoneware-mug.jpg" },
      { path: "qr.url", label: "QR link", sample: "https://example.com/products/mug" },
    ],
  },
  sampleContent: {
    brand: { name: "Kiln & Co.", role: "Ceramics", logo: "" },
    headline: { lead: "Stoneware mug", accent: "" },
    lede: "Hand-glazed, 350 ml. Dishwasher safe.",
    badge: "Save 20%",
    stats: [
      { value: "Rs 1,450", label: "was Rs 1,800" },
      { value: "", label: "" },
      { value: "", label: "" },
    ],
    qr: { url: "https://example.com/products/mug", label: "See it online" },
  },
  tree: [
    pin(photo("tag-photo", { x: 0, y: 0, w: 1200, h: 640 }, "square"), { left: true, right: true, top: true }),
    shape("tag-offer-bg", { x: 64, y: 676, w: 280, h: 64 }, "rect", { fill: "var(--accent)", radius: 32 }),
    boundText("tag-offer", { x: 64, y: 692, w: 280, h: 36 }, "badge", { size: 26, weight: 800, align: "center", color: "var(--paper)" }),
    boundText("tag-name", { x: 64, y: 786, w: 1072, h: 110 }, "headline.lead", { size: 72, weight: 800, leading: 1.05 }),
    boundText("tag-details", { x: 64, y: 912, w: 1072, h: 100 }, "lede", { size: 32, leading: 1.45 }),
    divider("tag-rule", 64, 1060, 1072, "var(--accent)"),
    boundText("tag-price", { x: 64, y: 1110, w: 760, h: 120 }, "stats.0.value", { size: 96, weight: 800, color: "var(--accent)" }),
    boundText("tag-was", { x: 64, y: 1246, w: 760, h: 44 }, "stats.0.label", { size: 30 }),
    pin(qr("tag-qr", { x: 920, y: 1110, w: 216, h: 216 }), { right: true }),
    pin(boundText("tag-brand", { x: 64, y: 1560, w: 700, h: 44 }, "brand.name", { size: 32, weight: 800 }), { left: true, bottom: true }),
    pin(boundText("tag-qr-label", { x: 848, y: 1346, w: 352, h: 34 }, "qr.label", { size: 22, align: "center" }), { right: true }),
  ],
})
