import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Swim Lessons: photo top, two-column lesson list for kids and adults. */
export default defineTemplate({
  id: "swim-lessons",
  name: "Swim Lessons",
  kind: "flyer",
  description: "A friendly swim school flyer with lesson levels for kids and adults",
  style: { accent: "#0284c7", accent2: "#bae6fd", paper: "#f0f9ff", ink: "#082f49", headingFont: "bricolage", bodyFont: "inter" },
  sections: ["photo", "badge", "areas", "cta", "contact"],
  category: "fitness",
  tags: ["fitness", "swimming", "lessons", "kids", "pool"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a5"],
  sampleContent: {
    brand: { name: "BlueWave Swim School", role: "Swim lessons, DHA Lahore", logo: "" },
    headline: { lead: "Learn to swim.", accent: "At any age." },
    badge: "Heated pool · All levels",
    areasTitle: "Lessons for every level",
    areas: [
      {
        title: "Kids",
        icon: "star",
        items: [
          { name: "Little Splashers", body: "Ages 4 to 7, water confidence first." },
          { name: "Junior strokes", body: "Ages 8 to 12, freestyle and backstroke." },
        ],
      },
      {
        title: "Adults",
        icon: "heart",
        items: [
          { name: "First strokes", body: "Never swam before? Start here, gently." },
          { name: "Stroke clinic", body: "Refine freestyle, breaststroke and turns." },
        ],
      },
    ],
    cta: { title: "Book a trial lesson", body: "First lesson half price this month.", button: "Book a trial" },
    contact: { website: "bluewaveswim.pk", email: "", phone: "+92 300 4455667" },
  },
  tree: [
    photo("swim-photo", { x: 72, y: 64, w: 1056, h: 420 }, "rounded"),
    boundText("swim-brand", { x: 72, y: 520, w: 1056, h: 48 }, "brand.name", { size: 38, weight: 800 }),
    boundText("swim-badge", { x: 72, y: 580, w: 1056, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("swim-lead", { x: 72, y: 640, w: 1056, h: 130 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("swim-accent", { x: 72, y: 770, w: 1056, h: 130 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("swim-areas-title", { x: 72, y: 930, w: 1056, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("swim-sec-0", { x: 72, y: 990, w: 500, h: 40 }, "areas.0.title", { size: 30, weight: 700 }),
    boundText("swim-s0-i0", { x: 72, y: 1036, w: 500, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("swim-s0-i0b", { x: 72, y: 1072, w: 500, h: 72 }, "areas.0.items.0.body", { size: 24 }),
    boundText("swim-s0-i1", { x: 72, y: 1152, w: 500, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("swim-s0-i1b", { x: 72, y: 1188, w: 500, h: 72 }, "areas.0.items.1.body", { size: 24 }),
    boundText("swim-sec-1", { x: 640, y: 990, w: 488, h: 40 }, "areas.1.title", { size: 30, weight: 700 }),
    boundText("swim-s1-i0", { x: 640, y: 1036, w: 488, h: 36 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("swim-s1-i0b", { x: 640, y: 1072, w: 488, h: 72 }, "areas.1.items.0.body", { size: 24 }),
    boundText("swim-s1-i1", { x: 640, y: 1152, w: 488, h: 36 }, "areas.1.items.1.name", { size: 28, weight: 700 }),
    boundText("swim-s1-i1b", { x: 640, y: 1188, w: 488, h: 72 }, "areas.1.items.1.body", { size: 24 }),
    pin(shape("swim-cta-bg", { x: 72, y: 1330, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("swim-cta", { x: 72, y: 1350, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("swim-phone", { x: 440, y: 1350, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
