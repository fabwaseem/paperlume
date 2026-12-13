import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Personal Trainer: big type up top, a statement, photo band, then proof stats. */
export default defineTemplate({
  id: "personal-trainer",
  name: "Personal Trainer",
  kind: "flyer",
  description: "A big-type trainer flyer with a personal promise and coaching stats",
  style: { accent: "#1d4ed8", accent2: "#bfdbfe", paper: "#f8fafc", ink: "#0f172a", headingFont: "manrope", bodyFont: "inter" },
  sections: ["badge", "photo", "stats", "statement", "cta", "contact"],
  category: "fitness",
  tags: ["fitness", "trainer", "coaching", "personal", "strength"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "letter"],
  sampleContent: {
    brand: { name: "Coach Bilal Ahmed", role: "Certified personal trainer", logo: "" },
    headline: { lead: "Your coach,", accent: "in your corner." },
    badge: "1-to-1 coaching · Lahore",
    statement: { lead: "One coach, one plan, built around your body and your week.", accent: "No guesswork, no generic plans." },
    stats: [
      { value: "12", label: "years coaching" },
      { value: "300+", label: "clients trained" },
      { value: "94%", label: "stick past 3 months" },
    ],
    cta: { title: "Book a free consult", body: "30 minutes, in person or on video.", button: "Book a consult" },
    contact: { website: "coachbilal.pk", email: "bilal@coachbilal.pk", phone: "+92 333 2221100" },
  },
  tree: [
    boundText("pt-brand", { x: 72, y: 64, w: 1056, h: 48 }, "brand.name", { size: 38, weight: 800 }),
    boundText("pt-badge", { x: 72, y: 128, w: 1056, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("pt-lead", { x: 72, y: 200, w: 1056, h: 140 }, "headline.lead", { size: 96, weight: 800 }),
    boundText("pt-accent", { x: 72, y: 340, w: 1056, h: 140 }, "headline.accent", { size: 96, weight: 800, color: "var(--accent)" }),
    boundText("pt-statement", { x: 72, y: 500, w: 1056, h: 100 }, "statement.lead", { size: 34, leading: 1.4 }),
    boundText("pt-statement-a", { x: 72, y: 600, w: 1056, h: 50 }, "statement.accent", { size: 34, weight: 700, color: "var(--accent)" }),
    photo("pt-photo", { x: 72, y: 680, w: 1056, h: 420 }, "rounded"),
    boundText("pt-s0", { x: 72, y: 1140, w: 320, h: 70 }, "stats.0.value", { size: 52, weight: 800, color: "var(--accent)" }),
    boundText("pt-s0l", { x: 72, y: 1210, w: 320, h: 36 }, "stats.0.label", { size: 28 }),
    boundText("pt-s1", { x: 440, y: 1140, w: 320, h: 70 }, "stats.1.value", { size: 52, weight: 800, color: "var(--accent)" }),
    boundText("pt-s1l", { x: 440, y: 1210, w: 320, h: 36 }, "stats.1.label", { size: 28 }),
    boundText("pt-s2", { x: 808, y: 1140, w: 320, h: 70 }, "stats.2.value", { size: 52, weight: 800, color: "var(--accent)" }),
    boundText("pt-s2l", { x: 808, y: 1210, w: 320, h: 36 }, "stats.2.label", { size: 28 }),
    pin(shape("pt-cta-bg", { x: 72, y: 1300, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("pt-cta", { x: 72, y: 1320, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("pt-web", { x: 420, y: 1320, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
    pin(boundText("pt-phone", { x: 72, y: 1420, w: 500, h: 40 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
