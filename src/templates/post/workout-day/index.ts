import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Workout of the Day: a list-led post, the four moves first, photo last. */
export default defineTemplate({
  id: "workout-day",
  name: "Workout of the Day",
  kind: "post",
  description: "A list-led daily workout post with the four moves and a photo strip",
  style: { accent: "#ea580c", accent2: "#fed7aa", paper: "#fff7ed", ink: "#431407", headingFont: "archivo", bodyFont: "inter" },
  sections: ["badge", "steps", "photo", "cta", "contact"],
  category: "fitness",
  tags: ["fitness", "workout", "wod", "training", "gym"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Forge Fitness", role: "Strength & conditioning", logo: "" },
    headline: { lead: "Leg day.", accent: "No shortcuts." },
    badge: "Tuesday · Leg day",
    stepsTitle: "Today's workout",
    steps: [
      { title: "Back squat", body: "5 sets of 5, rest 3 minutes between sets." },
      { title: "Romanian deadlift", body: "4 sets of 8, slow on the way down." },
      { title: "Walking lunge", body: "3 sets of 20 steps, dumbbells in hand." },
      { title: "Calf raise", body: "4 sets of 15, full stretch at the bottom." },
    ],
    cta: { title: "Save this workout", body: "Follow for a new workout every morning.", button: "Save this workout" },
    contact: { website: "forgefitness.pk", email: "", phone: "+92 300 1112233" },
  },
  tree: [
    boundText("wod-brand", { x: 72, y: 64, w: 1056, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("wod-badge", { x: 72, y: 120, w: 1056, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("wod-lead", { x: 72, y: 180, w: 1056, h: 130 }, "headline.lead", { size: 96, weight: 800 }),
    boundText("wod-accent", { x: 72, y: 310, w: 1056, h: 130 }, "headline.accent", { size: 96, weight: 800, color: "var(--accent)" }),
    boundText("wod-steps-title", { x: 72, y: 470, w: 1056, h: 44 }, "stepsTitle", { size: 32, weight: 700 }),
    boundText("wod-step-0", { x: 72, y: 530, w: 1056, h: 40 }, "steps.0.title", { size: 28, weight: 700 }),
    boundText("wod-step-0b", { x: 72, y: 570, w: 1056, h: 36 }, "steps.0.body", { size: 24 }),
    boundText("wod-step-1", { x: 72, y: 620, w: 1056, h: 40 }, "steps.1.title", { size: 28, weight: 700 }),
    boundText("wod-step-1b", { x: 72, y: 660, w: 1056, h: 36 }, "steps.1.body", { size: 24 }),
    boundText("wod-step-2", { x: 72, y: 710, w: 1056, h: 40 }, "steps.2.title", { size: 28, weight: 700 }),
    boundText("wod-step-2b", { x: 72, y: 750, w: 1056, h: 36 }, "steps.2.body", { size: 24 }),
    boundText("wod-step-3", { x: 72, y: 800, w: 1056, h: 40 }, "steps.3.title", { size: 28, weight: 700 }),
    boundText("wod-step-3b", { x: 72, y: 840, w: 1056, h: 36 }, "steps.3.body", { size: 24 }),
    photo("wod-photo", { x: 72, y: 900, w: 1056, h: 180 }, "rounded"),
    pin(shape("wod-cta-bg", { x: 72, y: 1105, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("wod-cta", { x: 72, y: 1125, w: 320, h: 44 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("wod-phone", { x: 420, y: 1125, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
