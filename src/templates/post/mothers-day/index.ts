import { defineTemplate } from "../../types"
import { boundText, icon, photo, pin, shape, text } from "../../tree"

/** Mother's Day: a soft pink square post, photo on top and one warm line. */
export default defineTemplate({
  id: "mothers-day",
  name: "Mother's Day",
  kind: "post",
  description: "A soft pink square post for Mother's Day flowers and gifts",
  style: { accent: "#db2777", accent2: "#fbbf24", paper: "#fff1f2", ink: "#4c0519", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "cta", "contact"],
  category: "seasonal",
  months: [5],
  tags: ["mothers day", "may", "flowers", "gift", "mum", "seasonal"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Gulnar Florist", role: "Fresh flowers, Lahore", logo: "" },
    headline: { lead: "For the one", accent: "who gave everything." },
    lede: "Flowers, breakfast in bed and a day that is all hers.",
    badge: "10 May",
    cta: { title: "Order her flowers", body: "Same-day delivery across Lahore on 10 May.", button: "Order flowers" },
    contact: { website: "gulnar.pk", email: "", phone: "+92 321 4445566" },
  },
  tree: [
    photo("mothers-day-photo", { x: 0, y: 0, w: 1200, h: 560 }),
    icon("mothers-day-icon", { x: 72, y: 600, w: 56, h: 56 }, "heart", "var(--accent)"),
    boundText("mothers-day-brand", { x: 144, y: 608, w: 600, h: 44 }, "brand.name", { size: 28, weight: 700 }),
    text("mothers-day-date", { x: 900, y: 608, w: 228, h: 40 }, "10 MAY", { size: 26, weight: 800, tracking: 0.12, align: "right", color: "var(--accent)" }),
    boundText("mothers-day-lead", { x: 72, y: 680, w: 1056, h: 104 }, "headline.lead", { size: 72, weight: 800 }),
    boundText("mothers-day-accent", { x: 72, y: 784, w: 1056, h: 104 }, "headline.accent", { size: 72, weight: 800, italic: true, color: "var(--accent)" }),
    boundText("mothers-day-lede", { x: 72, y: 920, w: 900, h: 74 }, "lede", { size: 28, leading: 1.45 }),
    pin(shape("mothers-day-cta-bg", { x: 72, y: 1030, w: 320, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("mothers-day-cta", { x: 72, y: 1052, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("mothers-day-web", { x: 420, y: 1052, w: 500, h: 44 }, "contact.website", { size: 26 }), { left: true, bottom: true }),
  ],
})
