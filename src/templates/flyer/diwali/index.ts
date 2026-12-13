import { defineTemplate } from "../../types"
import { boundText, icon, photo, pin, shape, text } from "../../tree"

/** Diwali: a dark flyer in gold and amber, diyas and mithai below the photo. */
export default defineTemplate({
  id: "diwali",
  name: "Diwali",
  kind: "flyer",
  description: "A dark Diwali flyer in gold and amber for festival goods and gifts",
  style: { accent: "#f59e0b", accent2: "#fbbf24", paper: "#2a0a00", ink: "#fef3c7", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "areas", "cta", "contact"],
  category: "seasonal",
  months: [10, 11],
  tags: ["diwali", "deepavali", "festival of lights", "diyas", "november", "seasonal"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a5"],
  sampleContent: {
    brand: { name: "Deepawali Bazaar", role: "Festival goods, Karachi", logo: "" },
    headline: { lead: "Light up", accent: "the night." },
    lede: "Diyas, mithai and fireworks for the festival of lights. Bring the family.",
    badge: "8 November",
    areasTitle: "Diwali at home",
    areas: [
      {
        title: "Festival picks",
        icon: "sparkles",
        items: [
          { name: "Brass diyas", body: "Handcrafted brass diyas, sold in sets of six." },
          { name: "Mithai boxes", body: "Fresh barfi, laddoo and kaju katli, gift packed." },
        ],
      },
      {
        title: "For the evening",
        icon: "star",
        items: [
          { name: "Sparklers", body: "Safe sparklers and flower pots for the garden." },
          { name: "Rangoli kits", body: "Coloured powders and stencils for the doorway." },
        ],
      },
    ],
    cta: { title: "Shop Diwali", body: "Diyas and mithai, delivered before 8 November.", button: "Shop Diwali" },
    contact: { website: "deepawali.pk", email: "", phone: "+92 321 6665544" },
  },
  tree: [
    pin(shape("diwali-bg", { x: 0, y: 0, w: 1200, h: 1500 }, "rect", { fill: "var(--paper)" }), { left: true, right: true, top: true, bottom: true }),
    icon("diwali-icon", { x: 72, y: 64, w: 64, h: 64 }, "sparkles", "var(--accent-2)"),
    boundText("diwali-brand", { x: 160, y: 72, w: 600, h: 44 }, "brand.name", { size: 30, weight: 700 }),
    text("diwali-date", { x: 800, y: 72, w: 328, h: 40 }, "DIWALI 2026", { size: 26, weight: 800, tracking: 0.12, align: "right", color: "var(--accent-2)" }),
    boundText("diwali-lead", { x: 72, y: 170, w: 1056, h: 112 }, "headline.lead", { size: 80, weight: 800 }),
    boundText("diwali-accent", { x: 72, y: 282, w: 1056, h: 112 }, "headline.accent", { size: 80, weight: 800, italic: true, color: "var(--accent-2)" }),
    photo("diwali-photo", { x: 72, y: 430, w: 1056, h: 420 }, "rounded"),
    boundText("diwali-lede", { x: 72, y: 880, w: 1056, h: 80 }, "lede", { size: 28, leading: 1.45 }),
    boundText("diwali-areas", { x: 72, y: 990, w: 1056, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("diwali-sec-0", { x: 72, y: 1046, w: 500, h: 40 }, "areas.0.title", { size: 28, weight: 700 }),
    boundText("diwali-s0-i0", { x: 72, y: 1090, w: 500, h: 36 }, "areas.0.items.0.name", { size: 26, weight: 700 }),
    boundText("diwali-s0-i0b", { x: 72, y: 1126, w: 500, h: 72 }, "areas.0.items.0.body", { size: 22 }),
    boundText("diwali-s0-i1", { x: 72, y: 1206, w: 500, h: 36 }, "areas.0.items.1.name", { size: 26, weight: 700 }),
    boundText("diwali-s0-i1b", { x: 72, y: 1242, w: 500, h: 72 }, "areas.0.items.1.body", { size: 22 }),
    boundText("diwali-sec-1", { x: 640, y: 1046, w: 488, h: 40 }, "areas.1.title", { size: 28, weight: 700 }),
    boundText("diwali-s1-i0", { x: 640, y: 1090, w: 488, h: 36 }, "areas.1.items.0.name", { size: 26, weight: 700 }),
    boundText("diwali-s1-i0b", { x: 640, y: 1126, w: 488, h: 72 }, "areas.1.items.0.body", { size: 22 }),
    boundText("diwali-s1-i1", { x: 640, y: 1206, w: 488, h: 36 }, "areas.1.items.1.name", { size: 26, weight: 700 }),
    boundText("diwali-s1-i1b", { x: 640, y: 1242, w: 488, h: 72 }, "areas.1.items.1.body", { size: 22 }),
    pin(shape("diwali-cta-bg", { x: 72, y: 1360, w: 320, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("diwali-cta", { x: 72, y: 1382, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("diwali-web", { x: 420, y: 1382, w: 500, h: 44 }, "contact.website", { size: 26, color: "var(--accent-2)" }), { left: true, bottom: true }),
  ],
})
