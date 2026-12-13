import { defineTemplate } from "../../types"
import { boundText, photo, pin, qr, shape } from "../../tree"

/** Grand Opening: photo top band, headline, opening weekend details and a QR. */
export default defineTemplate({
  id: "grand-opening",
  name: "Grand Opening",
  kind: "flyer",
  description: "A grand opening flyer with the opening weekend and a QR code",
  style: { accent: "#b45309", accent2: "#fde68a", paper: "#fdf8ef", ink: "#24170b", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "photo", "event", "qr", "cta", "contact"],
  category: "retail",
  tags: ["grand opening", "new shop", "bakery", "cafe", "launch"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "letter"],
  sampleContent: {
    brand: { name: "The Daily Loaf", role: "Bakery and cafe, DHA Lahore", logo: "" },
    headline: { lead: "We are open.", accent: "Come say hello." },
    lede: "Fresh bread, local coffee and a kids corner, seven days a week.",
    badge: "Now open in DHA Phase 5",
    event: { title: "Opening weekend", date: "Sat 20 and Sun 21 June", time: "9 am to 9 pm", place: "DHA Phase 5, Lahore" },
    cta: { title: "Visit us today", body: "Free chai for the first 100 visitors.", button: "Visit us today" },
    contact: { website: "dailyloaf.pk", email: "", phone: "+92 321 4567890" },
  },
  tree: [
    photo("grand-opening-photo", { x: 0, y: 0, w: 1200, h: 600 }),
    boundText("grand-opening-brand", { x: 72, y: 640, w: 800, h: 44 }, "brand.name", { size: 32, weight: 800 }),
    boundText("grand-opening-badge", { x: 72, y: 694, w: 900, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.12, color: "var(--accent)" }),
    boundText("grand-opening-lead", { x: 72, y: 760, w: 1056, h: 130 }, "headline.lead", { size: 92, weight: 800 }),
    boundText("grand-opening-accent", { x: 72, y: 890, w: 1056, h: 130 }, "headline.accent", { size: 92, weight: 800, color: "var(--accent)" }),
    boundText("grand-opening-lede", { x: 72, y: 1040, w: 1000, h: 80 }, "lede", { size: 28, leading: 1.4 }),
    boundText("grand-opening-event", { x: 72, y: 1140, w: 700, h: 44 }, "event.title", { size: 30, weight: 700 }),
    boundText("grand-opening-date", { x: 72, y: 1188, w: 340, h: 36 }, "event.date", { size: 24 }),
    boundText("grand-opening-time", { x: 430, y: 1188, w: 300, h: 36 }, "event.time", { size: 24 }),
    boundText("grand-opening-place", { x: 748, y: 1188, w: 380, h: 36 }, "event.place", { size: 24 }),
    qr("grand-opening-qr", { x: 72, y: 1260, w: 140, h: 140 }),
    pin(shape("grand-opening-cta-bg", { x: 260, y: 1290, w: 360, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("grand-opening-cta", { x: 260, y: 1310, w: 360, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("grand-opening-phone", { x: 660, y: 1310, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
