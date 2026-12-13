import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape, text } from "../../tree"

/** Father's Day: a blue square post with the photo on the left and gift ideas below. */
export default defineTemplate({
  id: "fathers-day",
  name: "Father's Day",
  kind: "post",
  description: "A blue square post for Father's Day gifts that beat socks",
  style: { accent: "#1d4ed8", accent2: "#f59e0b", paper: "#eff6ff", ink: "#172554", headingFont: "archivo", bodyFont: "inter" },
  sections: ["photo", "areas", "cta", "contact"],
  category: "seasonal",
  months: [6],
  tags: ["fathers day", "june", "gift", "dad", "mens gifts", "seasonal"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-34"],
  sampleContent: {
    brand: { name: "The Gentleman's Store", role: "Gifts for men, Karachi", logo: "" },
    headline: { lead: "Dad deserves", accent: "better than socks." },
    lede: "A proper gift for the man who fixed everything with tape and patience.",
    badge: "21 June",
    areasTitle: "Gift ideas",
    areas: [
      {
        title: "For dad",
        icon: "star",
        items: [
          { name: "Leather wallet", body: "Full-grain leather, his initials embossed free." },
          { name: "Grooming kit", body: "Beard oil, balm and a wooden comb in a gift box." },
        ],
      },
    ],
    cta: { title: "Shop gifts for dad", body: "Free gift wrap and a card, until 21 June.", button: "Shop gifts" },
    contact: { website: "gentlemans.pk", email: "", phone: "+92 300 7778899" },
  },
  tree: [
    photo("fathers-day-photo", { x: 72, y: 72, w: 480, h: 560 }, "rounded"),
    boundText("fathers-day-brand", { x: 600, y: 80, w: 528, h: 44 }, "brand.name", { size: 30, weight: 700 }),
    text("fathers-day-date", { x: 600, y: 140, w: 528, h: 36 }, "21 JUNE", { size: 24, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("fathers-day-lead", { x: 600, y: 200, w: 528, h: 100 }, "headline.lead", { size: 64, weight: 800 }),
    boundText("fathers-day-accent", { x: 600, y: 300, w: 528, h: 180 }, "headline.accent", { size: 64, weight: 800, color: "var(--accent)" }),
    boundText("fathers-day-lede", { x: 600, y: 500, w: 528, h: 150 }, "lede", { size: 26, leading: 1.5 }),
    divider("fathers-day-rule", 72, 680, 1056),
    boundText("fathers-day-areas", { x: 72, y: 716, w: 1056, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("fathers-day-sec-0", { x: 72, y: 772, w: 1056, h: 40 }, "areas.0.title", { size: 28, weight: 700 }),
    boundText("fathers-day-s0-i0", { x: 72, y: 820, w: 500, h: 36 }, "areas.0.items.0.name", { size: 26, weight: 700 }),
    boundText("fathers-day-s0-i0b", { x: 72, y: 856, w: 500, h: 72 }, "areas.0.items.0.body", { size: 22 }),
    boundText("fathers-day-s0-i1", { x: 640, y: 820, w: 488, h: 36 }, "areas.0.items.1.name", { size: 26, weight: 700 }),
    boundText("fathers-day-s0-i1b", { x: 640, y: 856, w: 488, h: 72 }, "areas.0.items.1.body", { size: 22 }),
    pin(shape("fathers-day-cta-bg", { x: 72, y: 1030, w: 320, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("fathers-day-cta", { x: 72, y: 1052, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("fathers-day-web", { x: 420, y: 1052, w: 500, h: 44 }, "contact.website", { size: 26 }), { left: true, bottom: true }),
  ],
})
