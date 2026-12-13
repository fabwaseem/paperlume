import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape } from "../../tree"

/** Impact Report: the year in three numbers, a statement and a photo. */
export default defineTemplate({
  id: "impact-report",
  name: "Impact Report",
  kind: "post",
  description: "An impact report post with the year in three numbers",
  style: { accent: "#1d4ed8", accent2: "#bfdbfe", paper: "#ffffff", ink: "#0f172a", headingFont: "archivo", bodyFont: "inter" },
  sections: ["stats", "statement", "photo", "cta", "contact"],
  category: "nonprofit",
  tags: ["nonprofit", "impact", "report", "annual", "transparency"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-34"],
  sampleContent: {
    brand: { name: "Hope Foundation", role: "Impact report", logo: "" },
    headline: { lead: "2026 in numbers", accent: "what you made possible" },
    stats: [
      { value: "12,400", label: "Meals served" },
      { value: "86", label: "Wells built" },
      { value: "Rs 9.2m", label: "Raised in 2026" },
    ],
    statement: { lead: "Every rupee reached the field.", accent: "Audited, published, open to all." },
    cta: { title: "Read the full report", body: "The full report is free to read.", button: "Read the report" },
    contact: { website: "hopefoundation.pk", email: "", phone: "+92 300 5559876" },
  },
  tree: [
    boundText("impact-report-brand", { x: 72, y: 72, w: 700, h: 42 }, "brand.name", { size: 30, weight: 800 }),
    boundText("impact-report-lead", { x: 72, y: 140, w: 1056, h: 124 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("impact-report-accent", { x: 72, y: 272, w: 1056, h: 80 }, "headline.accent", { size: 56, weight: 400, italic: true, color: "var(--accent)" }),
    boundText("impact-report-s0", { x: 72, y: 380, w: 320, h: 102 }, "stats.0.value", { size: 72, weight: 800 }),
    boundText("impact-report-s0l", { x: 72, y: 484, w: 320, h: 40 }, "stats.0.label", { size: 26 }),
    boundText("impact-report-s1", { x: 452, y: 380, w: 320, h: 102 }, "stats.1.value", { size: 72, weight: 800 }),
    boundText("impact-report-s1l", { x: 452, y: 484, w: 320, h: 40 }, "stats.1.label", { size: 26 }),
    boundText("impact-report-s2", { x: 832, y: 380, w: 320, h: 102 }, "stats.2.value", { size: 72, weight: 800 }),
    boundText("impact-report-s2l", { x: 832, y: 484, w: 320, h: 40 }, "stats.2.label", { size: 26 }),
    divider("impact-report-rule", 72, 560, 1056),
    boundText("impact-report-statement", { x: 72, y: 600, w: 1056, h: 50 }, "statement.lead", { size: 32, weight: 700 }),
    boundText("impact-report-statement-2", { x: 72, y: 654, w: 1056, h: 50 }, "statement.accent", { size: 32 }),
    photo("impact-report-photo", { x: 72, y: 740, w: 1056, h: 260 }, "rounded"),
    boundText("impact-report-cta-title", { x: 72, y: 1030, w: 1056, h: 45 }, "cta.title", { size: 32, weight: 700 }),
    pin(shape("impact-report-cta-bg", { x: 72, y: 1088, w: 320, h: 76 }, "rect", { fill: "var(--accent)", radius: 38 }), { left: true, bottom: true }),
    pin(boundText("impact-report-cta", { x: 72, y: 1106, w: 320, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("impact-report-web", { x: 420, y: 1106, w: 500, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
