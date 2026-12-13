import { defineTemplate } from "../../types"
import { boundText, divider, icon, pin, shape } from "../../tree"

/**
 * Business Card: 90 × 55 mm landscape. A dark block holds the mark, the
 * name and the role; the contact line sits on the paper at the bottom.
 * Laid out at 1200 × 733, the business card format's page.
 */
export default defineTemplate({
  id: "business-card",
  name: "Business Card",
  kind: "card",
  format: "business-card",
  formats: ["business-card", "label-address"],
  description: "A clean two-tone business card, name and contacts included",
  style: { accent: "#cfff1a", accent2: "#111214", paper: "#f4f3ee", ink: "#111214", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["contact", "socials"],
  category: "general",
  tags: ["business card", "card", "contact", "networking", "print"],
  addedAt: "2026-12-13",
  tree: [
    pin(shape("biz-ink", { x: 0, y: 0, w: 1200, h: 733 }, "rect", { fill: "var(--ink)" }), { left: true, right: true, top: true, bottom: true }),
    shape("biz-mark", { x: 64, y: 64, w: 72, h: 72 }, "rect", { fill: "var(--accent)", radius: 20 }),
    icon("biz-icon", { x: 84, y: 84, w: 32, h: 32 }, "sparkles", "var(--ink)"),
    boundText("biz-brand", { x: 160, y: 64, w: 640, h: 44 }, "brand.name", { size: 34, weight: 800, color: "var(--paper)" }),
    boundText("biz-role", { x: 160, y: 106, w: 640, h: 32 }, "brand.role", { size: 22, color: "var(--paper)" }),
    boundText("biz-lead", { x: 64, y: 220, w: 656, h: 120 }, "headline.lead", { size: 52, weight: 800, color: "var(--paper)", leading: 1.05 }),
    boundText("biz-accent", { x: 64, y: 330, w: 656, h: 70 }, "headline.accent", { size: 44, weight: 700, color: "var(--accent)" }),
    shape("biz-rule", { x: 760, y: 220, w: 4, h: 320 }, "rect", { fill: "var(--accent)" }),
    boundText("biz-web", { x: 800, y: 240, w: 340, h: 32 }, "contact.website", { size: 22, color: "var(--paper)" }),
    boundText("biz-email", { x: 800, y: 282, w: 340, h: 32 }, "contact.email", { size: 22, color: "var(--paper)" }),
    boundText("biz-phone", { x: 800, y: 324, w: 340, h: 32 }, "contact.phone", { size: 22, color: "var(--paper)" }),
    divider("biz-div", 64, 590, 1072, "var(--accent)"),
    pin(boundText("biz-cta", { x: 64, y: 620, w: 640, h: 34 }, "cta.button", { size: 22, weight: 700, color: "var(--accent)" }), { left: true, bottom: true }),
    pin(boundText("biz-handle", { x: 820, y: 620, w: 320, h: 32 }, "socials.instagram", { size: 20, color: "var(--paper)", align: "right" }), {
      right: true,
      bottom: true,
    }),
  ],
})
