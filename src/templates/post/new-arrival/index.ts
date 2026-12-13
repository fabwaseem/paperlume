import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** New Arrival: full-bleed photo with a dark overlay panel at the bottom. */
export default defineTemplate({
  id: "new-arrival",
  name: "New Arrival",
  kind: "post",
  description: "A new arrival post over a full photo with a dark panel",
  style: { accent: "#9d174d", accent2: "#fbcfe8", paper: "#fff1f2", ink: "#2b0a1c", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["badge", "photo", "cta", "contact"],
  category: "retail",
  tags: ["new arrival", "winter", "fashion", "collection", "shop"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Style Studio", role: "Fashion store, Packages Mall", logo: "" },
    headline: { lead: "The winter edit", accent: "has landed." },
    badge: "Just landed",
    cta: { title: "Shop new arrivals", body: "Winter coats, knits and boots, in store now.", button: "Shop new arrivals" },
    contact: { website: "stylestudio.pk", email: "", phone: "+92 321 9988776" },
  },
  tree: [
    photo("new-arrival-photo", { x: 0, y: 0, w: 1200, h: 700 }),
    shape("new-arrival-panel", { x: 0, y: 700, w: 1200, h: 500 }, "rect", { fill: "var(--ink)" }),
    boundText("new-arrival-brand", { x: 72, y: 740, w: 800, h: 44 }, "brand.name", { size: 32, weight: 800, color: "var(--paper)" }),
    boundText("new-arrival-badge", { x: 72, y: 794, w: 900, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "var(--accent-2)" }),
    boundText("new-arrival-lead", { x: 72, y: 860, w: 1056, h: 115 }, "headline.lead", { size: 80, weight: 800, color: "var(--paper)" }),
    boundText("new-arrival-accent", { x: 72, y: 975, w: 1056, h: 115 }, "headline.accent", { size: 80, weight: 800, color: "var(--accent-2)" }),
    pin(shape("new-arrival-cta-bg", { x: 72, y: 1110, w: 340, h: 64 }, "rect", { fill: "var(--accent)", radius: 32 }), { left: true, bottom: true }),
    pin(boundText("new-arrival-cta", { x: 72, y: 1126, w: 340, h: 36 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("new-arrival-web", { x: 440, y: 1126, w: 500, h: 36 }, "contact.website", { size: 26, color: "var(--paper)" }), { left: true, bottom: true }),
  ],
})
