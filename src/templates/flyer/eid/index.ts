import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Eid Mubarak: a big-type flyer in emerald and gold, photo in the middle. */
export default defineTemplate({
  id: "eid",
  name: "Eid Mubarak",
  kind: "flyer",
  description: "A big-type Eid flyer in emerald and gold for shops and family gatherings",
  style: { accent: "#15803d", accent2: "#ca8a04", paper: "#fffbeb", ink: "#14532d", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "stats", "cta", "contact"],
  category: "seasonal",
  months: [3],
  tags: ["eid", "eid ul fitr", "celebration", "family", "march", "seasonal"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a4"],
  sampleContent: {
    brand: { name: "Chandni Bazaar", role: "Eid clothing and gifts", logo: "" },
    headline: { lead: "Eid Mubarak", accent: "to yours." },
    lede: "New clothes, sheer khurma and the whole family at one table. Eid is here.",
    badge: "Eid ul Fitr",
    stats: [
      { value: "3", label: "days of feasting" },
      { value: "20%", label: "off eid outfits" },
      { value: "50+", label: "mehndi designs" },
    ],
    cta: { title: "Shop the eid edit", body: "New arrivals for the whole family.", button: "Shop eid" },
    contact: { website: "chandnibazaar.pk", email: "", phone: "+92 333 2221110" },
  },
  tree: [
    boundText("eid-brand", { x: 72, y: 64, w: 700, h: 44 }, "brand.name", { size: 30, weight: 700 }),
    text("eid-date", { x: 800, y: 72, w: 328, h: 36 }, "EID UL FITR", { size: 24, tracking: 0.14, align: "right", color: "var(--accent)" }),
    boundText("eid-lead", { x: 72, y: 180, w: 1056, h: 168 }, "headline.lead", { size: 120, weight: 800 }),
    boundText("eid-accent", { x: 72, y: 348, w: 1056, h: 168 }, "headline.accent", { size: 120, weight: 800, italic: true, color: "var(--accent)" }),
    boundText("eid-lede", { x: 72, y: 550, w: 900, h: 80 }, "lede", { size: 28, leading: 1.45 }),
    photo("eid-photo", { x: 72, y: 660, w: 1056, h: 380 }, "rounded"),
    boundText("eid-stat-0", { x: 72, y: 1080, w: 320, h: 120 }, "stats.0.value", { size: 96, weight: 800, color: "var(--accent)" }),
    boundText("eid-stat-0l", { x: 72, y: 1200, w: 320, h: 40 }, "stats.0.label", { size: 26 }),
    boundText("eid-stat-1", { x: 440, y: 1080, w: 320, h: 120 }, "stats.1.value", { size: 96, weight: 800, color: "var(--accent)" }),
    boundText("eid-stat-1l", { x: 440, y: 1200, w: 320, h: 40 }, "stats.1.label", { size: 26 }),
    boundText("eid-stat-2", { x: 808, y: 1080, w: 320, h: 120 }, "stats.2.value", { size: 96, weight: 800, color: "var(--accent)" }),
    boundText("eid-stat-2l", { x: 808, y: 1200, w: 320, h: 40 }, "stats.2.label", { size: 26 }),
    pin(shape("eid-cta-bg", { x: 72, y: 1330, w: 300, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("eid-cta", { x: 72, y: 1352, w: 300, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("eid-web", { x: 400, y: 1352, w: 500, h: 44 }, "contact.website", { size: 26 }), { left: true, bottom: true }),
  ],
})
