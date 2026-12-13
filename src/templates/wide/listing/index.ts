import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Listing Banner: a wide property banner, text left, photo right. */
export default defineTemplate({
  id: "listing",
  name: "Listing Banner",
  kind: "wide",
  description: "A wide banner for one property, price and size included",
  style: { accent: "#0e7490", accent2: "#67e8f9", paper: "#ffffff", ink: "#0a1a1f", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "stats", "cta"],
  category: "real-estate",
  tags: ["real estate", "banner", "listing", "property", "house"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Haven Realty", role: "Homes in Lahore", logo: "" },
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
    boundText("listing-brand", { x: 72, y: 64, w: 500, h: 40 }, "brand.name", { size: 30, weight: 800 }),
    boundText("listing-lead", { x: 72, y: 130, w: 640, h: 100 }, "headline.lead", { size: 76, weight: 800 }),
    boundText("listing-accent", { x: 72, y: 230, w: 640, h: 90 }, "headline.accent", { size: 72, weight: 800, color: "var(--accent)" }),
    boundText("listing-lede", { x: 72, y: 340, w: 600, h: 100 }, "lede", { size: 28, leading: 1.4 }),
    boundText("listing-s0", { x: 72, y: 460, w: 180, h: 60 }, "stats.0.value", { size: 44, weight: 800 }),
    boundText("listing-s0l", { x: 72, y: 520, w: 180, h: 32 }, "stats.0.label", { size: 24 }),
    boundText("listing-s1", { x: 280, y: 460, w: 180, h: 60 }, "stats.1.value", { size: 44, weight: 800 }),
    boundText("listing-s1l", { x: 280, y: 520, w: 180, h: 32 }, "stats.1.label", { size: 24 }),
    boundText("listing-s2", { x: 488, y: 460, w: 180, h: 60 }, "stats.2.value", { size: 44, weight: 800 }),
    boundText("listing-s2l", { x: 488, y: 520, w: 180, h: 32 }, "stats.2.label", { size: 24 }),
    photo("listing-photo", { x: 760, y: 72, w: 368, h: 531 }, "rounded"),
    pin(shape("listing-cta-bg", { x: 72, y: 580, w: 280, h: 64 }, "rect", { fill: "var(--accent)", radius: 32 }), { left: true, bottom: true }),
    pin(boundText("listing-cta", { x: 72, y: 596, w: 280, h: 36 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
  ],
})
