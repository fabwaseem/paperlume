import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape } from "../../tree"

/** Milestone: a square post led by a huge number, three proof stats, a thank you and a photo. */
export default defineTemplate({
  id: "milestone",
  name: "Milestone",
  kind: "post",
  description: "Celebrate a big number with the stats behind it and a thank you to your users",
  style: { accent: "#059669", accent2: "#a7f3d0", paper: "#ecfdf5", ink: "#022c22", headingFont: "jakarta", bodyFont: "jakarta" },
  sections: ["badge", "stats", "statement", "photo", "cta", "contact"],
  category: "saas",
  tags: ["milestone", "celebration", "growth", "saas", "thank you"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Flowdesk", role: "Workflow automation for Pakistani teams", logo: "" },
    headline: { lead: "10,000 teams", accent: "and counting." },
    lede: "Flowdesk passed 10,000 teams this week, from two person studios in Lahore to support desks across Pakistan.",
    badge: "Milestone",
    stats: [
      { value: "10,000", label: "teams on Flowdesk" },
      { value: "4.9", label: "average rating" },
      { value: "12", label: "countries served" },
    ],
    statement: { lead: "Thank you for trusting us", accent: "with your busiest days." },
    cta: { title: "Join them", body: "Start free, upgrade when you are ready.", button: "Join 10,000 teams" },
    contact: { website: "flowdesk.pk", email: "hello@flowdesk.pk", phone: "+92 300 4455667" },
  },
  tree: [
    boundText("milestone-badge", { x: 72, y: 72, w: 500, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("milestone-brand", { x: 72, y: 130, w: 700, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("milestone-lead", { x: 72, y: 200, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("milestone-accent", { x: 72, y: 310, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("milestone-lede", { x: 72, y: 440, w: 1000, h: 84 }, "lede", { size: 28 }),
    boundText("milestone-st0", { x: 72, y: 560, w: 320, h: 80 }, "stats.0.value", { size: 64, weight: 800, color: "var(--accent)" }),
    boundText("milestone-st0l", { x: 72, y: 640, w: 320, h: 40 }, "stats.0.label", { size: 26 }),
    boundText("milestone-st1", { x: 440, y: 560, w: 320, h: 80 }, "stats.1.value", { size: 64, weight: 800, color: "var(--accent)" }),
    boundText("milestone-st1l", { x: 440, y: 640, w: 320, h: 40 }, "stats.1.label", { size: 26 }),
    boundText("milestone-st2", { x: 808, y: 560, w: 320, h: 80 }, "stats.2.value", { size: 64, weight: 800, color: "var(--accent)" }),
    boundText("milestone-st2l", { x: 808, y: 640, w: 320, h: 40 }, "stats.2.label", { size: 26 }),
    divider("milestone-rule", 72, 720, 1056),
    boundText("milestone-stmt", { x: 72, y: 760, w: 1056, h: 56 }, "statement.lead", { size: 36, weight: 700 }),
    boundText("milestone-stmt2", { x: 72, y: 816, w: 1056, h: 56 }, "statement.accent", { size: 36, weight: 700, color: "var(--accent)" }),
    photo("milestone-photo", { x: 72, y: 900, w: 1056, h: 180 }, "rounded"),
    pin(shape("milestone-cta-bg", { x: 72, y: 1100, w: 320, h: 72 }, "rect", { fill: "var(--accent)", radius: 36 }), { left: true, bottom: true }),
    pin(boundText("milestone-cta", { x: 72, y: 1118, w: 320, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("milestone-web", { x: 420, y: 1118, w: 500, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
