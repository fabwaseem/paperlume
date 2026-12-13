import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Class Schedule: a dark fitness story, the week's classes as a list. */
export default defineTemplate({
  id: "class-schedule",
  name: "Class Schedule",
  kind: "story",
  description: "A dark story with the week's classes, day by day",
  style: { accent: "#10b981", accent2: "#a7f3d0", paper: "#0b1a14", ink: "#ffffff", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "steps", "cta", "contact"],
  category: "fitness",
  tags: ["fitness", "gym", "classes", "schedule", "workout"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Forge Fitness", role: "Strength & conditioning", logo: "" },
    headline: { lead: "Sweat with us.", accent: "Every day." },
    stepsTitle: "This week's classes",
    steps: [
      { title: "Mon · HIIT 7 am", body: "45 minutes, all levels." },
      { title: "Wed · Strength 6 pm", body: "Barbell basics, coached." },
      { title: "Fri · Yoga 7 am", body: "Slow flow, all levels." },
      { title: "Sat · Open gym 9 am", body: "Bring a friend, free." },
    ],
    cta: { title: "Join a class", body: "First class free for new members.", button: "Join a class" },
    contact: { website: "forgefitness.pk", email: "", phone: "+92 300 1112233" },
  },
  tree: [
    boundText("class-brand", { x: 72, y: 80, w: 700, h: 48 }, "brand.name", { size: 40, weight: 800 }),
    text("class-badge", { x: 72, y: 140, w: 400, h: 40 }, "THIS WEEK", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent-2)" }),
    boundText("class-lead", { x: 72, y: 200, w: 1056, h: 130 }, "headline.lead", { size: 100, weight: 800 }),
    boundText("class-accent", { x: 72, y: 330, w: 1056, h: 130 }, "headline.accent", { size: 100, weight: 800, color: "var(--accent-2)" }),
    boundText("class-title", { x: 72, y: 520, w: 1056, h: 50 }, "stepsTitle", { size: 36, weight: 700 }),
    boundText("class-0", { x: 72, y: 600, w: 1056, h: 48 }, "steps.0.title", { size: 34, weight: 700 }),
    boundText("class-0b", { x: 72, y: 648, w: 1056, h: 44 }, "steps.0.body", { size: 28 }),
    boundText("class-1", { x: 72, y: 720, w: 1056, h: 48 }, "steps.1.title", { size: 34, weight: 700 }),
    boundText("class-1b", { x: 72, y: 768, w: 1056, h: 44 }, "steps.1.body", { size: 28 }),
    boundText("class-2", { x: 72, y: 840, w: 1056, h: 48 }, "steps.2.title", { size: 34, weight: 700 }),
    boundText("class-2b", { x: 72, y: 888, w: 1056, h: 44 }, "steps.2.body", { size: 28 }),
    boundText("class-3", { x: 72, y: 960, w: 1056, h: 48 }, "steps.3.title", { size: 34, weight: 700 }),
    boundText("class-3b", { x: 72, y: 1008, w: 1056, h: 44 }, "steps.3.body", { size: 28 }),
    photo("class-photo", { x: 72, y: 1100, w: 1056, h: 560 }, "rounded"),
    pin(shape("class-cta-bg", { x: 72, y: 1960, w: 360, h: 90 }, "rect", { fill: "var(--accent)", radius: 45 }), { left: true, bottom: true }),
    pin(boundText("class-cta", { x: 72, y: 1982, w: 360, h: 48 }, "cta.button", { size: 34, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("class-phone", { x: 470, y: 1982, w: 500, h: 48 }, "contact.phone", { size: 30 }), { left: true, bottom: true }),
  ],
})
