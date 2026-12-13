import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Lunch Deal: one big price, one line, one photo, one button. */
export default defineTemplate({
  id: "lunch-deal",
  name: "Lunch Deal",
  kind: "post",
  description: "A square weekday lunch deal post led by one big price",
  style: { accent: "#16a34a", accent2: "#bbf7d0", paper: "#f0fdf4", ink: "#0b1f10", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["stats", "photo", "cta", "contact"],
  category: "restaurant",
  tags: ["restaurant", "lunch", "deal", "offer", "weekday"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Dabba Co.", role: "Weekday lunches, Gulberg", logo: "" },
    headline: { lead: "Lunch, sorted.", accent: "Every weekday." },
    stats: [{ value: "Rs 499", label: "lunch deal, weekdays" }],
    lede: "One hot main, salad, naan and a drink. Ready in ten minutes.",
    cta: { title: "Order lunch", body: "Order by 12:30 for the 1 pm rush.", button: "Order lunch" },
    contact: { website: "dabbaco.pk", email: "", phone: "+92 321 5566778" },
  },
  tree: [
    boundText("lunch-stat", { x: 72, y: 80, w: 800, h: 170 }, "stats.0.value", { size: 140, weight: 800, color: "var(--accent)" }),
    boundText("lunch-stat-l", { x: 72, y: 256, w: 700, h: 44 }, "stats.0.label", { size: 32 }),
    boundText("lunch-lead", { x: 72, y: 330, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("lunch-lede", { x: 72, y: 450, w: 1000, h: 80 }, "lede", { size: 28, leading: 1.4 }),
    photo("lunch-photo", { x: 72, y: 550, w: 1056, h: 420 }, "rounded"),
    pin(shape("lunch-cta-bg", { x: 72, y: 1040, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("lunch-cta", { x: 72, y: 1060, w: 320, h: 44 }, "cta.button", { size: 32, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("lunch-web", { x: 430, y: 1060, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
