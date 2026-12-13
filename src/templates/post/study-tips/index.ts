import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Study Tips: a four-habit list, a photo strip, and one focus number. */
export default defineTemplate({
  id: "study-tips",
  name: "Study Tips",
  kind: "post",
  description: "A study tips post with four habits and a focus timer stat",
  style: { accent: "#059669", accent2: "#a7f3d0", paper: "#f0fdf4", ink: "#052e1b", headingFont: "bricolage", bodyFont: "dm-sans" },
  sections: ["badge", "steps", "photo", "stats", "cta"],
  category: "education",
  tags: ["study tips", "exams", "revision", "students", "focus"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Mindful Study", role: "Study coaching for students", logo: "" },
    headline: { lead: "Study smarter,", accent: "not longer." },
    badge: "Exam season",
    stepsTitle: "Five habits that work",
    steps: [
      { title: "1 · Revise in 25-minute blocks", body: "Short bursts beat long, tired hours." },
      { title: "2 · Test yourself, do not reread", body: "Past papers reveal the gaps fast." },
      { title: "3 · Sleep before the exam", body: "Eight hours beats an all-nighter." },
      { title: "4 · Teach a friend", body: "Explaining it proves you know it." },
    ],
    stats: [{ value: "25 min", label: "focus, 5 min break, repeat." }],
    cta: { title: "Get the free guide", body: "Ten pages, no email needed.", button: "Get the free guide" },
    contact: { website: "mindfulstudy.pk", email: "", phone: "+92 300 7788990" },
  },
  tree: [
    boundText("study-tips-brand", { x: 72, y: 72, w: 800, h: 44 }, "brand.name", { size: 32, weight: 800 }),
    boundText("study-tips-badge", { x: 72, y: 126, w: 900, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("study-tips-lead", { x: 72, y: 190, w: 1056, h: 130 }, "headline.lead", { size: 92, weight: 800 }),
    boundText("study-tips-accent", { x: 72, y: 320, w: 1056, h: 130 }, "headline.accent", { size: 92, weight: 800, color: "var(--accent)" }),
    boundText("study-tips-title", { x: 72, y: 470, w: 1056, h: 44 }, "stepsTitle", { size: 32, weight: 700 }),
    boundText("study-tips-0", { x: 72, y: 530, w: 1056, h: 40 }, "steps.0.title", { size: 28, weight: 700 }),
    boundText("study-tips-0b", { x: 72, y: 570, w: 1056, h: 40 }, "steps.0.body", { size: 24 }),
    boundText("study-tips-1", { x: 72, y: 630, w: 1056, h: 40 }, "steps.1.title", { size: 28, weight: 700 }),
    boundText("study-tips-1b", { x: 72, y: 670, w: 1056, h: 40 }, "steps.1.body", { size: 24 }),
    boundText("study-tips-2", { x: 72, y: 730, w: 1056, h: 40 }, "steps.2.title", { size: 28, weight: 700 }),
    boundText("study-tips-2b", { x: 72, y: 770, w: 1056, h: 40 }, "steps.2.body", { size: 24 }),
    boundText("study-tips-3", { x: 72, y: 830, w: 1056, h: 40 }, "steps.3.title", { size: 28, weight: 700 }),
    boundText("study-tips-3b", { x: 72, y: 870, w: 1056, h: 40 }, "steps.3.body", { size: 24 }),
    photo("study-tips-photo", { x: 72, y: 950, w: 520, h: 180 }, "rounded"),
    boundText("study-tips-stat", { x: 640, y: 950, w: 488, h: 80 }, "stats.0.value", { size: 60, weight: 800, color: "var(--accent)" }),
    boundText("study-tips-stat-l", { x: 640, y: 1030, w: 488, h: 36 }, "stats.0.label", { size: 24 }),
    pin(shape("study-tips-cta-bg", { x: 640, y: 1080, w: 300, h: 64 }, "rect", { fill: "var(--accent)", radius: 32 }), { left: true, bottom: true }),
    pin(boundText("study-tips-cta", { x: 640, y: 1096, w: 300, h: 36 }, "cta.button", { size: 26, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
  ],
})
