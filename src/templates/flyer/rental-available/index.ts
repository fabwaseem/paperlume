import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Rental Available: rent up front in giant type, photo, numbers, CTA. */
export default defineTemplate({
  id: "rental-available",
  name: "Rental Available",
  kind: "flyer",
  description: "A bright rental flyer led by the monthly rent and move-in date",
  style: { accent: "#0e7490", accent2: "#67e8f9", paper: "#f0f9ff", ink: "#0a1a1f", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["badge", "stats", "photo", "cta", "contact"],
  category: "real-estate",
  tags: ["real estate", "rental", "rent", "apartment", "furnished"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a5"],
  sampleContent: {
    brand: { name: "Haven Realty", role: "Homes in Lahore", logo: "" },
    badge: "For rent",
    headline: { lead: "Move in", accent: "this weekend." },
    stats: [
      { value: "Rs 85,000", label: "a month, furnished" },
      { value: "3", label: "Bedrooms" },
      { value: "2", label: "Baths" },
      { value: "1,800", label: "Sq ft" },
    ],
    cta: { title: "Book a viewing", body: "Furnished, with parking and backup power.", button: "Book a viewing" },
    contact: { website: "havenrealty.pk", email: "", phone: "+92 300 7654321" },
  },
  tree: [
    text("rent-badge", { x: 72, y: 64, w: 400, h: 44 }, "FOR RENT", { size: 28, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("rent-brand", { x: 700, y: 72, w: 428, h: 40 }, "brand.name", { size: 28, weight: 700, align: "right" }),
    boundText("rent-stat", { x: 72, y: 130, w: 1056, h: 160 }, "stats.0.value", { size: 130, weight: 800, color: "var(--accent)" }),
    boundText("rent-stat-l", { x: 72, y: 296, w: 700, h: 44 }, "stats.0.label", { size: 30 }),
    boundText("rent-lead", { x: 72, y: 370, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("rent-accent", { x: 72, y: 480, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    photo("rent-photo", { x: 72, y: 610, w: 1056, h: 480 }, "rounded"),
    boundText("rent-s1", { x: 72, y: 1130, w: 300, h: 70 }, "stats.1.value", { size: 56, weight: 800 }),
    boundText("rent-s1l", { x: 72, y: 1200, w: 300, h: 36 }, "stats.1.label", { size: 26 }),
    boundText("rent-s2", { x: 440, y: 1130, w: 300, h: 70 }, "stats.2.value", { size: 56, weight: 800 }),
    boundText("rent-s2l", { x: 440, y: 1200, w: 300, h: 36 }, "stats.2.label", { size: 26 }),
    boundText("rent-s3", { x: 808, y: 1130, w: 300, h: 70 }, "stats.3.value", { size: 56, weight: 800 }),
    boundText("rent-s3l", { x: 808, y: 1200, w: 300, h: 36 }, "stats.3.label", { size: 26 }),
    pin(shape("rent-cta-bg", { x: 72, y: 1330, w: 340, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("rent-cta", { x: 72, y: 1352, w: 340, h: 44 }, "cta.button", { size: 30, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("rent-phone", { x: 450, y: 1352, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
