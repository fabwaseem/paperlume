import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, qr, shape, text } from "../../tree"

/** Thank You: centred, circle photo, a short note and a QR to the photos. */
export default defineTemplate({
  id: "thank-you",
  name: "Thank You",
  kind: "flyer",
  description: "A centred thank-you flyer with a circle photo and a QR to the gallery",
  style: { accent: "#4d7c0f", accent2: "#d9f99d", paper: "#f7fee7", ink: "#1a2e05", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "statement", "cta", "qr", "contact"],
  category: "wedding",
  tags: ["wedding", "thank you", "gratitude", "photos", "marriage"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a5"],
  sampleContent: {
    brand: { name: "Ayesha & Omar", role: "Thank you", logo: "" },
    headline: { lead: "Thank you", accent: "from the bottom of our hearts" },
    statement: { lead: "Your gift, your presence and your prayers", accent: "made our day complete." },
    cta: { title: "See our photos", body: "The full gallery from the day.", button: "See our photos" },
    contact: { website: "ayeshaomar.pk", email: "", phone: "+92 300 5551234" },
  },
  tree: [
    photo("thank-you-photo", { x: 420, y: 80, w: 360, h: 360 }, "circle"),
    boundText("thank-you-lead", { x: 72, y: 480, w: 1056, h: 140 }, "headline.lead", { size: 100, weight: 800, align: "center" }),
    boundText("thank-you-accent", { x: 72, y: 626, w: 1056, h: 62 }, "headline.accent", { size: 44, weight: 400, italic: true, color: "var(--accent)", align: "center" }),
    boundText("thank-you-statement", { x: 72, y: 730, w: 1056, h: 44 }, "statement.lead", { size: 30, align: "center" }),
    boundText("thank-you-statement-2", { x: 72, y: 778, w: 1056, h: 44 }, "statement.accent", { size: 30, align: "center" }),
    divider("thank-you-rule", 480, 860, 240),
    boundText("thank-you-brand", { x: 72, y: 900, w: 1056, h: 51 }, "brand.name", { size: 36, weight: 800, align: "center" }),
    boundText("thank-you-web", { x: 72, y: 960, w: 1056, h: 40 }, "contact.website", { size: 26, align: "center" }),
    pin(shape("thank-you-cta-bg", { x: 420, y: 1060, w: 360, h: 76 }, "rect", { fill: "var(--accent)", radius: 38 }), { hCenter: true, bottom: true }),
    pin(boundText("thank-you-cta", { x: 420, y: 1078, w: 360, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      hCenter: true,
      bottom: true,
    }),
    qr("thank-you-qr", { x: 520, y: 1200, w: 160, h: 160 }),
    text("thank-you-qr-label", { x: 72, y: 1370, w: 1056, h: 36 }, "Scan for photos", { size: 24, align: "center" }),
  ],
})
