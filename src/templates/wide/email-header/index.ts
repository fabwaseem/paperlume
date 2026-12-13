import { defineTemplate } from "../../types"
import { boundText, icon, pin, shape, text } from "../../tree"

/**
 * Email Header: a 1200 × 400 banner for the top of a newsletter. The
 * brand sits left, the month's headline right, on the accent band.
 */
export default defineTemplate({
  id: "email-header",
  name: "Email Header",
  kind: "wide",
  format: "email-header",
  description: "A newsletter header with the brand, a headline and a date",
  style: { accent: "#2563eb", accent2: "#93c5fd", paper: "#f6f9ff", ink: "#0a1226", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["cta"],
  category: "saas",
  tags: ["email", "newsletter", "header", "banner", "marketing"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Northline", role: "The weekly note", logo: "" },
    headline: { lead: "Five ideas worth", accent: "stealing this week." },
    lede: "Short reads on product, design and the tools that make them.",
    badge: "Issue 42",
    cta: { title: "Read online", body: "View this email in your browser.", button: "Read online" },
  },
  tree: [
    pin(shape("email-band", { x: 0, y: 0, w: 1200, h: 400 }, "rect", { fill: "var(--ink)" }), { left: true, right: true, top: true, bottom: true }),
    icon("email-mark", { x: 64, y: 56, w: 56, h: 56 }, "sparkles", "var(--accent)"),
    boundText("email-brand", { x: 136, y: 52, w: 420, h: 40 }, "brand.name", { size: 30, weight: 800, color: "var(--paper)" }),
    boundText("email-role", { x: 136, y: 92, w: 420, h: 28 }, "brand.role", { size: 18, color: "var(--accent-2)" }),
    boundText("email-lead", { x: 64, y: 176, w: 760, h: 70 }, "headline.lead", { size: 52, weight: 800, color: "var(--paper)", leading: 1.05 }),
    boundText("email-accent", { x: 64, y: 244, w: 760, h: 62 }, "headline.accent", { size: 44, weight: 700, color: "var(--accent)" }),
    text("email-issue", { x: 900, y: 60, w: 236, h: 32 }, "THE WEEKLY NOTE", { size: 18, weight: 800, tracking: 0.16, align: "right", color: "var(--accent-2)" }),
    pin(shape("email-cta-bg", { x: 880, y: 230, w: 248, h: 64 }, "rect", { fill: "var(--accent)", radius: 32 }), { right: true, bottom: true }),
    pin(boundText("email-cta", { x: 880, y: 246, w: 248, h: 32 }, "cta.button", { size: 22, weight: 700, color: "var(--on-accent)", align: "center" }), {
      right: true,
      bottom: true,
    }),
  ],
})
