import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Luxury Listing: dark and gold, photo centre, numbers and a quiet CTA. */
export default defineTemplate({
  id: "luxury-listing",
  name: "Luxury Listing",
  kind: "flyer",
  description: "A dark gold luxury listing flyer for a penthouse or villa",
  style: { accent: "#c9a227", accent2: "#fde68a", paper: "#0f172a", ink: "#f8fafc", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "photo", "stats", "cta", "contact"],
  category: "real-estate",
  tags: ["real estate", "luxury", "penthouse", "villa", "premium"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "pinterest"],
  sampleContent: {
    brand: { name: "Aurum Estates", role: "Luxury homes, Lahore", logo: "" },
    badge: "Exclusive listing",
    headline: { lead: "A residence", accent: "above it all." },
    lede: "Penthouse on the 14th floor, Gulberg. Private lift, terrace, city views.",
    stats: [
      { value: "6", label: "Bedrooms" },
      { value: "5", label: "Baths" },
      { value: "5,200", label: "Sq ft" },
    ],
    cta: { title: "Request a private tour", body: "By appointment only, with the listing agent.", button: "Private tour" },
    contact: { website: "aurumestates.pk", email: "", phone: "+92 321 8877665" },
  },
  tree: [
    boundText("lux-brand", { x: 72, y: 64, w: 700, h: 48 }, "brand.name", { size: 38, weight: 800, color: "var(--accent-2)" }),
    boundText("lux-badge", { x: 800, y: 72, w: 328, h: 40 }, "badge", { size: 26, weight: 700, align: "right", color: "var(--accent-2)" }),
    boundText("lux-lead", { x: 72, y: 150, w: 1056, h: 120 }, "headline.lead", { size: 96, weight: 800 }),
    boundText("lux-accent", { x: 72, y: 270, w: 1056, h: 120 }, "headline.accent", { size: 96, weight: 800, color: "var(--accent-2)" }),
    photo("lux-photo", { x: 72, y: 420, w: 1056, h: 560 }, "rounded"),
    boundText("lux-s0", { x: 72, y: 1020, w: 300, h: 70 }, "stats.0.value", { size: 56, weight: 800, color: "var(--accent-2)" }),
    boundText("lux-s0l", { x: 72, y: 1090, w: 300, h: 36 }, "stats.0.label", { size: 26 }),
    boundText("lux-s1", { x: 440, y: 1020, w: 300, h: 70 }, "stats.1.value", { size: 56, weight: 800, color: "var(--accent-2)" }),
    boundText("lux-s1l", { x: 440, y: 1090, w: 300, h: 36 }, "stats.1.label", { size: 26 }),
    boundText("lux-s2", { x: 808, y: 1020, w: 300, h: 70 }, "stats.2.value", { size: 56, weight: 800, color: "var(--accent-2)" }),
    boundText("lux-s2l", { x: 808, y: 1090, w: 300, h: 36 }, "stats.2.label", { size: 26 }),
    boundText("lux-lede", { x: 72, y: 1160, w: 1056, h: 80 }, "lede", { size: 28, leading: 1.4 }),
    pin(shape("lux-cta-bg", { x: 72, y: 1330, w: 320, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("lux-cta", { x: 72, y: 1352, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "#0f172a", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("lux-phone", { x: 430, y: 1352, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
