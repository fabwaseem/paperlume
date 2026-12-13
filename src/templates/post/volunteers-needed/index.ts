import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Volunteers Needed: side photo, one big number, two roles to fill. */
export default defineTemplate({
  id: "volunteers-needed",
  name: "Volunteers Needed",
  kind: "post",
  description: "A volunteers post with a side photo, a big number and two roles",
  style: { accent: "#166534", accent2: "#bbf7d0", paper: "#f0fdf4", ink: "#052e16", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "stats", "steps", "cta", "contact"],
  category: "nonprofit",
  tags: ["nonprofit", "volunteers", "help", "community", "sign up"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Hope Foundation", role: "Volunteers", logo: "" },
    headline: { lead: "Lend a hand.", accent: "Change a life." },
    stats: [{ value: "120", label: "volunteers needed" }],
    lede: "Two hours a week is enough to start.",
    stepsTitle: "What you will do",
    steps: [
      { title: "Sort donations", body: "Weekday mornings at our warehouse." },
      { title: "Teach a class", body: "Weekends, at the community centre." },
    ],
    cta: { title: "Sign up", body: "Two hours a week is enough to start.", button: "Sign up" },
    contact: { website: "hopefoundation.pk", email: "", phone: "+92 300 5554321" },
  },
  tree: [
    photo("volunteers-needed-photo", { x: 700, y: 0, w: 500, h: 1200 }),
    text("volunteers-needed-badge", { x: 72, y: 90, w: 580, h: 36 }, "VOLUNTEERS NEEDED", { size: 24, weight: 700, tracking: 0.2, color: "var(--accent)" }),
    boundText("volunteers-needed-lead", { x: 72, y: 150, w: 580, h: 101 }, "headline.lead", { size: 72, weight: 800 }),
    boundText("volunteers-needed-accent", { x: 72, y: 256, w: 580, h: 101 }, "headline.accent", { size: 72, weight: 800, color: "var(--accent)" }),
    boundText("volunteers-needed-stat", { x: 72, y: 380, w: 580, h: 168 }, "stats.0.value", { size: 120, weight: 800, color: "var(--accent)" }),
    boundText("volunteers-needed-stat-l", { x: 72, y: 556, w: 580, h: 42 }, "stats.0.label", { size: 30 }),
    boundText("volunteers-needed-lede", { x: 72, y: 620, w: 580, h: 80 }, "lede", { size: 28 }),
    boundText("volunteers-needed-steps-title", { x: 72, y: 730, w: 580, h: 48 }, "stepsTitle", { size: 34, weight: 700 }),
    boundText("volunteers-needed-step-0", { x: 72, y: 790, w: 580, h: 42 }, "steps.0.title", { size: 30, weight: 700 }),
    boundText("volunteers-needed-step-0b", { x: 72, y: 832, w: 580, h: 40 }, "steps.0.body", { size: 26 }),
    boundText("volunteers-needed-step-1", { x: 72, y: 886, w: 580, h: 42 }, "steps.1.title", { size: 30, weight: 700 }),
    boundText("volunteers-needed-step-1b", { x: 72, y: 928, w: 580, h: 40 }, "steps.1.body", { size: 26 }),
    pin(shape("volunteers-needed-cta-bg", { x: 72, y: 1010, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("volunteers-needed-cta", { x: 72, y: 1030, w: 320, h: 42 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("volunteers-needed-phone", { x: 420, y: 1030, w: 260, h: 40 }, "contact.phone", { size: 26 }), { left: true, bottom: true }),
  ],
})
