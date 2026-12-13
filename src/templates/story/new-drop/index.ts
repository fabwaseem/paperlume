import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** New Drop: a retail story, full-bleed photo over the headline. */
export default defineTemplate({
  id: "new-drop",
  name: "New Drop",
  kind: "story",
  description: "A full-bleed story for a new collection",
  style: { accent: "#ea580c", accent2: "#fed7aa", paper: "#fffaf5", ink: "#1c120b", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "cta", "contact"],
  category: "retail",
  tags: ["retail", "new", "collection", "fashion", "drop"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Thread & Co.", role: "Everyday clothing", logo: "" },
    headline: { lead: "The knit edit", accent: "has landed." },
    lede: "Six colours, sizes XS–XL, from PKR 3,499.",
    cta: { title: "Shop new in", body: "Six colours, sizes XS–XL.", button: "Shop new in" },
    contact: { website: "threadandco.pk", email: "", phone: "+92 300 5556677" },
  },
  tree: [
    photo("drop-photo", { x: 0, y: 0, w: 1200, h: 1400 }),
    text("drop-badge", { x: 72, y: 1440, w: 400, h: 44 }, "NEW DROP", { size: 28, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("drop-lead", { x: 72, y: 1500, w: 1056, h: 130 }, "headline.lead", { size: 100, weight: 800 }),
    boundText("drop-accent", { x: 72, y: 1630, w: 1056, h: 130 }, "headline.accent", { size: 100, weight: 800, color: "var(--accent)" }),
    boundText("drop-lede", { x: 72, y: 1780, w: 1056, h: 90 }, "lede", { size: 30 }),
    pin(shape("drop-cta-bg", { x: 72, y: 1960, w: 360, h: 90 }, "rect", { fill: "var(--accent)", radius: 45 }), { left: true, bottom: true }),
    pin(boundText("drop-cta", { x: 72, y: 1982, w: 360, h: 48 }, "cta.button", { size: 34, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("drop-web", { x: 470, y: 1982, w: 500, h: 48 }, "contact.website", { size: 30 }), { left: true, bottom: true }),
  ],
})
