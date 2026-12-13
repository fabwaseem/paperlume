import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Just Sold: one giant SOLD, headline, photo, a short result statement. */
export default defineTemplate({
  id: "just-sold",
  name: "Just Sold",
  kind: "flyer",
  description: "A bold just-sold flyer led by one giant word and the result",
  style: { accent: "#15803d", accent2: "#86efac", paper: "#f0fdf4", ink: "#0b1f10", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["badge", "photo", "statement", "cta", "contact"],
  category: "real-estate",
  tags: ["real estate", "sold", "house", "agent", "dha"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "ig-34"],
  sampleContent: {
    brand: { name: "Haven Realty", role: "Homes in Lahore", logo: "" },
    badge: "Sold in 18 days",
    headline: { lead: "Another home,", accent: "another happy family." },
    statement: { lead: "Sold in 18 days, above asking price,", accent: "in DHA Phase 6." },
    cta: { title: "Sell with us", body: "Free valuation, honest advice, no pressure.", button: "Sell with us" },
    contact: { website: "havenrealty.pk", email: "", phone: "+92 300 7654321" },
  },
  tree: [
    text("sold-big", { x: 72, y: 56, w: 700, h: 200 }, "SOLD", { size: 170, weight: 800, color: "var(--accent)" }),
    boundText("sold-badge", { x: 800, y: 130, w: 328, h: 40 }, "badge", { size: 28, weight: 700, align: "right", color: "var(--accent)" }),
    boundText("sold-lead", { x: 72, y: 290, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("sold-accent", { x: 72, y: 400, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    photo("sold-photo", { x: 72, y: 530, w: 1056, h: 480 }, "rounded"),
    boundText("sold-state", { x: 72, y: 1050, w: 1056, h: 48 }, "statement.lead", { size: 34 }),
    boundText("sold-state-a", { x: 72, y: 1102, w: 1056, h: 48 }, "statement.accent", { size: 34, color: "var(--accent)" }),
    boundText("sold-brand", { x: 72, y: 1190, w: 1056, h: 44 }, "brand.name", { size: 30, weight: 700 }),
    pin(shape("sold-cta-bg", { x: 72, y: 1330, w: 320, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("sold-cta", { x: 72, y: 1352, w: 320, h: 44 }, "cta.button", { size: 32, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("sold-phone", { x: 430, y: 1352, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
