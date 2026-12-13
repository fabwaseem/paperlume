import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Coffee of the Day: side photo, tall headline column, flat price. */
export default defineTemplate({
  id: "coffee-day",
  name: "Coffee of the Day",
  kind: "post",
  description: "A square coffee post with a side photo and one flat price",
  style: { accent: "#92400e", accent2: "#fcd34d", paper: "#faf5ef", ink: "#241505", headingFont: "bricolage", bodyFont: "inter" },
  sections: ["badge", "photo", "stats", "cta", "contact"],
  category: "restaurant",
  tags: ["restaurant", "coffee", "cafe", "daily", "chai"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Karak & Co.", role: "Coffee and karak chai, F-7", logo: "" },
    badge: "Today only",
    headline: { lead: "Coffee of", accent: "the day." },
    stats: [{ value: "Rs 250", label: "flat white, all day" }],
    lede: "Double shot, steamed milk, and a quiet corner to sit in.",
    cta: { title: "Drop by today", body: "Open 8 am to 11 pm, every day.", button: "Drop by today" },
    contact: { website: "karakandco.pk", email: "", phone: "+92 321 2233445" },
  },
  tree: [
    photo("coffee-photo", { x: 640, y: 72, w: 488, h: 800 }, "rounded"),
    boundText("coffee-brand", { x: 72, y: 72, w: 520, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("coffee-badge", { x: 72, y: 130, w: 520, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.1, color: "var(--accent)" }),
    boundText("coffee-lead", { x: 72, y: 190, w: 520, h: 240 }, "headline.lead", { size: 80, weight: 800 }),
    boundText("coffee-accent", { x: 72, y: 430, w: 520, h: 120 }, "headline.accent", { size: 80, weight: 800, color: "var(--accent)" }),
    boundText("coffee-stat", { x: 72, y: 580, w: 300, h: 90 }, "stats.0.value", { size: 72, weight: 800, color: "var(--accent)" }),
    boundText("coffee-stat-l", { x: 72, y: 670, w: 520, h: 40 }, "stats.0.label", { size: 26 }),
    boundText("coffee-lede", { x: 72, y: 730, w: 520, h: 110 }, "lede", { size: 26, leading: 1.4 }),
    text("coffee-also", { x: 72, y: 900, w: 1056, h: 44 }, "Also brewing: cold brew and karak chai.", { size: 28 }),
    pin(shape("coffee-cta-bg", { x: 72, y: 1000, w: 340, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("coffee-cta", { x: 72, y: 1020, w: 340, h: 44 }, "cta.button", { size: 30, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("coffee-web", { x: 450, y: 1020, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
