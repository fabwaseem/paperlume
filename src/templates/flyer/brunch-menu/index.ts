import { defineTemplate } from "../../types"
import { boundText, divider, photo, shape, text } from "../../tree"

/** Brunch Menu: warm band header, two-column menu, photo strip, CTA bar. */
export default defineTemplate({
  id: "brunch-menu",
  name: "Brunch Menu",
  kind: "flyer",
  description: "A sunny weekend brunch menu with two columns of dishes",
  style: { accent: "#c2410c", accent2: "#fed7aa", paper: "#fffaf0", ink: "#2b1405", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "photo", "areas", "cta", "contact"],
  category: "restaurant",
  tags: ["restaurant", "brunch", "menu", "breakfast", "weekend"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a4"],
  sampleContent: {
    brand: { name: "Chai & Crumb", role: "Brunch cafe in Gulberg", logo: "" },
    badge: "Saturdays and Sundays, 9 am to 2 pm",
    headline: { lead: "Slow mornings,", accent: "hot plates." },
    lede: "Parathas off the griddle, eggs any way you like them, and chai that never runs out.",
    areasTitle: "This weekend's menu",
    areas: [
      {
        title: "From the griddle",
        icon: "star",
        items: [
          { name: "Masala omelette", body: "Three eggs, green chillies, desi ghee, toasted pav." },
          { name: "Halwa puri", body: "Flaky puri, suji halwa, chana masala, achaar." },
        ],
      },
      {
        title: "From the pan",
        icon: "heart",
        items: [
          { name: "Shakshuka Lahore", body: "Poached eggs in spicy tomato masala, sourdough." },
          { name: "Chicken paratha roll", body: "Char-grilled chicken, onions, mint chutney, paratha." },
        ],
      },
    ],
    cta: { title: "Book a brunch table", body: "Walk-ins welcome before 11 am.", button: "Book a table" },
    contact: { website: "chaiandcrumb.pk", email: "", phone: "+92 300 2211334" },
  },
  tree: [
    shape("brunch-band", { x: 0, y: 0, w: 1200, h: 240 }, "rect", { fill: "var(--accent)" }),
    boundText("brunch-brand", { x: 72, y: 66, w: 700, h: 48 }, "brand.name", { size: 38, weight: 800, color: "#ffffff" }),
    boundText("brunch-badge", { x: 72, y: 124, w: 1056, h: 40 }, "badge", { size: 26, color: "#ffedd5" }),
    text("brunch-est", { x: 880, y: 76, w: 248, h: 36 }, "GULBERG", { size: 24, tracking: 0.12, align: "right", color: "#ffffff" }),
    boundText("brunch-lead", { x: 72, y: 280, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("brunch-accent", { x: 72, y: 390, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("brunch-lede", { x: 72, y: 516, w: 1000, h: 80 }, "lede", { size: 28, leading: 1.4 }),
    boundText("brunch-menu", { x: 72, y: 616, w: 1056, h: 44 }, "areasTitle", { size: 34, weight: 700 }),
    boundText("brunch-sec-0", { x: 72, y: 680, w: 500, h: 40 }, "areas.0.title", { size: 30, weight: 700 }),
    boundText("brunch-s0-i0", { x: 72, y: 728, w: 500, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("brunch-s0-i0b", { x: 72, y: 764, w: 500, h: 72 }, "areas.0.items.0.body", { size: 24 }),
    boundText("brunch-s0-i1", { x: 72, y: 844, w: 500, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("brunch-s0-i1b", { x: 72, y: 880, w: 500, h: 72 }, "areas.0.items.1.body", { size: 24 }),
    boundText("brunch-sec-1", { x: 640, y: 680, w: 488, h: 40 }, "areas.1.title", { size: 30, weight: 700 }),
    boundText("brunch-s1-i0", { x: 640, y: 728, w: 488, h: 36 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("brunch-s1-i0b", { x: 640, y: 764, w: 488, h: 72 }, "areas.1.items.0.body", { size: 24 }),
    boundText("brunch-s1-i1", { x: 640, y: 844, w: 488, h: 36 }, "areas.1.items.1.name", { size: 28, weight: 700 }),
    boundText("brunch-s1-i1b", { x: 640, y: 880, w: 488, h: 72 }, "areas.1.items.1.body", { size: 24 }),
    divider("brunch-rule", 72, 986, 1056),
    photo("brunch-photo", { x: 72, y: 1010, w: 1056, h: 280 }, "rounded"),
    shape("brunch-cta-bg", { x: 72, y: 1330, w: 1056, h: 110 }, "rect", { fill: "var(--accent)", radius: 24 }),
    boundText("brunch-cta", { x: 100, y: 1356, w: 400, h: 44 }, "cta.button", { size: 32, weight: 700, color: "#ffffff" }),
    boundText("brunch-phone", { x: 520, y: 1356, w: 580, h: 44 }, "contact.phone", { size: 30, color: "#ffffff", align: "right" }),
  ],
})
