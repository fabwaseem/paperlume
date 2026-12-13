import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Holi: a bright flyer with a full-width photo band and the festival details below. */
export default defineTemplate({
  id: "holi",
  name: "Holi",
  kind: "flyer",
  description: "A bright Holi flyer for a colour festival in the open air",
  style: { accent: "#db2777", accent2: "#f59e0b", paper: "#fff7ed", ink: "#1c1917", headingFont: "bricolage", bodyFont: "inter" },
  sections: ["photo", "event", "areas", "cta", "contact"],
  category: "seasonal",
  months: [3],
  tags: ["holi", "colour festival", "march", "spring", "festival", "seasonal"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "pinterest"],
  sampleContent: {
    brand: { name: "Rang Mahal Events", role: "Festivals and open-air parties", logo: "" },
    headline: { lead: "Come play", accent: "with colour." },
    lede: "Gulal, music and thandai in the open air. Wear white, leave pink.",
    badge: "4 March",
    event: { title: "Holi Colour Fest", date: "Wednesday, 4 March", time: "11 am to 4 pm", place: "Racecourse Park, Lahore" },
    areasTitle: "What is included",
    areas: [
      {
        title: "In the ticket",
        icon: "sparkles",
        items: [
          { name: "Organic gulal", body: "Skin-safe colours in pink, yellow and green." },
          { name: "Thandai and chaat", body: "Cold thandai, gol gappay and street chaat all day." },
        ],
      },
    ],
    cta: { title: "Get your ticket", body: "Early bird tickets until 25 February.", button: "Get tickets" },
    contact: { website: "rangmahal.pk", email: "", phone: "+92 300 5550192" },
  },
  tree: [
    photo("holi-photo", { x: 0, y: 0, w: 1200, h: 520 }),
    shape("holi-badge-bg", { x: 72, y: 460, w: 260, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }),
    text("holi-badge", { x: 72, y: 478, w: 260, h: 44 }, "HOLI 2026", { size: 28, weight: 800, align: "center", color: "#ffffff" }),
    boundText("holi-brand", { x: 72, y: 560, w: 700, h: 44 }, "brand.name", { size: 30, weight: 700 }),
    boundText("holi-lead", { x: 72, y: 630, w: 1056, h: 112 }, "headline.lead", { size: 80, weight: 800 }),
    boundText("holi-accent", { x: 72, y: 742, w: 1056, h: 112 }, "headline.accent", { size: 80, weight: 800, italic: true, color: "var(--accent)" }),
    boundText("holi-lede", { x: 72, y: 880, w: 1056, h: 80 }, "lede", { size: 28, leading: 1.45 }),
    boundText("holi-event", { x: 72, y: 990, w: 1056, h: 44 }, "event.title", { size: 32, weight: 700 }),
    boundText("holi-date", { x: 72, y: 1040, w: 500, h: 40 }, "event.date", { size: 26, weight: 700 }),
    boundText("holi-time", { x: 640, y: 1040, w: 488, h: 40 }, "event.time", { size: 26 }),
    boundText("holi-place", { x: 72, y: 1084, w: 1056, h: 40 }, "event.place", { size: 26 }),
    boundText("holi-areas", { x: 72, y: 1160, w: 1056, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("holi-sec-0", { x: 72, y: 1216, w: 1056, h: 40 }, "areas.0.title", { size: 28, weight: 700 }),
    boundText("holi-s0-i0", { x: 72, y: 1260, w: 500, h: 36 }, "areas.0.items.0.name", { size: 26, weight: 700 }),
    boundText("holi-s0-i0b", { x: 72, y: 1296, w: 500, h: 72 }, "areas.0.items.0.body", { size: 22 }),
    boundText("holi-s0-i1", { x: 640, y: 1260, w: 488, h: 36 }, "areas.0.items.1.name", { size: 26, weight: 700 }),
    boundText("holi-s0-i1b", { x: 640, y: 1296, w: 488, h: 72 }, "areas.0.items.1.body", { size: 22 }),
    pin(shape("holi-cta-bg", { x: 72, y: 1400, w: 300, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("holi-cta", { x: 72, y: 1418, w: 300, h: 44 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("holi-web", { x: 400, y: 1418, w: 500, h: 44 }, "contact.website", { size: 26 }), { left: true, bottom: true }),
  ],
})
