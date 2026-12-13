import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** New Listing: side photo, tall price column, numbers, CTA. */
export default defineTemplate({
  id: "new-listing",
  name: "New Listing",
  kind: "post",
  description: "A square new-listing post with a side photo and the price up front",
  style: { accent: "#1e40af", accent2: "#93c5fd", paper: "#ffffff", ink: "#0a1226", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["badge", "photo", "stats", "cta", "contact"],
  category: "real-estate",
  tags: ["real estate", "listing", "house", "new", "dha"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-34"],
  sampleContent: {
    brand: { name: "Haven Realty", role: "Homes in Lahore", logo: "" },
    badge: "New listing",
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
    photo("new-photo", { x: 640, y: 72, w: 488, h: 760 }, "rounded"),
    boundText("new-badge", { x: 72, y: 72, w: 520, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.1, color: "var(--accent)" }),
    boundText("new-brand", { x: 72, y: 122, w: 520, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("new-lead", { x: 72, y: 190, w: 520, h: 240 }, "headline.lead", { size: 80, weight: 800 }),
    boundText("new-accent", { x: 72, y: 430, w: 520, h: 240 }, "headline.accent", { size: 80, weight: 800, color: "var(--accent)" }),
    boundText("new-s0", { x: 72, y: 700, w: 160, h: 70 }, "stats.0.value", { size: 56, weight: 800 }),
    boundText("new-s0l", { x: 72, y: 770, w: 160, h: 36 }, "stats.0.label", { size: 24 }),
    boundText("new-s1", { x: 250, y: 700, w: 160, h: 70 }, "stats.1.value", { size: 56, weight: 800 }),
    boundText("new-s1l", { x: 250, y: 770, w: 160, h: 36 }, "stats.1.label", { size: 24 }),
    boundText("new-s2", { x: 428, y: 700, w: 180, h: 70 }, "stats.2.value", { size: 56, weight: 800 }),
    boundText("new-s2l", { x: 428, y: 770, w: 180, h: 36 }, "stats.2.label", { size: 24 }),
    boundText("new-lede", { x: 72, y: 840, w: 520, h: 110 }, "lede", { size: 26, leading: 1.4 }),
    pin(shape("new-cta-bg", { x: 72, y: 1020, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("new-cta", { x: 72, y: 1040, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("new-web", { x: 430, y: 1040, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
