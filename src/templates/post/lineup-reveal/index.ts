import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Lineup Reveal: the acts as a list, photo strip at the foot. */
export default defineTemplate({
  id: "lineup-reveal",
  name: "Lineup Reveal",
  kind: "post",
  description: "A lineup reveal post with the acts listed day by day",
  style: { accent: "#4c1d95", accent2: "#ddd6fe", paper: "#f5f3ff", ink: "#2e1065", headingFont: "unbounded", bodyFont: "inter" },
  sections: ["badge", "steps", "photo", "cta", "contact"],
  category: "events",
  tags: ["events", "lineup", "festival", "music", "concert"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Lahore Music Week", role: "Music festival, Alhamra", logo: "" },
    headline: { lead: "The lineup", accent: "is here." },
    badge: "Lineup announced",
    stepsTitle: "Three nights, nine acts",
    steps: [
      { title: "Friday · Ali Sethi", body: "Opens the week with an acoustic set." },
      { title: "Saturday · Meesha Shafi", body: "Headline set, full band, 9 pm." },
      { title: "Saturday · Bayaan", body: "Rock set straight after the headline." },
      { title: "Sunday · Strings", body: "Closing night, unplugged under the lights." },
    ],
    cta: { title: "See the full lineup", body: "Day passes from PKR 1,500.", button: "Full lineup" },
    contact: { website: "lahoremusicweek.pk", email: "", phone: "+92 300 7771234" },
  },
  tree: [
    boundText("lineup-brand", { x: 72, y: 64, w: 1056, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("lineup-badge", { x: 72, y: 130, w: 1056, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("lineup-lead", { x: 72, y: 200, w: 1056, h: 130 }, "headline.lead", { size: 96, weight: 800 }),
    boundText("lineup-accent", { x: 72, y: 330, w: 1056, h: 130 }, "headline.accent", { size: 96, weight: 800, color: "var(--accent)" }),
    boundText("lineup-steps-title", { x: 72, y: 500, w: 1056, h: 44 }, "stepsTitle", { size: 32, weight: 700 }),
    boundText("lineup-step-0", { x: 72, y: 560, w: 1056, h: 44 }, "steps.0.title", { size: 32, weight: 700 }),
    boundText("lineup-step-0b", { x: 72, y: 604, w: 1056, h: 40 }, "steps.0.body", { size: 26 }),
    boundText("lineup-step-1", { x: 72, y: 640, w: 1056, h: 44 }, "steps.1.title", { size: 32, weight: 700 }),
    boundText("lineup-step-1b", { x: 72, y: 684, w: 1056, h: 40 }, "steps.1.body", { size: 26 }),
    boundText("lineup-step-2", { x: 72, y: 720, w: 1056, h: 44 }, "steps.2.title", { size: 32, weight: 700 }),
    boundText("lineup-step-2b", { x: 72, y: 764, w: 1056, h: 40 }, "steps.2.body", { size: 26 }),
    boundText("lineup-step-3", { x: 72, y: 800, w: 1056, h: 44 }, "steps.3.title", { size: 32, weight: 700 }),
    boundText("lineup-step-3b", { x: 72, y: 844, w: 1056, h: 40 }, "steps.3.body", { size: 26 }),
    photo("lineup-photo", { x: 72, y: 910, w: 1056, h: 180 }, "rounded"),
    pin(shape("lineup-cta-bg", { x: 72, y: 1105, w: 300, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("lineup-cta", { x: 72, y: 1125, w: 300, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("lineup-web", { x: 410, y: 1125, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
