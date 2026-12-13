import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape, text } from "../../tree"

/** Christmas: a side-photo flyer, the photo running the full left edge. */
export default defineTemplate({
  id: "christmas",
  name: "Christmas",
  kind: "flyer",
  description: "A Christmas flyer with a full-height photo down the left edge",
  style: { accent: "#dc2626", accent2: "#166534", paper: "#f0fdf4", ink: "#052e16", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "areas", "event", "cta", "contact"],
  category: "seasonal",
  months: [12],
  tags: ["christmas", "december", "dinner", "carols", "family", "seasonal"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "letter"],
  sampleContent: {
    brand: { name: "The Holly and Ivy", role: "Christmas restaurant, Murree", logo: "" },
    headline: { lead: "Merry", accent: "Christmas." },
    lede: "Roast dinner, mince pies and carols by the fire, with the whole family.",
    badge: "25 December",
    areasTitle: "Christmas Day",
    areas: [
      {
        title: "On the table",
        icon: "star",
        items: [
          { name: "Roast turkey", body: "Slow-roasted turkey with all the trimmings." },
          { name: "Christmas pudding", body: "Steamed pudding, brandy butter and custard." },
        ],
      },
    ],
    event: { title: "Carols by candlelight", date: "Christmas Eve, 24 December", time: "7 pm to 9 pm", place: "St Mary's Hall, Murree Road" },
    cta: { title: "Book Christmas Day", body: "Tables for Christmas Day are booking fast.", button: "Book now" },
    contact: { website: "hollyandivy.pk", email: "", phone: "+92 300 1212121" },
  },
  tree: [
    photo("christmas-photo", { x: 0, y: 0, w: 520, h: 1500 }),
    boundText("christmas-brand", { x: 580, y: 72, w: 548, h: 44 }, "brand.name", { size: 30, weight: 700 }),
    text("christmas-date", { x: 580, y: 128, w: 548, h: 36 }, "25 DECEMBER", { size: 24, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("christmas-lead", { x: 580, y: 200, w: 548, h: 112 }, "headline.lead", { size: 80, weight: 800 }),
    boundText("christmas-accent", { x: 580, y: 312, w: 548, h: 112 }, "headline.accent", { size: 80, weight: 800, italic: true, color: "var(--accent)" }),
    boundText("christmas-lede", { x: 580, y: 450, w: 548, h: 150 }, "lede", { size: 26, leading: 1.5 }),
    boundText("christmas-areas", { x: 580, y: 630, w: 548, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("christmas-sec-0", { x: 580, y: 686, w: 548, h: 40 }, "areas.0.title", { size: 28, weight: 700 }),
    boundText("christmas-s0-i0", { x: 580, y: 730, w: 548, h: 36 }, "areas.0.items.0.name", { size: 26, weight: 700 }),
    boundText("christmas-s0-i0b", { x: 580, y: 766, w: 548, h: 72 }, "areas.0.items.0.body", { size: 22 }),
    boundText("christmas-s0-i1", { x: 580, y: 846, w: 548, h: 36 }, "areas.0.items.1.name", { size: 26, weight: 700 }),
    boundText("christmas-s0-i1b", { x: 580, y: 882, w: 548, h: 72 }, "areas.0.items.1.body", { size: 22 }),
    divider("christmas-rule", 580, 1000, 548),
    boundText("christmas-event", { x: 580, y: 1030, w: 548, h: 40 }, "event.title", { size: 28, weight: 700 }),
    boundText("christmas-date-2", { x: 580, y: 1074, w: 548, h: 36 }, "event.date", { size: 24 }),
    boundText("christmas-time", { x: 580, y: 1114, w: 548, h: 36 }, "event.time", { size: 24 }),
    boundText("christmas-place", { x: 580, y: 1154, w: 548, h: 36 }, "event.place", { size: 24 }),
    pin(shape("christmas-cta-bg", { x: 580, y: 1260, w: 300, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("christmas-cta", { x: 580, y: 1282, w: 300, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("christmas-web", { x: 580, y: 1370, w: 548, h: 40 }, "contact.website", { size: 24, color: "var(--accent-2)" }), { left: true, bottom: true }),
  ],
})
