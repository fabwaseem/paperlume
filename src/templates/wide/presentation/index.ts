import { defineTemplate } from "../../types"
import { boundText, icon, pin, shape, text } from "../../tree"

/**
 * Presentation: a 16:9 title slide. The headline on the left, a numbered
 * agenda on the right, and the presenter's name at the foot.
 */
export default defineTemplate({
  id: "presentation",
  name: "Presentation",
  kind: "wide",
  format: "slide",
  description: "A clean title slide with an agenda and the presenter",
  style: { accent: "#7c5cfc", accent2: "#c4b5fd", paper: "#f7f5ff", ink: "#15131f", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["steps", "contact"],
  category: "saas",
  tags: ["slide", "presentation", "deck", "pitch", "talk", "16:9"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Waseem Anjum", role: "Full stack & AI automation", logo: "" },
    headline: { lead: "From prompt", accent: "to production." },
    lede: "What it takes to run AI features real people can rely on.",
    stepsTitle: "Today",
    steps: [
      { title: "01 · The demo trap", body: "Why a good prompt is not a product." },
      { title: "02 · The pipeline", body: "Queues, retries and human review." },
      { title: "03 · The proof", body: "What we measured after launch." },
    ],
    cta: { title: "Questions", body: "Ask anything at the end.", button: "Slides and notes" },
  },
  tree: [
    pin(shape("deck-band", { x: 0, y: 0, w: 1200, h: 675 }, "rect", { fill: "var(--paper)" }), { left: true, right: true, top: true, bottom: true }),
    pin(shape("deck-panel", { x: 760, y: 0, w: 440, h: 675 }, "rect", { fill: "var(--ink)" }), { right: true, top: true, bottom: true }),
    icon("deck-mark", { x: 64, y: 56, w: 44, h: 44 }, "sparkles", "var(--accent)"),
    boundText("deck-brand", { x: 120, y: 54, w: 500, h: 32 }, "brand.name", { size: 24, weight: 700 }),
    boundText("deck-role", { x: 120, y: 86, w: 500, h: 26 }, "brand.role", { size: 17, color: "var(--muted)" }),
    boundText("deck-lead", { x: 64, y: 190, w: 660, h: 110 }, "headline.lead", { size: 72, weight: 800, leading: 1.02 }),
    boundText("deck-accent", { x: 64, y: 300, w: 660, h: 100 }, "headline.accent", { size: 68, weight: 800, color: "var(--accent)", leading: 1.02 }),
    boundText("deck-lede", { x: 64, y: 430, w: 620, h: 64 }, "lede", { size: 24, leading: 1.4, color: "var(--muted)" }),
    text("deck-agenda", { x: 812, y: 62, w: 324, h: 30 }, "TODAY", { size: 18, weight: 800, tracking: 0.18, color: "var(--accent-2)" }),
    boundText("deck-step-0", { x: 812, y: 120, w: 324, h: 34 }, "steps.0.title", { size: 22, weight: 700, color: "var(--paper)" }),
    boundText("deck-step-0b", { x: 812, y: 154, w: 324, h: 54 }, "steps.0.body", { size: 18, leading: 1.35, color: "var(--accent-2)" }),
    boundText("deck-step-1", { x: 812, y: 240, w: 324, h: 34 }, "steps.1.title", { size: 22, weight: 700, color: "var(--paper)" }),
    boundText("deck-step-1b", { x: 812, y: 274, w: 324, h: 54 }, "steps.1.body", { size: 18, leading: 1.35, color: "var(--accent-2)" }),
    boundText("deck-step-2", { x: 812, y: 360, w: 324, h: 34 }, "steps.2.title", { size: 22, weight: 700, color: "var(--paper)" }),
    boundText("deck-step-2b", { x: 812, y: 394, w: 324, h: 54 }, "steps.2.body", { size: 18, leading: 1.35, color: "var(--accent-2)" }),
    pin(boundText("deck-web", { x: 812, y: 620, w: 324, h: 26 }, "contact.website", { size: 17, color: "var(--accent-2)" }), { right: true, bottom: true }),
    pin(boundText("deck-cta", { x: 64, y: 620, w: 500, h: 26 }, "cta.title", { size: 17, weight: 700, color: "var(--accent)" }), { left: true, bottom: true }),
  ],
})
