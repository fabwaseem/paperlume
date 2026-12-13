import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Today's Special: a dark story, full-bleed photo, four plates on the pass. */
export default defineTemplate({
  id: "todays-special",
  name: "Today's Special",
  kind: "story",
  description: "A dark story with today's four plates, straight off the pass",
  style: { accent: "#f59e0b", accent2: "#fde68a", paper: "#1c0f04", ink: "#fffbeb", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "photo", "steps", "cta", "contact"],
  category: "restaurant",
  tags: ["restaurant", "special", "today", "menu", "story"],
  addedAt: "2026-12-13",
  formats: ["ig-story", "phone"],
  sampleContent: {
    brand: { name: "Ember Kitchen", role: "Fire cooking, DHA Phase 5", logo: "" },
    badge: "Today's special",
    headline: { lead: "Today's", accent: "special." },
    lede: "Four plates, cooked fresh from 12 pm, until the pass runs out.",
    stepsTitle: "On the pass today",
    steps: [
      { title: "Karahi gosht", body: "Desi ghee, green chillies, fresh naan." },
      { title: "Daal makhani", body: "Slow-cooked black lentils, white butter." },
      { title: "Chicken biryani", body: "Aged basmati, saffron, raita." },
      { title: "Kheer", body: "Rice pudding, pistachio, cardamom." },
    ],
    cta: { title: "Order today's special", body: "Dine in or takeaway, from 12 pm.", button: "Order now" },
    contact: { website: "emberkitchen.pk", email: "", phone: "+92 300 6677889" },
  },
  tree: [
    photo("today-photo", { x: 0, y: 0, w: 1200, h: 880 }, "rounded"),
    boundText("today-brand", { x: 72, y: 64, w: 700, h: 48 }, "brand.name", { size: 40, weight: 800, color: "#ffffff" }),
    boundText("today-badge", { x: 72, y: 800, w: 600, h: 44 }, "badge", { size: 28, weight: 800, tracking: 0.12, color: "var(--accent-2)" }),
    boundText("today-lead", { x: 72, y: 920, w: 1056, h: 130 }, "headline.lead", { size: 100, weight: 800 }),
    boundText("today-accent", { x: 72, y: 1050, w: 1056, h: 130 }, "headline.accent", { size: 100, weight: 800, color: "var(--accent-2)" }),
    boundText("today-lede", { x: 72, y: 1200, w: 1000, h: 90 }, "lede", { size: 30, leading: 1.4 }),
    boundText("today-title", { x: 72, y: 1330, w: 1056, h: 50 }, "stepsTitle", { size: 36, weight: 700 }),
    boundText("today-0", { x: 72, y: 1400, w: 1056, h: 48 }, "steps.0.title", { size: 34, weight: 700 }),
    boundText("today-0b", { x: 72, y: 1448, w: 1056, h: 44 }, "steps.0.body", { size: 28 }),
    boundText("today-1", { x: 72, y: 1520, w: 1056, h: 48 }, "steps.1.title", { size: 34, weight: 700 }),
    boundText("today-1b", { x: 72, y: 1568, w: 1056, h: 44 }, "steps.1.body", { size: 28 }),
    boundText("today-2", { x: 72, y: 1640, w: 1056, h: 48 }, "steps.2.title", { size: 34, weight: 700 }),
    boundText("today-2b", { x: 72, y: 1688, w: 1056, h: 44 }, "steps.2.body", { size: 28 }),
    boundText("today-3", { x: 72, y: 1760, w: 1056, h: 48 }, "steps.3.title", { size: 34, weight: 700 }),
    boundText("today-3b", { x: 72, y: 1808, w: 1056, h: 44 }, "steps.3.body", { size: 28 }),
    pin(shape("today-cta-bg", { x: 72, y: 1960, w: 360, h: 90 }, "rect", { fill: "var(--accent)", radius: 45 }), { left: true, bottom: true }),
    pin(boundText("today-cta", { x: 72, y: 1982, w: 360, h: 48 }, "cta.button", { size: 34, weight: 700, color: "#1c0f04", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("today-phone", { x: 470, y: 1982, w: 500, h: 48 }, "contact.phone", { size: 30 }), { left: true, bottom: true }),
  ],
})
