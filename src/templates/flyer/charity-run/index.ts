import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Charity Run: dark flyer, huge type, three race numbers, photo strip. */
export default defineTemplate({
  id: "charity-run",
  name: "Charity Run",
  kind: "flyer",
  description: "A dark charity run flyer with huge type and three race numbers",
  style: { accent: "#f59e0b", accent2: "#fde68a", paper: "#0f172a", ink: "#f8fafc", headingFont: "archivo", bodyFont: "inter" },
  sections: ["badge", "stats", "statement", "photo", "event", "cta", "contact"],
  category: "nonprofit",
  tags: ["nonprofit", "charity run", "5k", "fundraiser", "water"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "letter"],
  sampleContent: {
    brand: { name: "Paani Project", role: "Charity run", logo: "" },
    headline: { lead: "Run for", accent: "clean water." },
    statement: { lead: "Every step funds a well", accent: "in Tharparkar." },
    stats: [
      { value: "5K", label: "Run distance" },
      { value: "Rs 2,000", label: "Entry fee" },
      { value: "1,000", label: "Runners" },
    ],
    event: { title: "Charity run", date: "Sunday, 21 December 2026", time: "Race starts 7 am", place: "Jilani Park, Lahore" },
    cta: { title: "Register to run", body: "Every entry funds a well in Tharparkar.", button: "Register to run" },
    contact: { website: "paaniproject.pk", email: "", phone: "+92 300 5551357" },
  },
  tree: [
    text("charity-run-badge", { x: 72, y: 90, w: 1056, h: 37 }, "5K CHARITY RUN", { size: 26, weight: 800, tracking: 0.2, color: "var(--accent-2)" }),
    boundText("charity-run-lead", { x: 72, y: 160, w: 1056, h: 182 }, "headline.lead", { size: 130, weight: 800 }),
    boundText("charity-run-accent", { x: 72, y: 344, w: 1056, h: 182 }, "headline.accent", { size: 130, weight: 800, color: "var(--accent)" }),
    boundText("charity-run-statement", { x: 72, y: 570, w: 1056, h: 50 }, "statement.lead", { size: 32, weight: 700 }),
    boundText("charity-run-statement-2", { x: 72, y: 624, w: 1056, h: 50 }, "statement.accent", { size: 32 }),
    boundText("charity-run-s0", { x: 72, y: 720, w: 320, h: 102 }, "stats.0.value", { size: 72, weight: 800 }),
    boundText("charity-run-s0l", { x: 72, y: 824, w: 320, h: 37 }, "stats.0.label", { size: 26 }),
    boundText("charity-run-s1", { x: 452, y: 720, w: 320, h: 102 }, "stats.1.value", { size: 72, weight: 800 }),
    boundText("charity-run-s1l", { x: 452, y: 824, w: 320, h: 37 }, "stats.1.label", { size: 26 }),
    boundText("charity-run-s2", { x: 832, y: 720, w: 320, h: 102 }, "stats.2.value", { size: 72, weight: 800 }),
    boundText("charity-run-s2l", { x: 832, y: 824, w: 320, h: 37 }, "stats.2.label", { size: 26 }),
    photo("charity-run-photo", { x: 72, y: 900, w: 1056, h: 300 }, "rounded"),
    boundText("charity-run-date", { x: 72, y: 1240, w: 1056, h: 42 }, "event.date", { size: 30, weight: 700 }),
    boundText("charity-run-time", { x: 72, y: 1284, w: 1056, h: 40 }, "event.time", { size: 28 }),
    boundText("charity-run-place", { x: 72, y: 1328, w: 1056, h: 40 }, "event.place", { size: 28 }),
    pin(shape("charity-run-cta-bg", { x: 72, y: 1400, w: 320, h: 76 }, "rect", { fill: "var(--accent)", radius: 38 }), { left: true, bottom: true }),
    pin(boundText("charity-run-cta", { x: 72, y: 1418, w: 320, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("charity-run-phone", { x: 420, y: 1418, w: 500, h: 40 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
