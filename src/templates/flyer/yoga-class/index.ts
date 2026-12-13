import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape } from "../../tree"

/** Yoga Class: side photo on the right, calm text column on the left. */
export default defineTemplate({
  id: "yoga-class",
  name: "Yoga Class",
  kind: "flyer",
  description: "A calm side-photo flyer for a yoga studio and its weekly classes",
  style: { accent: "#0d9488", accent2: "#99f6e4", paper: "#f0fdfa", ink: "#042f2e", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "badge", "areas", "event", "cta", "contact"],
  category: "fitness",
  tags: ["fitness", "yoga", "wellness", "studio", "classes"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "pinterest"],
  sampleContent: {
    brand: { name: "Sukoon Yoga Studio", role: "Yoga and breathwork, Gulberg", logo: "" },
    headline: { lead: "Breathe in.", accent: "Stretch out." },
    badge: "New batch · February",
    lede: "Slow morning yoga in the garden studio, mats and chai included.",
    areasTitle: "This week at the studio",
    areas: [
      {
        title: "Morning flow",
        icon: "sparkles",
        items: [
          { name: "Sunrise vinyasa", body: "An energising flow to start the day right." },
          { name: "Gentle hatha", body: "Slow holds and deep breathing, all levels." },
        ],
      },
      {
        title: "Sunset yin",
        icon: "heart",
        items: [
          { name: "Candlelit yin", body: "Long, quiet stretches as the day winds down." },
          { name: "Yoga nidra", body: "Guided rest, blankets provided, eyes closed." },
        ],
      },
    ],
    event: { title: "First class free", date: "Monday to Saturday", time: "7 am and 6 pm", place: "Garden Studio, Gulberg III" },
    cta: { title: "Book your mat", body: "Mats, blocks and chai included.", button: "Book a mat" },
    contact: { website: "sukoonyoga.pk", email: "", phone: "+92 300 9988776" },
  },
  tree: [
    photo("yoga-photo", { x: 700, y: 0, w: 500, h: 1500 }, "rounded"),
    boundText("yoga-brand", { x: 72, y: 64, w: 560, h: 48 }, "brand.name", { size: 38, weight: 800 }),
    boundText("yoga-badge", { x: 72, y: 130, w: 560, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("yoga-lead", { x: 72, y: 200, w: 560, h: 130 }, "headline.lead", { size: 84, weight: 800 }),
    boundText("yoga-accent", { x: 72, y: 330, w: 560, h: 130 }, "headline.accent", { size: 84, weight: 800, color: "var(--accent)" }),
    boundText("yoga-lede", { x: 72, y: 480, w: 560, h: 100 }, "lede", { size: 28, leading: 1.4 }),
    boundText("yoga-areas-title", { x: 72, y: 620, w: 560, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("yoga-sec-0", { x: 72, y: 680, w: 560, h: 40 }, "areas.0.title", { size: 30, weight: 700 }),
    boundText("yoga-s0-i0", { x: 72, y: 728, w: 560, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("yoga-s0-i0b", { x: 72, y: 764, w: 560, h: 72 }, "areas.0.items.0.body", { size: 24 }),
    boundText("yoga-s0-i1", { x: 72, y: 844, w: 560, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("yoga-s0-i1b", { x: 72, y: 880, w: 560, h: 72 }, "areas.0.items.1.body", { size: 24 }),
    divider("yoga-rule", 72, 990, 560),
    boundText("yoga-event", { x: 72, y: 1020, w: 560, h: 40 }, "event.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("yoga-event-date", { x: 72, y: 1068, w: 560, h: 36 }, "event.date", { size: 26 }),
    boundText("yoga-event-time", { x: 72, y: 1108, w: 560, h: 36 }, "event.time", { size: 26 }),
    boundText("yoga-event-place", { x: 72, y: 1148, w: 560, h: 36 }, "event.place", { size: 26 }),
    pin(shape("yoga-cta-bg", { x: 72, y: 1300, w: 300, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("yoga-cta", { x: 72, y: 1320, w: 300, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("yoga-phone", { x: 400, y: 1320, w: 260, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
