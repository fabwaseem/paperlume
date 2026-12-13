import { defineTemplate } from "../../types"
import { boundText, divider, pin, qr, shape } from "../../tree"

/** Collab Call: an accent band up top, the kinds of collabs wanted, a pitch line and a QR code. */
export default defineTemplate({
  id: "collab",
  name: "Collab Call",
  kind: "flyer",
  description: "An open call for collaborations, with the dream collabs listed and a QR code to pitch",
  style: { accent: "#be185d", accent2: "#fbcfe8", paper: "#fdf2f8", ink: "#500724", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "areas", "statement", "qr", "cta", "contact"],
  category: "creator",
  tags: ["collab", "collaboration", "partnership", "creator", "brands"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "letter"],
  sampleContent: {
    brand: { name: "Ayesha Creates", role: "Lifestyle and tech on YouTube", logo: "" },
    headline: { lead: "Let's make", accent: "something together." },
    lede: "I am booking collaborations for January, from one video to a full series.",
    badge: "Open collab",
    areasTitle: "Looking for",
    areas: [
      {
        title: "Dream collabs",
        icon: "users",
        items: [
          { name: "Tech brands in Pakistan", body: "Phones, laptops and apps my audience actually uses." },
          { name: "Lahore cafes and studios", body: "Filming spots with good light and better chai." },
        ],
      },
    ],
    statement: { lead: "One video, one series, one launch,", accent: "tell me what you are building." },
    cta: { title: "Pitch me your idea", body: "Send your idea and your timeline. I reply within a week.", button: "Pitch me" },
    contact: { website: "ayeshacreates.pk", email: "hello@ayeshacreates.pk", phone: "+92 300 2233445" },
  },
  tree: [
    shape("collab-band", { x: 0, y: 0, w: 1200, h: 260 }, "rect", { fill: "var(--accent)" }),
    boundText("collab-brand", { x: 72, y: 64, w: 700, h: 44 }, "brand.name", { size: 34, weight: 800, color: "#ffffff" }),
    boundText("collab-badge", { x: 72, y: 120, w: 600, h: 36 }, "badge", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent-2)" }),
    boundText("collab-lead", { x: 72, y: 300, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("collab-accent", { x: 72, y: 410, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("collab-lede", { x: 72, y: 540, w: 1000, h: 84 }, "lede", { size: 28 }),
    boundText("collab-areas-title", { x: 72, y: 660, w: 1056, h: 44 }, "areasTitle", { size: 34, weight: 700 }),
    boundText("collab-sec-0", { x: 72, y: 724, w: 1056, h: 40 }, "areas.0.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("collab-s0-i0", { x: 72, y: 770, w: 1056, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("collab-s0-i0b", { x: 72, y: 806, w: 1056, h: 72 }, "areas.0.items.0.body", { size: 24 }),
    boundText("collab-s0-i1", { x: 72, y: 890, w: 1056, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("collab-s0-i1b", { x: 72, y: 926, w: 1056, h: 72 }, "areas.0.items.1.body", { size: 24 }),
    boundText("collab-stmt", { x: 72, y: 1040, w: 1056, h: 56 }, "statement.lead", { size: 36, weight: 700 }),
    boundText("collab-stmt2", { x: 72, y: 1096, w: 1056, h: 56 }, "statement.accent", { size: 36, weight: 700, color: "var(--accent)" }),
    divider("collab-rule", 72, 1180, 1056),
    qr("collab-qr", { x: 72, y: 1230, w: 150, h: 150 }),
    boundText("collab-cta-title", { x: 260, y: 1250, w: 700, h: 48 }, "cta.title", { size: 34, weight: 700 }),
    boundText("collab-cta-body", { x: 260, y: 1300, w: 600, h: 72 }, "cta.body", { size: 26 }),
    pin(shape("collab-cta-bg", { x: 880, y: 1260, w: 260, h: 72 }, "rect", { fill: "var(--accent)", radius: 36 }), { right: true, bottom: true }),
    pin(boundText("collab-cta", { x: 880, y: 1278, w: 260, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      right: true,
      bottom: true,
    }),
    pin(boundText("collab-web", { x: 260, y: 1400, w: 600, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
