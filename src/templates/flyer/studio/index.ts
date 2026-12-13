import { defineTemplate } from "../../types"
import { boundText, icon, photo, pin, shape } from "../../tree"

/**
 * Studio: the first template written as an element tree (Template system
 * v2). A bold, open flyer — a big headline over a wide photo, with the
 * call to action pinned to the bottom. Laid out at 1200 x 1500, the
 * flyer's default 4:5 page; the bottom row pins to the bottom on taller
 * pages, and the photo stretches to the page width.
 */
export default defineTemplate({
  id: "studio",
  name: "Studio",
  kind: "flyer",
  description: "Bold and open, a big headline over a wide photo",
  style: { accent: "#2563eb", accent2: "#93c5fd", paper: "#ffffff", ink: "#0a1226", headingFont: "urbanist", bodyFont: "urbanist" },
  sections: ["photo", "cta", "contact"],
  category: "general",
  tags: ["bold", "headline", "photo", "modern", "poster"],
  addedAt: "2026-12-13",
  tree: [
    icon("studio-mark", { x: 72, y: 72, w: 56, h: 56 }, "sparkles"),
    boundText("studio-brand", { x: 144, y: 64, w: 640, h: 52 }, "brand.name", { size: 40, weight: 800 }),
    boundText("studio-role", { x: 144, y: 120, w: 640, h: 36 }, "brand.role", { size: 26 }),
    shape("studio-bar", { x: 72, y: 216, w: 160, h: 12 }, "rect", { fill: "var(--accent)", radius: 6 }),
    boundText("studio-lead", { x: 72, y: 252, w: 1056, h: 240 }, "headline.lead", { size: 116, weight: 800, leading: 1.02 }),
    boundText("studio-accent", { x: 72, y: 500, w: 1056, h: 120 }, "headline.accent", { size: 104, weight: 800, color: "var(--accent)" }),
    boundText("studio-lede", { x: 72, y: 660, w: 920, h: 150 }, "lede", { size: 34, leading: 1.45 }),
    pin(photo("studio-photo", { x: 72, y: 850, w: 1056, h: 380 }, "rounded"), { left: true, right: true }),
    pin(shape("studio-cta-bg", { x: 72, y: 1300, w: 340, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("studio-cta", { x: 72, y: 1322, w: 340, h: 44 }, "cta.button", { size: 34, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("studio-web", { x: 448, y: 1322, w: 500, h: 44 }, "contact.website", { size: 30 }), { left: true, bottom: true }),
  ],
})
