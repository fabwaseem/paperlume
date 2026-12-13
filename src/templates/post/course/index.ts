import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Course Launch: an education post with the syllabus as a list. */
export default defineTemplate({
  id: "course",
  name: "Course Launch",
  kind: "post",
  description: "A course announcement post with the syllabus up front",
  style: { accent: "#2563eb", accent2: "#93c5fd", paper: "#f6f9ff", ink: "#0a1226", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "steps", "cta", "contact"],
  category: "education",
  tags: ["education", "course", "learn", "class", "school"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Studio School", role: "Design courses, online", logo: "" },
    headline: { lead: "Design in", accent: "eight weeks." },
    stepsTitle: "What you'll learn",
    steps: [
      { title: "Week 1–2 · Layout & type", body: "" },
      { title: "Week 3–5 · Colour & grids", body: "" },
      { title: "Week 6–8 · A portfolio piece", body: "" },
    ],
    cta: { title: "Enrol now", body: "Cohort starts in January.", button: "Enrol now" },
    contact: { website: "studioschool.pk", email: "", phone: "+92 300 4445566" },
  },
  tree: [
    text("course-badge", { x: 72, y: 72, w: 400, h: 44 }, "NEW COURSE", { size: 28, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("course-lead", { x: 72, y: 140, w: 1056, h: 120 }, "headline.lead", { size: 100, weight: 800 }),
    boundText("course-accent", { x: 72, y: 260, w: 1056, h: 120 }, "headline.accent", { size: 100, weight: 800, color: "var(--accent)" }),
    photo("course-photo", { x: 72, y: 420, w: 1056, h: 400 }, "rounded"),
    boundText("course-title", { x: 72, y: 860, w: 1056, h: 44 }, "stepsTitle", { size: 32, weight: 700 }),
    boundText("course-0", { x: 72, y: 912, w: 1056, h: 40 }, "steps.0.title", { size: 28, weight: 700 }),
    boundText("course-1", { x: 72, y: 952, w: 1056, h: 40 }, "steps.1.title", { size: 28, weight: 700 }),
    boundText("course-2", { x: 72, y: 992, w: 1056, h: 40 }, "steps.2.title", { size: 28, weight: 700 }),
    pin(shape("course-cta-bg", { x: 72, y: 1070, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("course-cta", { x: 72, y: 1090, w: 320, h: 44 }, "cta.button", { size: 32, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("course-web", { x: 430, y: 1090, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
