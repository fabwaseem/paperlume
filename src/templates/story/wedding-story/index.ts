import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Wedding Story: a story of how the couple met, arch photo and a timeline. */
export default defineTemplate({
  id: "wedding-story",
  name: "Wedding Story",
  kind: "story",
  description: "A wedding story with an arched photo and a four-step love timeline",
  style: { accent: "#be185d", accent2: "#fbcfe8", paper: "#fffaf5", ink: "#3f1d2c", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "steps", "cta", "contact"],
  category: "wedding",
  tags: ["wedding", "story", "love story", "couple", "marriage"],
  addedAt: "2026-12-13",
  formats: ["ig-story", "phone"],
  sampleContent: {
    brand: { name: "Ayesha & Omar", role: "Wedding", logo: "" },
    headline: { lead: "How we met", accent: "and fell in love" },
    stepsTitle: "The story so far",
    steps: [
      { title: "2019 · A university fest", body: "Omar spilled chai on Ayesha's notes." },
      { title: "2021 · First trip", body: "Hunza, in the rain, sharing one umbrella." },
      { title: "2024 · The proposal", body: "Atop the Badshahi Mosque steps at sunset." },
      { title: "2026 · The wedding", body: "20 December, with everyone we love." },
    ],
    cta: { title: "Follow our story", body: "Follow along to the big day.", button: "Follow our story" },
    contact: { website: "ayeshaomar.pk", email: "", phone: "+92 300 5551234" },
  },
  tree: [
    text("wedding-story-badge", { x: 72, y: 100, w: 1056, h: 40 }, "OUR STORY", { size: 26, weight: 800, tracking: 0.2, color: "var(--accent)", align: "center" }),
    boundText("wedding-story-lead", { x: 72, y: 160, w: 1056, h: 154 }, "headline.lead", { size: 110, weight: 800, align: "center" }),
    boundText("wedding-story-accent", { x: 72, y: 322, w: 1056, h: 90 }, "headline.accent", { size: 64, weight: 400, italic: true, color: "var(--accent)", align: "center" }),
    photo("wedding-story-photo", { x: 300, y: 440, w: 600, h: 680 }, "arch"),
    boundText("wedding-story-steps-title", { x: 72, y: 1180, w: 1056, h: 51 }, "stepsTitle", { size: 36, weight: 700 }),
    boundText("wedding-story-step-0", { x: 72, y: 1250, w: 1056, h: 48 }, "steps.0.title", { size: 34, weight: 700 }),
    boundText("wedding-story-step-0b", { x: 72, y: 1298, w: 1056, h: 44 }, "steps.0.body", { size: 28 }),
    boundText("wedding-story-step-1", { x: 72, y: 1370, w: 1056, h: 48 }, "steps.1.title", { size: 34, weight: 700 }),
    boundText("wedding-story-step-1b", { x: 72, y: 1418, w: 1056, h: 44 }, "steps.1.body", { size: 28 }),
    boundText("wedding-story-step-2", { x: 72, y: 1490, w: 1056, h: 48 }, "steps.2.title", { size: 34, weight: 700 }),
    boundText("wedding-story-step-2b", { x: 72, y: 1538, w: 1056, h: 44 }, "steps.2.body", { size: 28 }),
    boundText("wedding-story-step-3", { x: 72, y: 1610, w: 1056, h: 48 }, "steps.3.title", { size: 34, weight: 700 }),
    boundText("wedding-story-step-3b", { x: 72, y: 1658, w: 1056, h: 44 }, "steps.3.body", { size: 28 }),
    pin(shape("wedding-story-cta-bg", { x: 72, y: 1960, w: 360, h: 90 }, "rect", { fill: "var(--accent)", radius: 45 }), { left: true, bottom: true }),
    pin(boundText("wedding-story-cta", { x: 72, y: 1982, w: 360, h: 48 }, "cta.button", { size: 34, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("wedding-story-phone", { x: 470, y: 1982, w: 500, h: 48 }, "contact.phone", { size: 30 }), { left: true, bottom: true }),
  ],
})
