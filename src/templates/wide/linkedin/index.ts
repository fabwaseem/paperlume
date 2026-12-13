import { defineTemplate } from "../../types"
import { boundText, icon, pin, shape, text } from "../../tree"

/**
 * LinkedIn Banner: 1200 × 300, the profile cover. Name and role on the
 * left, an availability badge and the website on the right. The avatar
 * covers the lower-left corner on LinkedIn, so nothing important sits there.
 */
export default defineTemplate({
  id: "linkedin",
  name: "LinkedIn Banner",
  kind: "wide",
  format: "linkedin-banner",
  description: "A profile cover with your name, role and what you do",
  style: { accent: "#0e7490", accent2: "#67e8f9", paper: "#f2f9fa", ink: "#0a1a1f", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["cta", "contact"],
  category: "general",
  tags: ["linkedin", "banner", "cover", "profile", "professional"],
  addedAt: "2026-12-13",
  tree: [
    pin(shape("li-band", { x: 0, y: 0, w: 1200, h: 300 }, "rect", { fill: "var(--ink)" }), { left: true, right: true, top: true, bottom: true }),
    pin(shape("li-bar", { x: 0, y: 288, w: 1200, h: 12 }, "rect", { fill: "var(--accent)" }), { left: true, right: true, bottom: true }),
    icon("li-mark", { x: 64, y: 48, w: 44, h: 44 }, "sparkles", "var(--accent-2)"),
    boundText("li-name", { x: 64, y: 100, w: 720, h: 56 }, "brand.name", { size: 48, weight: 800, color: "var(--paper)" }),
    boundText("li-role", { x: 64, y: 158, w: 720, h: 36 }, "brand.role", { size: 24, color: "var(--accent-2)" }),
    boundText("li-lede", { x: 64, y: 204, w: 680, h: 32 }, "headline.lead", { size: 20, color: "var(--paper)" }),
    pin(shape("li-badge", { x: 840, y: 88, w: 296, h: 52 }, "rect", { fill: "var(--accent)", radius: 26 }), { right: true, top: true }),
    pin(text("li-badge-text", { x: 840, y: 103, w: 296, h: 28 }, "OPEN TO WORK", { size: 18, weight: 800, tracking: 0.14, align: "center", color: "var(--on-accent)" }), {
      right: true,
      top: true,
    }),
    pin(boundText("li-web", { x: 840, y: 210, w: 296, h: 30 }, "contact.website", { size: 20, align: "right", color: "var(--paper)" }), { right: true, bottom: true }),
  ],
})
