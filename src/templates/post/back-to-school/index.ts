import { defineTemplate } from "../../types"
import { boundText, icon, photo, pin, shape, text } from "../../tree"

/** Back to School: an August/September post for a shop or a school. */
export default defineTemplate({
  id: "back-to-school",
  name: "Back to School",
  kind: "post",
  description: "A bright back-to-school post with a checklist and a photo",
  style: { accent: "#2563eb", accent2: "#fbbf24", paper: "#f6f9ff", ink: "#0a1226", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "steps", "cta"],
  category: "seasonal",
  months: [8, 9],
  tags: ["school", "students", "august", "september", "sale", "seasonal"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "The Study Room", role: "Stationery & supplies", logo: "" },
    headline: { lead: "Ready for", accent: "the new term." },
    lede: "Everything on the list, in one bag, at one price.",
    stepsTitle: "In the bag",
    steps: [
      { title: "Notebooks", body: "Four ruled, one dotted, recycled paper." },
      { title: "Pens", body: "Six colours that actually write." },
      { title: "A sturdy bag", body: "Built to survive the year." },
    ],
    cta: { title: "Bundle and save", body: "All three for less than buying separately.", button: "Shop bundles" },
  },
  tree: [
    pin(shape("bts-bg", { x: 0, y: 0, w: 1200, h: 1200 }, "rect", { fill: "var(--paper)" }), { left: true, right: true, top: true, bottom: true }),
    photo("bts-photo", { x: 640, y: 0, w: 560, h: 520 }, "blob"),
    icon("bts-icon", { x: 72, y: 72, w: 52, h: 52 }, "sparkles", "var(--accent)"),
    boundText("bts-brand", { x: 140, y: 78, w: 460, h: 38 }, "brand.name", { size: 26, weight: 800 }),
    text("bts-kicker", { x: 72, y: 200, w: 560, h: 40 }, "BACK TO SCHOOL", { size: 24, weight: 800, tracking: 0.16, color: "var(--accent)" }),
    boundText("bts-lead", { x: 72, y: 260, w: 600, h: 170 }, "headline.lead", { size: 92, weight: 800, leading: 1 }),
    boundText("bts-accent", { x: 72, y: 420, w: 600, h: 130 }, "headline.accent", { size: 78, weight: 800, color: "var(--accent)", leading: 1 }),
    boundText("bts-lede", { x: 72, y: 580, w: 520, h: 80 }, "lede", { size: 26, leading: 1.45, color: "var(--muted)" }),
    boundText("bts-steps-title", { x: 72, y: 760, w: 500, h: 38 }, "stepsTitle", { size: 26, weight: 800, tracking: 0.08 }),
    boundText("bts-step-0", { x: 72, y: 820, w: 500, h: 34 }, "steps.0.title", { size: 26, weight: 700 }),
    boundText("bts-step-0b", { x: 72, y: 854, w: 500, h: 30 }, "steps.0.body", { size: 20, color: "var(--muted)" }),
    boundText("bts-step-1", { x: 72, y: 900, w: 500, h: 34 }, "steps.1.title", { size: 26, weight: 700 }),
    boundText("bts-step-1b", { x: 72, y: 934, w: 500, h: 30 }, "steps.1.body", { size: 20, color: "var(--muted)" }),
    boundText("bts-step-2", { x: 72, y: 980, w: 500, h: 34 }, "steps.2.title", { size: 26, weight: 700 }),
    boundText("bts-step-2b", { x: 72, y: 1014, w: 500, h: 30 }, "steps.2.body", { size: 20, color: "var(--muted)" }),
    shape("bts-cta-bg", { x: 72, y: 1080, w: 400, h: 80 }, "rect", { fill: "var(--ink)", radius: 40 }),
    boundText("bts-cta", { x: 72, y: 1098, w: 400, h: 44 }, "cta.button", { size: 28, weight: 800, align: "center", color: "var(--accent-2)" }),
  ],
})
