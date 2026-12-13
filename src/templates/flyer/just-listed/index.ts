import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Just Listed: badge, price headline, big photo, three numbers, CTA. */
export default defineTemplate({
  id: "just-listed",
  name: "Just Listed",
  kind: "flyer",
  description: "A clean just-listed flyer with price, photo and key numbers",
  style: { accent: "#1d4ed8", accent2: "#93c5fd", paper: "#eff6ff", ink: "#0a1226", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["badge", "photo", "stats", "cta", "contact"],
  category: "real-estate",
  tags: ["real estate", "listing", "house", "new", "dha"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a4"],
  sampleContent: {
    brand: { name: "Haven Realty", role: "Homes in Lahore", logo: "" },
    badge: "Just listed",
    headline: { lead: "Corner house in DHA", accent: "PKR 3.8 crore" },
    lede: "Phase 5, street 12. Newly built, south facing, ready to move in.",
    stats: [
      { value: "5", label: "Bedrooms" },
      { value: "4", label: "Baths" },
      { value: "3,100", label: "Sq ft" },
    ],
    cta: { title: "Book a viewing", body: "Private viewings on weekdays.", button: "Book a viewing" },
    contact: { website: "havenrealty.pk", email: "", phone: "+92 300 7654321" },
  },
  tree: [
    text("listed-badge", { x: 72, y: 64, w: 400, h: 44 }, "JUST LISTED", { size: 28, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("listed-brand", { x: 700, y: 72, w: 428, h: 40 }, "brand.name", { size: 28, weight: 700, align: "right" }),
    boundText("listed-lead", { x: 72, y: 130, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("listed-accent", { x: 72, y: 240, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    photo("listed-photo", { x: 72, y: 370, w: 1056, h: 560 }, "rounded"),
    boundText("listed-s0", { x: 72, y: 970, w: 300, h: 70 }, "stats.0.value", { size: 56, weight: 800 }),
    boundText("listed-s0l", { x: 72, y: 1040, w: 300, h: 36 }, "stats.0.label", { size: 26 }),
    boundText("listed-s1", { x: 440, y: 970, w: 300, h: 70 }, "stats.1.value", { size: 56, weight: 800 }),
    boundText("listed-s1l", { x: 440, y: 1040, w: 300, h: 36 }, "stats.1.label", { size: 26 }),
    boundText("listed-s2", { x: 808, y: 970, w: 300, h: 70 }, "stats.2.value", { size: 56, weight: 800 }),
    boundText("listed-s2l", { x: 808, y: 1040, w: 300, h: 36 }, "stats.2.label", { size: 26 }),
    boundText("listed-lede", { x: 72, y: 1110, w: 1056, h: 80 }, "lede", { size: 28, leading: 1.4 }),
    pin(shape("listed-cta-bg", { x: 72, y: 1330, w: 340, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("listed-cta", { x: 72, y: 1352, w: 340, h: 44 }, "cta.button", { size: 30, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("listed-phone", { x: 450, y: 1352, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
