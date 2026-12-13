import { defineTemplate } from "../../types"
import { boundText, divider, icon, pin, shape, text } from "../../tree"

/**
 * Sticker Sheet: A4 portrait with six round stickers in two columns,
 * each with an icon and a short word. Laid out at 1200 × 1697.
 */
export default defineTemplate({
  id: "sticker-sheet",
  name: "Sticker Sheet",
  kind: "card",
  format: "sticker-sheet",
  formats: ["sticker-sheet"],
  description: "Six round stickers on an A4 sheet, ready to cut out",
  style: { accent: "#e11d74", accent2: "#fbcfe8", paper: "#fff6fa", ink: "#1f0d16", headingFont: "urbanist", bodyFont: "inter" },
  sections: [],
  category: "retail",
  tags: ["sticker", "sheet", "labels", "packaging", "print"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Paperplane Studio", role: "Sticker sheet", logo: "" },
    headline: { lead: "Little", accent: "marks of joy." },
    cta: { title: "Peel and stick", body: "Six die-cut stickers on one sheet.", button: "Make your own" },
  },
  tree: [
    boundText("sticker-brand", { x: 72, y: 64, w: 700, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    text("sticker-sheet-label", { x: 800, y: 74, w: 328, h: 34 }, "STICKER SHEET", { size: 22, weight: 800, tracking: 0.16, align: "right", color: "var(--accent)" }),
    divider("sticker-rule", 72, 130, 1056),
    shape("sticker-a", { x: 120, y: 220, w: 380, h: 380 }, "ellipse", { fill: "var(--accent)" }),
    icon("sticker-a-icon", { x: 250, y: 330, w: 120, h: 120 }, "heart", "var(--paper)"),
    text("sticker-a-word", { x: 160, y: 470, w: 300, h: 44 }, "kindness", { size: 32, weight: 800, align: "center", color: "var(--paper)" }),
    shape("sticker-b", { x: 700, y: 220, w: 380, h: 380 }, "ellipse", { fill: "var(--ink)" }),
    icon("sticker-b-icon", { x: 830, y: 330, w: 120, h: 120 }, "zap", "var(--accent)"),
    text("sticker-b-word", { x: 740, y: 470, w: 300, h: 44 }, "good energy", { size: 32, weight: 800, align: "center", color: "var(--paper)" }),
    shape("sticker-c", { x: 120, y: 680, w: 380, h: 380 }, "ellipse", { fill: "var(--ink)" }),
    icon("sticker-c-icon", { x: 250, y: 790, w: 120, h: 120 }, "star", "var(--accent-2)"),
    text("sticker-c-word", { x: 160, y: 930, w: 300, h: 44 }, "make it", { size: 32, weight: 800, align: "center", color: "var(--paper)" }),
    shape("sticker-d", { x: 700, y: 680, w: 380, h: 380 }, "ellipse", { fill: "var(--accent)" }),
    icon("sticker-d-icon", { x: 830, y: 790, w: 120, h: 120 }, "rocket", "var(--ink)"),
    text("sticker-d-word", { x: 740, y: 930, w: 300, h: 44 }, "launch day", { size: 32, weight: 800, align: "center", color: "var(--ink)" }),
    shape("sticker-e", { x: 120, y: 1140, w: 380, h: 380 }, "ellipse", { fill: "var(--accent-2)" }),
    icon("sticker-e-icon", { x: 250, y: 1250, w: 120, h: 120 }, "sparkles", "var(--ink)"),
    text("sticker-e-word", { x: 160, y: 1390, w: 300, h: 44 }, "hello there", { size: 30, weight: 800, align: "center", color: "var(--ink)" }),
    shape("sticker-f", { x: 700, y: 1140, w: 380, h: 380 }, "ellipse", { fill: "var(--ink)" }),
    icon("sticker-f-icon", { x: 830, y: 1250, w: 120, h: 120 }, "camera", "var(--paper)"),
    text("sticker-f-word", { x: 740, y: 1390, w: 300, h: 44 }, "good times", { size: 30, weight: 800, align: "center", color: "var(--paper)" }),
    pin(boundText("sticker-handle", { x: 72, y: 1600, w: 640, h: 34 }, "contact.website", { size: 24, color: "var(--muted)" }), { left: true, bottom: true }),
    pin(boundText("sticker-cta", { x: 760, y: 1600, w: 368, h: 34 }, "cta.title", { size: 24, weight: 700, align: "right" }), { right: true, bottom: true }),
  ],
})
