import { defineTemplate } from "../../types"
import { boundText, icon, photo, pin, shape } from "../../tree"

/** Music Lessons: full-bleed photo with a dark overlay panel at the bottom. */
export default defineTemplate({
  id: "music-lessons",
  name: "Music Lessons",
  kind: "flyer",
  description: "A music school flyer over a full photo, with a trial lesson offer",
  style: { accent: "#f59e0b", accent2: "#fde68a", paper: "#f9fafb", ink: "#111827", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "photo", "cta", "contact"],
  category: "education",
  tags: ["music", "piano", "guitar", "lessons", "kids"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "pinterest"],
  sampleContent: {
    brand: { name: "Rhythm House", role: "Music school, DHA Lahore", logo: "" },
    headline: { lead: "Learn an instrument.", accent: "Play it for real." },
    lede: "One-to-one piano, guitar and vocal lessons for kids and adults, at home or in studio.",
    badge: "Piano · Guitar · Vocals",
    cta: { title: "Book a trial lesson", body: "First lesson free, no instrument needed.", button: "Book a trial lesson" },
    contact: { website: "rhythmhouse.pk", email: "", phone: "+92 333 1122334" },
  },
  tree: [
    photo("music-lessons-photo", { x: 0, y: 0, w: 1200, h: 1500 }),
    shape("music-lessons-panel", { x: 0, y: 880, w: 1200, h: 620 }, "rect", { fill: "var(--ink)" }),
    boundText("music-lessons-brand", { x: 72, y: 920, w: 800, h: 44 }, "brand.name", { size: 32, weight: 800, color: "var(--paper)" }),
    icon("music-lessons-icon", { x: 72, y: 990, w: 48, h: 48 }, "star", "var(--accent)"),
    boundText("music-lessons-badge", { x: 140, y: 998, w: 700, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.12, color: "var(--accent-2)" }),
    boundText("music-lessons-lead", { x: 72, y: 1050, w: 1056, h: 130 }, "headline.lead", { size: 92, weight: 800, color: "var(--paper)" }),
    boundText("music-lessons-accent", { x: 72, y: 1180, w: 1056, h: 130 }, "headline.accent", { size: 92, weight: 800, color: "var(--accent)" }),
    boundText("music-lessons-lede", { x: 72, y: 1330, w: 900, h: 80 }, "lede", { size: 26, leading: 1.4, color: "var(--paper)" }),
    pin(shape("music-lessons-cta-bg", { x: 72, y: 1425, w: 360, h: 70 }, "rect", { fill: "var(--accent)", radius: 35 }), { left: true, bottom: true }),
    pin(boundText("music-lessons-cta", { x: 72, y: 1442, w: 360, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("music-lessons-phone", { x: 460, y: 1442, w: 500, h: 40 }, "contact.phone", { size: 28, color: "var(--paper)" }), { left: true, bottom: true }),
  ],
})
