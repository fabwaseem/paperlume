import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape } from "../../tree"

/** Rehearsal Dinner: a dark flyer, gold type, photo and a two-column menu. */
export default defineTemplate({
  id: "rehearsal-dinner",
  name: "Rehearsal Dinner",
  kind: "flyer",
  description: "A dark rehearsal dinner flyer with a gold headline and the menu",
  style: { accent: "#d97706", accent2: "#fcd34d", paper: "#1c1917", ink: "#fafaf9", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "areas", "event", "cta", "contact"],
  category: "wedding",
  tags: ["wedding", "rehearsal", "dinner", "family", "menu"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "letter"],
  sampleContent: {
    brand: { name: "The Ahmed Family", role: "Rehearsal dinner", logo: "" },
    headline: { lead: "Rehearsal dinner", accent: "for Ayesha & Omar" },
    areasTitle: "The menu",
    areas: [
      {
        title: "Starters",
        icon: "star",
        items: [
          { name: "Charred corn soup", body: "Sweet corn, green chilli, cream." },
          { name: "Seekh kebab platter", body: "Beef kebabs, mint chutney, naan." },
        ],
      },
      {
        title: "Mains",
        icon: "heart",
        items: [
          { name: "Chicken karahi", body: "Desi ghee, green chillies, ginger." },
          { name: "Daal makhani", body: "Slow-cooked lentils, butter, cream." },
        ],
      },
    ],
    event: { title: "Rehearsal dinner", date: "Friday, 18 December 2026", time: "Dinner at 7 pm", place: "The Garden House, Lahore" },
    cta: { title: "Join us", body: "Kindly respond by 10 December.", button: "RSVP by 10 December" },
    contact: { website: "", email: "", phone: "+92 300 5551357" },
  },
  tree: [
    boundText("rehearsal-dinner-brand", { x: 72, y: 72, w: 700, h: 42 }, "brand.name", { size: 30, weight: 800 }),
    boundText("rehearsal-dinner-lead", { x: 72, y: 140, w: 1056, h: 124 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("rehearsal-dinner-accent", { x: 72, y: 272, w: 1056, h: 80 }, "headline.accent", { size: 56, weight: 400, italic: true, color: "var(--accent-2)" }),
    photo("rehearsal-dinner-photo", { x: 72, y: 380, w: 1056, h: 420 }, "rounded"),
    boundText("rehearsal-dinner-menu", { x: 72, y: 840, w: 1056, h: 48 }, "areasTitle", { size: 34, weight: 700 }),
    boundText("rehearsal-dinner-sec-0", { x: 72, y: 896, w: 500, h: 42 }, "areas.0.title", { size: 30, weight: 700, color: "var(--accent-2)" }),
    boundText("rehearsal-dinner-s0-i0", { x: 72, y: 942, w: 500, h: 40 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("rehearsal-dinner-s0-i0b", { x: 72, y: 982, w: 500, h: 40 }, "areas.0.items.0.body", { size: 24 }),
    boundText("rehearsal-dinner-s0-i1", { x: 72, y: 1030, w: 500, h: 40 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("rehearsal-dinner-s0-i1b", { x: 72, y: 1070, w: 500, h: 40 }, "areas.0.items.1.body", { size: 24 }),
    boundText("rehearsal-dinner-sec-1", { x: 640, y: 896, w: 488, h: 42 }, "areas.1.title", { size: 30, weight: 700, color: "var(--accent-2)" }),
    boundText("rehearsal-dinner-s1-i0", { x: 640, y: 942, w: 488, h: 40 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("rehearsal-dinner-s1-i0b", { x: 640, y: 982, w: 488, h: 40 }, "areas.1.items.0.body", { size: 24 }),
    boundText("rehearsal-dinner-s1-i1", { x: 640, y: 1030, w: 488, h: 40 }, "areas.1.items.1.name", { size: 28, weight: 700 }),
    boundText("rehearsal-dinner-s1-i1b", { x: 640, y: 1070, w: 488, h: 40 }, "areas.1.items.1.body", { size: 24 }),
    divider("rehearsal-dinner-rule", 72, 1140, 1056),
    boundText("rehearsal-dinner-date", { x: 72, y: 1170, w: 1056, h: 42 }, "event.date", { size: 30, weight: 700 }),
    boundText("rehearsal-dinner-time", { x: 72, y: 1214, w: 1056, h: 40 }, "event.time", { size: 28 }),
    boundText("rehearsal-dinner-place", { x: 72, y: 1258, w: 1056, h: 40 }, "event.place", { size: 28 }),
    pin(shape("rehearsal-dinner-cta-bg", { x: 72, y: 1350, w: 360, h: 76 }, "rect", { fill: "var(--accent)", radius: 38 }), { left: true, bottom: true }),
    pin(boundText("rehearsal-dinner-cta", { x: 72, y: 1368, w: 360, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("rehearsal-dinner-phone", { x: 460, y: 1368, w: 500, h: 40 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
