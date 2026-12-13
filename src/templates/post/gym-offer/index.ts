import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Gym Offer: a post led by one big number. */
export default defineTemplate({
  id: "gym-offer",
  name: "Gym Offer",
  kind: "post",
  description: "One big discount, one photo, one call to action",
  style: { accent: "#10b981", accent2: "#a7f3d0", paper: "#f3fbf7", ink: "#0b1a14", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "stats", "cta", "contact"],
  category: "fitness",
  tags: ["fitness", "gym", "offer", "discount", "membership"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Forge Fitness", role: "Strength & conditioning", logo: "" },
    headline: { lead: "Start strong.", accent: "Stay strong." },
    stats: [{ value: "50%", label: "off your first month" }],
    lede: "No joining fee this month. Cancel anytime.",
    cta: { title: "Claim the offer", body: "No joining fee this month.", button: "Claim the offer" },
    contact: { website: "forgefitness.pk", email: "", phone: "+92 300 1112233" },
  },
  tree: [
    boundText("gym-stat", { x: 72, y: 90, w: 700, h: 150 }, "stats.0.value", { size: 150, weight: 800, color: "var(--accent)" }),
    boundText("gym-stat-l", { x: 72, y: 250, w: 700, h: 44 }, "stats.0.label", { size: 32 }),
    boundText("gym-lead", { x: 72, y: 330, w: 1056, h: 120 }, "headline.lead", { size: 96, weight: 800 }),
    boundText("gym-accent", { x: 72, y: 450, w: 1056, h: 120 }, "headline.accent", { size: 96, weight: 800, color: "var(--accent)" }),
    photo("gym-photo", { x: 72, y: 600, w: 1056, h: 380 }, "rounded"),
    boundText("gym-lede", { x: 72, y: 1010, w: 1056, h: 50 }, "lede", { size: 30 }),
    pin(shape("gym-cta-bg", { x: 72, y: 1080, w: 340, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("gym-cta", { x: 72, y: 1100, w: 340, h: 44 }, "cta.button", { size: 32, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("gym-web", { x: 450, y: 1100, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
