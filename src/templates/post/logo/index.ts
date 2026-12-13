import { defineTemplate } from "../../types"
import { boundText, icon, shape, text } from "../../tree"

/**
 * Logo Mark: a 1:1 lockup, a monogram in a rounded square over the name
 * and the role. Uses the brand's own words, so a saved brand kit fills it.
 */
export default defineTemplate({
  id: "logo-mark",
  name: "Logo Mark",
  kind: "post",
  format: "logo",
  description: "A square monogram lockup, brand name and role underneath",
  style: { accent: "#65a30d", accent2: "#bef264", paper: "#f3f3f1", ink: "#0d0f12", headingFont: "urbanist", bodyFont: "inter" },
  sections: [],
  category: "general",
  tags: ["logo", "mark", "monogram", "avatar", "square"],
  addedAt: "2026-12-13",
  tree: [
    shape("logo-tile", { x: 320, y: 240, w: 560, h: 560 }, "rect", { fill: "var(--ink)", radius: 140 }),
    text("logo-letter", { x: 320, y: 360, w: 560, h: 360 }, "W", {
      size: 300,
      weight: 800,
      align: "center",
      color: "var(--accent)",
      leading: 1,
    }),
    icon("logo-star", { x: 786, y: 286, w: 56, h: 56 }, "sparkles", "var(--accent-2)"),
    boundText("logo-name", { x: 120, y: 850, w: 960, h: 64 }, "brand.name", { size: 48, weight: 800, align: "center" }),
    boundText("logo-role", { x: 120, y: 918, w: 960, h: 38 }, "brand.role", { size: 24, align: "center", color: "var(--muted)" }),
    shape("logo-rule", { x: 540, y: 1000, w: 120, h: 4 }, "rect", { fill: "var(--accent)" }),
    boundText("logo-web", { x: 120, y: 1030, w: 960, h: 30 }, "contact.website", { size: 20, align: "center", tracking: 0.06 }),
  ],
})
