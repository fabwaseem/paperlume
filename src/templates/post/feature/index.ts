import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Feature Drop: a SaaS post with the new features as a list. */
export default defineTemplate({
  id: "feature",
  name: "Feature Drop",
  kind: "post",
  description: "A feature announcement post, new things as a list",
  style: { accent: "#7c5cfc", accent2: "#c4b5fd", paper: "#f7f5ff", ink: "#15131f", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "areas", "cta", "contact"],
  category: "saas",
  tags: ["saas", "feature", "update", "release", "product"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "FireVoice", role: "Local voice studio", logo: "" },
    headline: { lead: "Voice cloning,", accent: "built in." },
    areasTitle: "What's new",
    areas: [
      {
        title: "Clone any voice",
        icon: "sparkles",
        items: [
          { name: "Clone in 30 seconds", body: "Three seconds of audio is enough." },
          { name: "Dub in 12 languages", body: "Lip-sync included." },
        ],
      },
    ],
    cta: { title: "See what's new", body: "Free and open source.", button: "See what's new" },
    contact: { website: "firevoice.fabwaseem.com", email: "", phone: "" },
  },
  tree: [
    text("feature-badge", { x: 72, y: 72, w: 400, h: 44 }, "NEW IN 2.0", { size: 28, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("feature-lead", { x: 72, y: 140, w: 1056, h: 120 }, "headline.lead", { size: 100, weight: 800 }),
    boundText("feature-accent", { x: 72, y: 260, w: 1056, h: 120 }, "headline.accent", { size: 100, weight: 800, color: "var(--accent)" }),
    boundText("feature-title", { x: 72, y: 420, w: 1056, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("feature-sec", { x: 72, y: 472, w: 1056, h: 40 }, "areas.0.title", { size: 30, weight: 700 }),
    boundText("feature-i0", { x: 72, y: 518, w: 1056, h: 40 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("feature-i0b", { x: 72, y: 558, w: 1056, h: 50 }, "areas.0.items.0.body", { size: 26 }),
    boundText("feature-i1", { x: 72, y: 620, w: 1056, h: 40 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("feature-i1b", { x: 72, y: 660, w: 1056, h: 50 }, "areas.0.items.1.body", { size: 26 }),
    photo("feature-photo", { x: 72, y: 740, w: 1056, h: 300 }, "rounded"),
    pin(shape("feature-cta-bg", { x: 72, y: 1070, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("feature-cta", { x: 72, y: 1090, w: 320, h: 44 }, "cta.button", { size: 32, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("feature-web", { x: 430, y: 1090, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
