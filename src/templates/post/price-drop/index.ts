import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Price Drop: old price, giant new price, short headline, photo, CTA. */
export default defineTemplate({
  id: "price-drop",
  name: "Price Drop",
  kind: "post",
  description: "A square price-drop post with the old price crossed out by the new one",
  style: { accent: "#dc2626", accent2: "#fca5a5", paper: "#fef2f2", ink: "#2b0a0a", headingFont: "archivo", bodyFont: "inter" },
  sections: ["badge", "stats", "photo", "cta", "contact"],
  category: "real-estate",
  tags: ["real estate", "price drop", "deal", "house", "reduced"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Haven Realty", role: "Homes in Lahore", logo: "" },
    badge: "Price drop",
    headline: { lead: "Same house,", accent: "better price." },
    stats: [{ value: "PKR 4.4 crore", label: "reduced this week" }],
    cta: { title: "View the house", body: "Reduced this week, viewings on Saturday.", button: "View the house" },
    contact: { website: "havenrealty.pk", email: "", phone: "+92 300 7654321" },
  },
  tree: [
    boundText("drop-badge", { x: 72, y: 72, w: 500, h: 44 }, "badge", { size: 28, weight: 800, tracking: 0.12, color: "var(--accent)" }),
    text("drop-was", { x: 72, y: 130, w: 800, h: 50 }, "Was PKR 5.0 crore", { size: 30 }),
    boundText("drop-stat", { x: 72, y: 190, w: 1056, h: 160 }, "stats.0.value", { size: 130, weight: 800, color: "var(--accent)" }),
    boundText("drop-stat-l", { x: 72, y: 356, w: 700, h: 44 }, "stats.0.label", { size: 30 }),
    boundText("drop-lead", { x: 72, y: 430, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("drop-accent", { x: 72, y: 540, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    photo("drop-photo", { x: 72, y: 670, w: 1056, h: 330 }, "rounded"),
    pin(shape("drop-cta-bg", { x: 72, y: 1060, w: 340, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("drop-cta", { x: 72, y: 1080, w: 340, h: 44 }, "cta.button", { size: 30, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("drop-phone", { x: 450, y: 1080, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
