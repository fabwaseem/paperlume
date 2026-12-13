import { defineTemplate } from "../../types"
import { boundText, divider, icon, pin, shape, text } from "../../tree"

/**
 * Menu: a tall 5 × 11 menu card. Three columns of dishes from the design's
 * areas, a header and a footer with the address. Laid out at 1200 × 2640.
 */
export default defineTemplate({
  id: "menu",
  name: "Menu",
  kind: "flyer",
  format: "menu",
  formats: ["menu", "dl"],
  description: "A tall restaurant menu, three courses and the contact footer",
  style: { accent: "#b45309", accent2: "#fde68a", paper: "#fdf8ef", ink: "#24170b", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["areas", "contact", "qr"],
  category: "restaurant",
  tags: ["menu", "restaurant", "cafe", "food", "drinks", "print"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Olive & Ember", role: "Kitchen · Bar · Garden", logo: "" },
    headline: { lead: "The", accent: "menu." },
    lede: "Local ingredients, cooked over embers. Ask about tonight's specials.",
    areasTitle: "Everything we cook",
    areas: [
      {
        title: "Starters",
        icon: "star",
        items: [
          { name: "Charred hummus · 950", body: "Smoked chickpeas, olive oil, warm flatbread." },
          { name: "Lentil soup · 750", body: "Slow-cooked lentils, lemon, fresh herbs." },
          { name: "Burrata · 1,450", body: "Tomatoes, basil oil, sourdough." },
        ],
      },
      {
        title: "Mains",
        icon: "heart",
        items: [
          { name: "Ember chicken · 2,400", body: "Charcoal-grilled, garlic butter, seasonal greens." },
          { name: "Wild mushroom risotto · 2,100", body: "Carnaroli rice, parmesan, truffle oil." },
          { name: "Charred aubergine · 1,850", body: "Tahini, pomegranate, mint." },
        ],
      },
      {
        title: "Sweet & drinks",
        icon: "sparkles",
        items: [
          { name: "Burnt basque cake · 850", body: "Vanilla, orange zest, cream." },
          { name: "Mint lemonade · 550", body: "Fresh mint, lime, crushed ice." },
          { name: "House red · glass 900", body: "A medium-bodied blend, served cool." },
        ],
      },
    ],
    cta: { title: "Book a table", body: "Walk-ins welcome, bookings for the weekend.", button: "Book a table" },
    contact: { website: "oliveandember.pk", email: "hello@oliveandember.pk", phone: "+92 300 1234567" },
  },
  tree: [
    icon("menu-mark", { x: 72, y: 72, w: 64, h: 64 }, "sparkles"),
    boundText("menu-brand", { x: 160, y: 68, w: 700, h: 46 }, "brand.name", { size: 38, weight: 800 }),
    boundText("menu-role", { x: 160, y: 116, w: 700, h: 32 }, "brand.role", { size: 22, color: "var(--muted)" }),
    text("menu-est", { x: 880, y: 80, w: 248, h: 34 }, "EST. 2012", { size: 22, tracking: 0.15, align: "right", color: "var(--accent)" }),
    divider("menu-rule", 72, 176, 1056),
    boundText("menu-lead", { x: 72, y: 230, w: 1056, h: 140 }, "headline.lead", { size: 120, weight: 800 }),
    boundText("menu-accent", { x: 72, y: 370, w: 1056, h: 140 }, "headline.accent", { size: 120, weight: 400, italic: true, color: "var(--accent)" }),
    boundText("menu-lede", { x: 72, y: 540, w: 840, h: 80 }, "lede", { size: 26, leading: 1.5, color: "var(--muted)" }),
    divider("menu-rule-2", 72, 660, 1056),
    boundText("menu-areas-title", { x: 72, y: 710, w: 1056, h: 48 }, "areasTitle", { size: 30, weight: 700, tracking: 0.08, color: "var(--accent)" }),
    // Starters
    boundText("menu-s0-title", { x: 72, y: 800, w: 1056, h: 56 }, "areas.0.title", { size: 44, weight: 800 }),
    boundText("menu-s0-i0", { x: 72, y: 872, w: 1056, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("menu-s0-i0b", { x: 72, y: 908, w: 1000, h: 40 }, "areas.0.items.0.body", { size: 22, color: "var(--muted)" }),
    boundText("menu-s0-i1", { x: 72, y: 962, w: 1056, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("menu-s0-i1b", { x: 72, y: 998, w: 1000, h: 40 }, "areas.0.items.1.body", { size: 22, color: "var(--muted)" }),
    boundText("menu-s0-i2", { x: 72, y: 1052, w: 1056, h: 36 }, "areas.0.items.2.name", { size: 28, weight: 700 }),
    boundText("menu-s0-i2b", { x: 72, y: 1088, w: 1000, h: 40 }, "areas.0.items.2.body", { size: 22, color: "var(--muted)" }),
    divider("menu-rule-3", 72, 1156, 1056),
    // Mains
    boundText("menu-s1-title", { x: 72, y: 1200, w: 1056, h: 56 }, "areas.1.title", { size: 44, weight: 800 }),
    boundText("menu-s1-i0", { x: 72, y: 1272, w: 1056, h: 36 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("menu-s1-i0b", { x: 72, y: 1308, w: 1000, h: 40 }, "areas.1.items.0.body", { size: 22, color: "var(--muted)" }),
    boundText("menu-s1-i1", { x: 72, y: 1362, w: 1056, h: 36 }, "areas.1.items.1.name", { size: 28, weight: 700 }),
    boundText("menu-s1-i1b", { x: 72, y: 1398, w: 1000, h: 40 }, "areas.1.items.1.body", { size: 22, color: "var(--muted)" }),
    boundText("menu-s1-i2", { x: 72, y: 1452, w: 1056, h: 36 }, "areas.1.items.2.name", { size: 28, weight: 700 }),
    boundText("menu-s1-i2b", { x: 72, y: 1488, w: 1000, h: 40 }, "areas.1.items.2.body", { size: 22, color: "var(--muted)" }),
    divider("menu-rule-4", 72, 1556, 1056),
    // Sweet & drinks
    boundText("menu-s2-title", { x: 72, y: 1600, w: 1056, h: 56 }, "areas.2.title", { size: 44, weight: 800 }),
    boundText("menu-s2-i0", { x: 72, y: 1672, w: 1056, h: 36 }, "areas.2.items.0.name", { size: 28, weight: 700 }),
    boundText("menu-s2-i0b", { x: 72, y: 1708, w: 1000, h: 40 }, "areas.2.items.0.body", { size: 22, color: "var(--muted)" }),
    boundText("menu-s2-i1", { x: 72, y: 1762, w: 1056, h: 36 }, "areas.2.items.1.name", { size: 28, weight: 700 }),
    boundText("menu-s2-i1b", { x: 72, y: 1798, w: 1000, h: 40 }, "areas.2.items.1.body", { size: 22, color: "var(--muted)" }),
    boundText("menu-s2-i2", { x: 72, y: 1852, w: 1056, h: 36 }, "areas.2.items.2.name", { size: 28, weight: 700 }),
    boundText("menu-s2-i2b", { x: 72, y: 1888, w: 1000, h: 40 }, "areas.2.items.2.body", { size: 22, color: "var(--muted)" }),
    divider("menu-rule-5", 72, 1960, 1056),
    text("menu-note-label", { x: 72, y: 2010, w: 700, h: 34 }, "FROM THE KITCHEN", { size: 22, weight: 800, tracking: 0.18, color: "var(--accent)" }),
    boundText("menu-note", { x: 72, y: 2060, w: 1056, h: 200 }, "cta.body", { size: 40, weight: 400, italic: true, leading: 1.35 }),
    pin(shape("menu-band", { x: 0, y: 2400, w: 1200, h: 240 }, "rect", { fill: "var(--ink)" }), { left: true, right: true, bottom: true }),
    pin(boundText("menu-web", { x: 72, y: 2490, w: 500, h: 36 }, "contact.website", { size: 26, color: "var(--paper)" }), { left: true, bottom: true }),
    pin(boundText("menu-phone", { x: 72, y: 2532, w: 500, h: 36 }, "contact.phone", { size: 26, color: "var(--accent-2)" }), { left: true, bottom: true }),
    pin(boundText("menu-cta", { x: 700, y: 2508, w: 428, h: 48 }, "cta.button", { size: 30, weight: 700, align: "right", color: "var(--accent)" }), {
      right: true,
      bottom: true,
    }),
  ],
})
