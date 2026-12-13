import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Property Banner: wide banner, price left, photo right, numbers in a row. */
export default defineTemplate({
  id: "property-banner",
  name: "Property Banner",
  kind: "wide",
  description: "A wide property banner with the price, numbers and photo in one row",
  style: { accent: "#0f766e", accent2: "#5eead4", paper: "#f0fdfa", ink: "#0a1f1c", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["badge", "photo", "stats", "cta"],
  category: "real-estate",
  tags: ["real estate", "banner", "listing", "property", "house"],
  addedAt: "2026-12-13",
  formats: ["youtube", "slide"],
  sampleContent: {
    brand: { name: "Haven Realty", role: "Homes in Lahore", logo: "" },
    badge: "Just listed, DHA",
    headline: { lead: "Lake-view 4-bed", accent: "PKR 4.2 crore" },
    lede: "Corner plot, DHA Phase 5. Ready to move in.",
    stats: [
      { value: "4", label: "Bedrooms" },
      { value: "3", label: "Baths" },
      { value: "2,400", label: "Sq ft" },
    ],
    cta: { title: "View listing", body: "Private viewings on weekdays.", button: "View listing" },
    contact: { website: "havenrealty.pk", email: "", phone: "+92 300 7654321" },
  },
  tree: [
    boundText("banner-brand", { x: 72, y: 56, w: 500, h: 40 }, "brand.name", { size: 30, weight: 800 }),
    text("banner-badge", { x: 72, y: 110, w: 400, h: 36 }, "JUST LISTED  ·  DHA", { size: 24, weight: 800, tracking: 0.12, color: "var(--accent)" }),
    boundText("banner-lead", { x: 72, y: 160, w: 640, h: 100 }, "headline.lead", { size: 76, weight: 800 }),
    boundText("banner-accent", { x: 72, y: 260, w: 640, h: 90 }, "headline.accent", { size: 72, weight: 800, color: "var(--accent)" }),
    boundText("banner-lede", { x: 72, y: 360, w: 600, h: 80 }, "lede", { size: 26, leading: 1.4 }),
    boundText("banner-s0", { x: 72, y: 460, w: 180, h: 56 }, "stats.0.value", { size: 44, weight: 800 }),
    boundText("banner-s0l", { x: 72, y: 516, w: 180, h: 30 }, "stats.0.label", { size: 24 }),
    boundText("banner-s1", { x: 280, y: 460, w: 180, h: 56 }, "stats.1.value", { size: 44, weight: 800 }),
    boundText("banner-s1l", { x: 280, y: 516, w: 180, h: 30 }, "stats.1.label", { size: 24 }),
    boundText("banner-s2", { x: 488, y: 460, w: 180, h: 56 }, "stats.2.value", { size: 44, weight: 800 }),
    boundText("banner-s2l", { x: 488, y: 516, w: 180, h: 30 }, "stats.2.label", { size: 24 }),
    photo("banner-photo", { x: 760, y: 56, w: 368, h: 563 }, "rounded"),
    pin(shape("banner-cta-bg", { x: 72, y: 580, w: 260, h: 64 }, "rect", { fill: "var(--accent)", radius: 32 }), { left: true, bottom: true }),
    pin(boundText("banner-cta", { x: 72, y: 594, w: 260, h: 36 }, "cta.button", { size: 26, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
  ],
})
