import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Language Course: side photo, headline left, two courses and results. */
export default defineTemplate({
  id: "language-course",
  name: "Language Course",
  kind: "flyer",
  description: "A language school flyer with courses, results and a free trial",
  style: { accent: "#1d4ed8", accent2: "#bfdbfe", paper: "#eff6ff", ink: "#0a1730", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["badge", "photo", "areas", "stats", "cta", "contact"],
  category: "education",
  tags: ["language", "english", "ielts", "course", "speaking"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "ig-34"],
  sampleContent: {
    brand: { name: "Lingua Lahore", role: "Language school, Model Town", logo: "" },
    headline: { lead: "Speak English,", accent: "fluently." },
    lede: "IELTS, spoken English and business English, taught in small evening batches.",
    badge: "New batches every Monday",
    areasTitle: "Pick your course",
    areas: [
      {
        title: "IELTS Preparation",
        icon: "star",
        items: [{ name: "IELTS Academic, 8 weeks", body: "Reading, writing, listening and speaking, with weekly mock tests." }],
      },
      {
        title: "Spoken English",
        icon: "users",
        items: [{ name: "Evening speaking club", body: "Daily conversation practice with native-level trainers." }],
      },
    ],
    stats: [
      { value: "8.0", label: "average band score" },
      { value: "2,400", label: "students taught" },
    ],
    cta: { title: "Book a free trial", body: "One free class before you pay anything.", button: "Book a free trial" },
    contact: { website: "lingualahore.pk", email: "", phone: "+92 321 9876543" },
  },
  tree: [
    photo("language-course-photo", { x: 760, y: 0, w: 440, h: 1500 }),
    boundText("language-course-brand", { x: 72, y: 72, w: 560, h: 44 }, "brand.name", { size: 32, weight: 800 }),
    boundText("language-course-badge", { x: 72, y: 130, w: 640, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.12, color: "var(--accent)" }),
    boundText("language-course-lead", { x: 72, y: 200, w: 640, h: 110 }, "headline.lead", { size: 72, weight: 800 }),
    boundText("language-course-accent", { x: 72, y: 310, w: 640, h: 110 }, "headline.accent", { size: 72, weight: 800, color: "var(--accent)" }),
    boundText("language-course-lede", { x: 72, y: 450, w: 640, h: 110 }, "lede", { size: 26, leading: 1.45 }),
    boundText("language-course-title", { x: 72, y: 600, w: 640, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("language-course-sec-0", { x: 72, y: 660, w: 640, h: 40 }, "areas.0.title", { size: 30, weight: 700 }),
    boundText("language-course-s0-i0", { x: 72, y: 706, w: 640, h: 36 }, "areas.0.items.0.name", { size: 26, weight: 700 }),
    boundText("language-course-s0-i0b", { x: 72, y: 742, w: 640, h: 66 }, "areas.0.items.0.body", { size: 22 }),
    boundText("language-course-sec-1", { x: 72, y: 830, w: 640, h: 40 }, "areas.1.title", { size: 30, weight: 700 }),
    boundText("language-course-s1-i0", { x: 72, y: 876, w: 640, h: 36 }, "areas.1.items.0.name", { size: 26, weight: 700 }),
    boundText("language-course-s1-i0b", { x: 72, y: 912, w: 640, h: 66 }, "areas.1.items.0.body", { size: 22 }),
    boundText("language-course-s0", { x: 72, y: 1020, w: 300, h: 64 }, "stats.0.value", { size: 48, weight: 800, color: "var(--accent)" }),
    boundText("language-course-s0l", { x: 72, y: 1084, w: 300, h: 36 }, "stats.0.label", { size: 24 }),
    boundText("language-course-s1", { x: 400, y: 1020, w: 300, h: 64 }, "stats.1.value", { size: 48, weight: 800, color: "var(--accent)" }),
    boundText("language-course-s1l", { x: 400, y: 1084, w: 300, h: 36 }, "stats.1.label", { size: 24 }),
    pin(shape("language-course-cta-bg", { x: 72, y: 1330, w: 340, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("language-course-cta", { x: 72, y: 1350, w: 340, h: 44 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("language-course-phone", { x: 440, y: 1350, w: 280, h: 44 }, "contact.phone", { size: 26 }), { left: true, bottom: true }),
  ],
})
