import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Daily Special: a restaurant offer post, big type over a wide photo. */
export default defineTemplate({
  id: "daily-special",
  name: "Daily Special",
  kind: "post",
  description: "A loud two-for-one offer post for a restaurant",
  style: { accent: "#ff5a4e", accent2: "#ffd2c2", paper: "#fff8f5", ink: "#1d1210", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "cta", "contact"],
  category: "restaurant",
  tags: ["restaurant", "offer", "deal", "food", "special"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Olive & Ember", role: "Neighbourhood kitchen", logo: "" },
    headline: { lead: "Two for one", accent: "on every main." },
    lede: "Dine in only, today until 9 pm. No code needed.",
    cta: { title: "Order now", body: "Dine in only, today until 9 pm.", button: "Order now" },
    contact: { website: "oliveandember.pk", email: "", phone: "+92 300 1234567" },
  },
  tree: [
    text("special-badge", { x: 72, y: 72, w: 400, h: 44 }, "TODAY ONLY", { size: 28, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("special-lead", { x: 72, y: 140, w: 1056, h: 130 }, "headline.lead", { size: 110, weight: 800 }),
    boundText("special-accent", { x: 72, y: 270, w: 1056, h: 130 }, "headline.accent", { size: 110, weight: 800, color: "var(--accent)" }),
    photo("special-photo", { x: 72, y: 440, w: 1056, h: 430 }, "rounded"),
    boundText("special-lede", { x: 72, y: 900, w: 1056, h: 90 }, "lede", { size: 32, leading: 1.4 }),
    pin(shape("special-cta-bg", { x: 72, y: 1050, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("special-cta", { x: 72, y: 1070, w: 320, h: 44 }, "cta.button", { size: 32, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("special-phone", { x: 430, y: 1070, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
