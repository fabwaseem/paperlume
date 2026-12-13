import { defineTemplate } from "../../types"
import { boundText, photo, pin, qr, shape } from "../../tree"

/**
 * Name Badge: 90 × 60 mm landscape, made to be bulk-filled from a
 * delegate list. An accent band carries the event, the photo sits in
 * a circle, and the QR code checks the wearer in. Laid out at
 * 1200 × 800.
 */
export default defineTemplate({
  id: "name-badge",
  name: "Name Badge",
  kind: "card",
  format: "name-badge",
  formats: ["name-badge", "business-card"],
  description: "A delegate badge with photo and QR check-in, ready for a spreadsheet of names",
  style: { accent: "#1d4ed8", accent2: "#dbeafe", paper: "#ffffff", ink: "#0f172a", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["badge", "greeting", "photo", "qr"],
  category: "bulk",
  tags: ["name badge", "badge", "delegate", "conference", "event", "bulk", "print"],
  addedAt: "2026-12-14",
  bulk: {
    fields: [
      { path: "greeting.title", label: "Name", sample: "Ayesha Khan" },
      { path: "greeting.subtitle", label: "Role", sample: "Product designer" },
      { path: "headline.lead", label: "Organisation", sample: "Northline Studio" },
      { path: "brand.name", label: "Event", sample: "Design Summit 2027" },
      { path: "badge", label: "Pass type", sample: "Speaker" },
      { path: "__photo", label: "Photo", sample: "ayesha-khan.jpg" },
      { path: "qr.url", label: "QR link", sample: "https://example.com/checkin/ayesha" },
    ],
  },
  sampleContent: {
    brand: { name: "Design Summit 2027", role: "Lahore · March", logo: "" },
    headline: { lead: "Northline Studio", accent: "" },
    greeting: { title: "Ayesha Khan", subtitle: "Product designer" },
    badge: "Speaker",
    qr: { url: "https://example.com/checkin", label: "Check in" },
  },
  tree: [
    pin(shape("badge-band", { x: 0, y: 0, w: 1200, h: 150 }, "rect", { fill: "var(--accent)" }), { left: true, right: true, top: true }),
    boundText("badge-event", { x: 64, y: 42, w: 760, h: 44 }, "brand.name", { size: 36, weight: 800, color: "var(--paper)" }),
    boundText("badge-when", { x: 64, y: 92, w: 760, h: 32 }, "brand.role", { size: 22, color: "var(--paper)" }),
    pin(shape("badge-pass-bg", { x: 900, y: 44, w: 236, h: 62 }, "rect", { fill: "var(--paper)", radius: 31 }), { right: true }),
    pin(boundText("badge-pass", { x: 900, y: 58, w: 236, h: 36 }, "badge", { size: 24, weight: 800, align: "center", color: "var(--accent)" }), { right: true }),
    photo("badge-photo", { x: 64, y: 230, w: 300, h: 300 }, "circle"),
    boundText("badge-name", { x: 420, y: 260, w: 560, h: 90 }, "greeting.title", { size: 64, weight: 800, leading: 1.05 }),
    boundText("badge-role", { x: 420, y: 360, w: 560, h: 44 }, "greeting.subtitle", { size: 32, color: "var(--accent)" }),
    boundText("badge-org", { x: 420, y: 416, w: 560, h: 40 }, "headline.lead", { size: 26 }),
    pin(qr("badge-qr", { x: 1000, y: 560, w: 136, h: 136 }), { right: true, bottom: true }),
    pin(boundText("badge-qr-label", { x: 952, y: 708, w: 232, h: 30 }, "qr.label", { size: 20, align: "center" }), { right: true, bottom: true }),
  ],
})
