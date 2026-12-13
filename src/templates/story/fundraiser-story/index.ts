import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Fundraiser Story: full-bleed photo, dark band with the goal and a donate button. */
export default defineTemplate({
  id: "fundraiser-story",
  name: "Fundraiser Story",
  kind: "story",
  description: "A winter fundraiser story, full-bleed photo with the goal in a dark band",
  style: { accent: "#f59e0b", accent2: "#fde68a", paper: "#111827", ink: "#f9fafb", headingFont: "archivo", bodyFont: "inter" },
  sections: ["photo", "stats", "cta", "contact"],
  category: "nonprofit",
  tags: ["nonprofit", "fundraiser", "winter", "blankets", "donate"],
  addedAt: "2026-12-13",
  formats: ["ig-story", "phone"],
  sampleContent: {
    brand: { name: "Hope Foundation", role: "Winter fundraiser", logo: "" },
    headline: { lead: "Warmth for", accent: "winter." },
    lede: "Blankets, jackets and heaters for families in the north.",
    stats: [{ value: "Rs 3,40,000", label: "raised of Rs 5,00,000 goal" }],
    cta: { title: "Donate a blanket", body: "Rs 2,500 keeps one family warm all winter.", button: "Donate a blanket" },
    contact: { website: "hopefoundation.pk", email: "", phone: "+92 300 5559876" },
  },
  tree: [
    photo("fundraiser-story-photo", { x: 0, y: 0, w: 1200, h: 2133 }),
    shape("fundraiser-story-band", { x: 0, y: 1200, w: 1200, h: 933 }, "rect", { fill: "#111827" }),
    text("fundraiser-story-badge", { x: 72, y: 1260, w: 1056, h: 40 }, "FUNDRAISER", { size: 26, weight: 800, tracking: 0.2, color: "var(--accent-2)" }),
    boundText("fundraiser-story-lead", { x: 72, y: 1320, w: 1056, h: 154 }, "headline.lead", { size: 110, weight: 800, color: "#ffffff" }),
    boundText("fundraiser-story-accent", { x: 72, y: 1474, w: 1056, h: 154 }, "headline.accent", { size: 110, weight: 800, color: "var(--accent)" }),
    boundText("fundraiser-story-lede", { x: 72, y: 1660, w: 1056, h: 50 }, "lede", { size: 30, color: "#ffffff" }),
    boundText("fundraiser-story-stat", { x: 72, y: 1740, w: 1056, h: 126 }, "stats.0.value", { size: 90, weight: 800, color: "#ffffff" }),
    boundText("fundraiser-story-stat-l", { x: 72, y: 1876, w: 1056, h: 44 }, "stats.0.label", { size: 30, color: "#ffffff" }),
    pin(shape("fundraiser-story-cta-bg", { x: 72, y: 1960, w: 360, h: 90 }, "rect", { fill: "var(--accent)", radius: 45 }), { left: true, bottom: true }),
    pin(boundText("fundraiser-story-cta", { x: 72, y: 1982, w: 360, h: 48 }, "cta.button", { size: 34, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("fundraiser-story-phone", { x: 470, y: 1982, w: 500, h: 48 }, "contact.phone", { size: 30, color: "#ffffff" }), { left: true, bottom: true }),
  ],
})
