import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Honeymoon Fund: the goal number leads, then a photo and three ways to gift. */
export default defineTemplate({
  id: "honeymoon-fund",
  name: "Honeymoon Fund",
  kind: "flyer",
  description: "A honeymoon fund flyer led by the goal, with three ways to gift",
  style: { accent: "#0369a1", accent2: "#bae6fd", paper: "#eff6ff", ink: "#0c2d48", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["stats", "photo", "steps", "cta", "contact"],
  category: "wedding",
  tags: ["wedding", "honeymoon", "fund", "gift", "travel"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a4"],
  sampleContent: {
    brand: { name: "Ayesha & Omar", role: "Honeymoon fund", logo: "" },
    headline: { lead: "Help us honeymoon", accent: "in the Maldives" },
    stats: [{ value: "Rs 4,50,000", label: "honeymoon fund goal" }],
    stepsTitle: "How to gift",
    steps: [
      { title: "Pick an experience", body: "Flights, dinners, a sunset cruise." },
      { title: "Send via JazzCash", body: "0300 5551234, Ayesha Khan." },
      { title: "Leave a note", body: "We will read every message aloud." },
    ],
    cta: { title: "Gift an experience", body: "Every gift goes to the trip.", button: "Gift an experience" },
    contact: { website: "ayeshaomar.pk", email: "", phone: "+92 300 5551234" },
  },
  tree: [
    boundText("honeymoon-fund-stat", { x: 72, y: 90, w: 1056, h: 168 }, "stats.0.value", { size: 120, weight: 800, color: "var(--accent)" }),
    boundText("honeymoon-fund-stat-l", { x: 72, y: 268, w: 1056, h: 42 }, "stats.0.label", { size: 30 }),
    boundText("honeymoon-fund-lead", { x: 72, y: 340, w: 1056, h: 101 }, "headline.lead", { size: 72, weight: 800 }),
    boundText("honeymoon-fund-accent", { x: 72, y: 448, w: 1056, h: 101 }, "headline.accent", { size: 72, weight: 400, italic: true, color: "var(--accent)" }),
    photo("honeymoon-fund-photo", { x: 72, y: 580, w: 1056, h: 340 }, "rounded"),
    boundText("honeymoon-fund-steps-title", { x: 72, y: 960, w: 1056, h: 48 }, "stepsTitle", { size: 34, weight: 700 }),
    boundText("honeymoon-fund-step-0", { x: 72, y: 1016, w: 1056, h: 42 }, "steps.0.title", { size: 30, weight: 700 }),
    boundText("honeymoon-fund-step-0b", { x: 72, y: 1058, w: 1056, h: 40 }, "steps.0.body", { size: 26 }),
    boundText("honeymoon-fund-step-1", { x: 72, y: 1112, w: 1056, h: 42 }, "steps.1.title", { size: 30, weight: 700 }),
    boundText("honeymoon-fund-step-1b", { x: 72, y: 1154, w: 1056, h: 40 }, "steps.1.body", { size: 26 }),
    boundText("honeymoon-fund-step-2", { x: 72, y: 1208, w: 1056, h: 42 }, "steps.2.title", { size: 30, weight: 700 }),
    boundText("honeymoon-fund-step-2b", { x: 72, y: 1250, w: 1056, h: 40 }, "steps.2.body", { size: 26 }),
    pin(shape("honeymoon-fund-cta-bg", { x: 72, y: 1350, w: 340, h: 76 }, "rect", { fill: "var(--accent)", radius: 38 }), { left: true, bottom: true }),
    pin(boundText("honeymoon-fund-cta", { x: 72, y: 1368, w: 340, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("honeymoon-fund-phone", { x: 440, y: 1368, w: 500, h: 40 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
