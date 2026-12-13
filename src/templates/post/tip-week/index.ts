import { defineTemplate } from "../../types"
import { boundText, divider, pin, shape, text } from "../../tree"

/** Tip of the Week: a dark square post with one big statement and three small steps to try. */
export default defineTemplate({
  id: "tip-week",
  name: "Tip of the Week",
  kind: "post",
  description: "A dark weekly tip post with one big idea and three steps to try it",
  style: { accent: "#f59e0b", accent2: "#fde68a", paper: "#111827", ink: "#f9fafb", headingFont: "bricolage", bodyFont: "inter" },
  sections: ["badge", "statement", "steps", "cta", "contact"],
  category: "saas",
  tags: ["tip", "weekly", "advice", "saas", "productivity"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-34"],
  sampleContent: {
    brand: { name: "Benchline", role: "82 developer tools in one place", logo: "" },
    headline: { lead: "Name your files", accent: "like you will search them." },
    lede: "A file named final-final-v2.pdf is a file you will never find again. A date and a purpose beat a clever name.",
    badge: "Tip of the week",
    statement: { lead: "Name your files", accent: "like you will search them." },
    steps: [
      { title: "Start with the date", body: "2026-12-13-invoice-alnoor.pdf sorts itself." },
      { title: "Add the purpose", body: "One word for what the file is for." },
      { title: "Skip the version soup", body: "Let the folder hold the versions, not the name." },
    ],
    cta: { title: "More weekly tips", body: "One practical tip every Monday.", button: "Follow Benchline" },
    contact: { website: "benchline.fabwaseem.com", email: "", phone: "+92 300 1234567" },
  },
  tree: [
    shape("tip-week-bg", { x: 0, y: 0, w: 1200, h: 1200 }, "rect", { fill: "var(--paper)" }),
    boundText("tip-week-badge", { x: 72, y: 72, w: 500, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent-2)" }),
    boundText("tip-week-brand", { x: 72, y: 130, w: 700, h: 44 }, "brand.name", { size: 34, weight: 800, color: "#ffffff" }),
    boundText("tip-week-stmt", { x: 72, y: 210, w: 1056, h: 90 }, "statement.lead", { size: 56, weight: 800, color: "#ffffff" }),
    boundText("tip-week-stmt2", { x: 72, y: 300, w: 1056, h: 90 }, "statement.accent", { size: 56, weight: 800, color: "var(--accent-2)" }),
    boundText("tip-week-lede", { x: 72, y: 420, w: 1000, h: 84 }, "lede", { size: 28, color: "#ffffff" }),
    text("tip-week-steps-title", { x: 72, y: 540, w: 600, h: 44 }, "Try it this week", { size: 34, weight: 700, color: "#ffffff" }),
    boundText("tip-week-s0", { x: 72, y: 610, w: 1056, h: 44 }, "steps.0.title", { size: 30, weight: 700, color: "#ffffff" }),
    boundText("tip-week-s0b", { x: 72, y: 654, w: 1056, h: 40 }, "steps.0.body", { size: 26, color: "#ffffff" }),
    boundText("tip-week-s1", { x: 72, y: 730, w: 1056, h: 44 }, "steps.1.title", { size: 30, weight: 700, color: "#ffffff" }),
    boundText("tip-week-s1b", { x: 72, y: 774, w: 1056, h: 40 }, "steps.1.body", { size: 26, color: "#ffffff" }),
    boundText("tip-week-s2", { x: 72, y: 850, w: 1056, h: 44 }, "steps.2.title", { size: 30, weight: 700, color: "#ffffff" }),
    boundText("tip-week-s2b", { x: 72, y: 894, w: 1056, h: 40 }, "steps.2.body", { size: 26, color: "#ffffff" }),
    divider("tip-week-rule", 72, 990, 1056, "#374151"),
    pin(shape("tip-week-cta-bg", { x: 72, y: 1030, w: 340, h: 72 }, "rect", { fill: "var(--accent)", radius: 36 }), { left: true, bottom: true }),
    pin(boundText("tip-week-cta", { x: 72, y: 1048, w: 340, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("tip-week-web", { x: 440, y: 1048, w: 500, h: 40 }, "contact.website", { size: 28, color: "#ffffff" }), { left: true, bottom: true }),
  ],
})
