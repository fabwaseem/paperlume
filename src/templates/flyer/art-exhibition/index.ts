import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape } from "../../tree"

/** Art Exhibition: photo column on the left, exhibition details on the right. */
export default defineTemplate({
  id: "art-exhibition",
  name: "Art Exhibition",
  kind: "flyer",
  description: "A gallery flyer with a side photo and the exhibition details",
  style: { accent: "#be185d", accent2: "#fbcfe8", paper: "#fff1f2", ink: "#4c0519", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "badge", "event", "areas", "cta", "contact"],
  category: "events",
  tags: ["events", "art", "exhibition", "gallery", "painting"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "letter"],
  sampleContent: {
    brand: { name: "Canvas Gallery", role: "Art gallery, Gulberg", logo: "" },
    headline: { lead: "Colour in", accent: "every shade." },
    badge: "Opening night · 6 pm",
    lede: "New paintings by Ayesha Khan, inspired by the streets of Lahore.",
    event: { title: "Shades of Lahore", date: "6 to 28 February", time: "Open daily, 11 am to 8 pm", place: "Canvas Gallery, Gulberg III" },
    areasTitle: "On show",
    areas: [
      {
        title: "Paintings",
        icon: "camera",
        items: [
          { name: "Street Series", body: "Twelve canvases, Anarkali to Liberty." },
          { name: "Rooftop Light", body: "Evening light over the old city." },
        ],
      },
    ],
    cta: { title: "Visit the gallery", body: "Entry is free, all are welcome.", button: "Plan a visit" },
    contact: { website: "canvasgallery.pk", email: "", phone: "+92 300 2468135" },
  },
  tree: [
    photo("art-photo", { x: 0, y: 0, w: 500, h: 1500 }, "rounded"),
    boundText("art-brand", { x: 572, y: 64, w: 556, h: 48 }, "brand.name", { size: 36, weight: 800 }),
    boundText("art-badge", { x: 572, y: 128, w: 556, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("art-lead", { x: 572, y: 200, w: 556, h: 130 }, "headline.lead", { size: 80, weight: 800 }),
    boundText("art-accent", { x: 572, y: 330, w: 556, h: 130 }, "headline.accent", { size: 80, weight: 800, color: "var(--accent)" }),
    boundText("art-lede", { x: 572, y: 480, w: 556, h: 100 }, "lede", { size: 28, leading: 1.4 }),
    boundText("art-event", { x: 572, y: 620, w: 556, h: 44 }, "event.title", { size: 30, weight: 700 }),
    boundText("art-date", { x: 572, y: 672, w: 556, h: 40 }, "event.date", { size: 26 }),
    boundText("art-time", { x: 572, y: 714, w: 556, h: 40 }, "event.time", { size: 26 }),
    boundText("art-place", { x: 572, y: 756, w: 556, h: 40 }, "event.place", { size: 26 }),
    divider("art-rule", 572, 830, 556),
    boundText("art-areas-title", { x: 572, y: 860, w: 556, h: 44 }, "areasTitle", { size: 32, weight: 700 }),
    boundText("art-sec-0", { x: 572, y: 914, w: 556, h: 40 }, "areas.0.title", { size: 30, weight: 700 }),
    boundText("art-s0-i0", { x: 572, y: 960, w: 556, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("art-s0-i0b", { x: 572, y: 996, w: 556, h: 40 }, "areas.0.items.0.body", { size: 24 }),
    boundText("art-s0-i1", { x: 572, y: 1044, w: 556, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("art-s0-i1b", { x: 572, y: 1080, w: 556, h: 40 }, "areas.0.items.1.body", { size: 24 }),
    pin(shape("art-cta-bg", { x: 572, y: 1200, w: 300, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("art-cta", { x: 572, y: 1220, w: 300, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("art-phone", { x: 572, y: 1310, w: 556, h: 40 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
