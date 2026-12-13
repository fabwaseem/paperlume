import { defineTemplate } from "../../types"
import { boundText, icon, photo, pin, shape } from "../../tree"

/**
 * Pinterest Pin: a tall 2:3 pin. A photo fills the top two thirds, with a
 * bold headline and a call to action over the paper below. Laid out at
 * 1200 × 1800.
 */
export default defineTemplate({
  id: "pinterest-pin",
  name: "Pinterest Pin",
  kind: "flyer",
  format: "pinterest",
  description: "A tall pin with a big photo, a hook and a save button",
  style: { accent: "#e11d74", accent2: "#fbcfe8", paper: "#fff6fa", ink: "#1f0d16", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "cta"],
  category: "creator",
  tags: ["pinterest", "pin", "recipe", "blog", "traffic", "tall"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "The Slow Table", role: "Recipes worth the wait", logo: "" },
    headline: { lead: "The 20-minute", accent: "weeknight pasta." },
    lede: "Five ingredients, one pan, and a trick that makes it taste slow-cooked.",
    cta: { title: "Save this recipe", body: "Tap to save it for later.", button: "Save recipe" },
  },
  tree: [
    photo("pin-photo", { x: 0, y: 0, w: 1200, h: 1100 }),
    icon("pin-mark", { x: 64, y: 1208, w: 40, h: 40 }, "sparkles"),
    boundText("pin-brand", { x: 116, y: 1204, w: 700, h: 30 }, "brand.name", { size: 22, weight: 700, tracking: 0.08 }),
    boundText("pin-lead", { x: 64, y: 1280, w: 1072, h: 160 }, "headline.lead", { size: 88, weight: 800, leading: 1.02 }),
    boundText("pin-accent", { x: 64, y: 1390, w: 1072, h: 130 }, "headline.accent", { size: 84, weight: 800, color: "var(--accent)", leading: 1.02 }),
    boundText("pin-lede", { x: 64, y: 1540, w: 900, h: 64 }, "lede", { size: 26, leading: 1.4, color: "var(--muted)" }),
    pin(shape("pin-cta-bg", { x: 64, y: 1650, w: 320, h: 76 }, "rect", { fill: "var(--accent)", radius: 38 }), { left: true, bottom: true }),
    pin(boundText("pin-cta", { x: 64, y: 1670, w: 320, h: 40 }, "cta.button", { size: 28, weight: 700, align: "center", color: "var(--on-accent)" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("pin-web", { x: 430, y: 1670, w: 500, h: 36 }, "contact.website", { size: 24, color: "var(--muted)" }), { left: true, bottom: true }),
  ],
})
