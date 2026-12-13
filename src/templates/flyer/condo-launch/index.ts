import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Condo Launch: launch headline, photo, booking in three steps, deposit. */
export default defineTemplate({
  id: "condo-launch",
  name: "Condo Launch",
  kind: "flyer",
  description: "A launch flyer for a new condo block with booking steps and deposit",
  style: { accent: "#b45309", accent2: "#fde68a", paper: "#fff7ed", ink: "#241505", headingFont: "outfit", bodyFont: "inter" },
  sections: ["badge", "photo", "steps", "stats", "cta", "contact"],
  category: "real-estate",
  tags: ["real estate", "condo", "launch", "new build", "apartments"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a4"],
  sampleContent: {
    brand: { name: "Skyline Residences", role: "New condos, Gulberg", logo: "" },
    badge: "Now launching",
    headline: { lead: "Skyline Residences,", accent: "Gulberg's new address." },
    stepsTitle: "Booking in three steps",
    steps: [
      { title: "Pick your floor", body: "One to three beds, city or park facing." },
      { title: "Pay 10% to book", body: "Easy instalments over 24 months." },
      { title: "Move in by 2028", body: "Possession on completion, no hidden charges." },
    ],
    stats: [{ value: "10%", label: "booking deposit, rest on possession" }],
    cta: { title: "Book your unit", body: "Launch prices hold until the end of the month.", button: "Book your unit" },
    contact: { website: "skylineresidences.pk", email: "", phone: "+92 321 9900112" },
  },
  tree: [
    text("condo-badge", { x: 72, y: 64, w: 500, h: 44 }, "NOW LAUNCHING", { size: 28, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("condo-brand", { x: 700, y: 72, w: 428, h: 40 }, "brand.name", { size: 28, weight: 700, align: "right" }),
    boundText("condo-lead", { x: 72, y: 130, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("condo-accent", { x: 72, y: 240, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    photo("condo-photo", { x: 72, y: 370, w: 1056, h: 420 }, "rounded"),
    boundText("condo-steps-t", { x: 72, y: 830, w: 1056, h: 44 }, "stepsTitle", { size: 34, weight: 700 }),
    boundText("condo-s0", { x: 72, y: 890, w: 1056, h: 44 }, "steps.0.title", { size: 32, weight: 700 }),
    boundText("condo-s0b", { x: 72, y: 934, w: 1056, h: 40 }, "steps.0.body", { size: 26 }),
    boundText("condo-s1", { x: 72, y: 1010, w: 1056, h: 44 }, "steps.1.title", { size: 32, weight: 700 }),
    boundText("condo-s1b", { x: 72, y: 1054, w: 1056, h: 40 }, "steps.1.body", { size: 26 }),
    boundText("condo-s2", { x: 72, y: 1130, w: 1056, h: 44 }, "steps.2.title", { size: 32, weight: 700 }),
    boundText("condo-s2b", { x: 72, y: 1174, w: 1056, h: 40 }, "steps.2.body", { size: 26 }),
    boundText("condo-stat", { x: 72, y: 1250, w: 200, h: 70 }, "stats.0.value", { size: 56, weight: 800, color: "var(--accent)" }),
    boundText("condo-stat-l", { x: 290, y: 1268, w: 600, h: 40 }, "stats.0.label", { size: 28 }),
    pin(shape("condo-cta-bg", { x: 72, y: 1380, w: 340, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("condo-cta", { x: 72, y: 1402, w: 340, h: 44 }, "cta.button", { size: 30, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("condo-phone", { x: 450, y: 1402, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
