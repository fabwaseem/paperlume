import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Food Drive: side photo, green palette, most-needed list on the right. */
export default defineTemplate({
  id: "food-drive",
  name: "Food Drive",
  kind: "flyer",
  description: "A food drive flyer with a side photo and a most-needed list",
  style: { accent: "#4d7c0f", accent2: "#d9f99d", paper: "#f7fee7", ink: "#1a2e05", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "areas", "event", "cta", "contact"],
  category: "nonprofit",
  tags: ["nonprofit", "food drive", "donate", "hunger", "community"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "ig-34"],
  sampleContent: {
    brand: { name: "Rizq Foundation", role: "Food drive", logo: "" },
    headline: { lead: "Fill a plate.", accent: "Feed a family." },
    lede: "One bag of groceries feeds a family for a week.",
    areasTitle: "Most needed",
    areas: [
      {
        title: "Dry goods",
        icon: "heart",
        items: [
          { name: "Rice and flour", body: "5 kg bags, any brand." },
          { name: "Cooking oil", body: "1 litre bottles, sealed." },
        ],
      },
      {
        title: "And more",
        icon: "star",
        items: [
          { name: "Lentils and pulses", body: "Dried, in sealed packs." },
          { name: "Tea and sugar", body: "Everyday essentials." },
        ],
      },
    ],
    event: { title: "Food drive", date: "Every Saturday in December", time: "10 am to 2 pm", place: "Rizq Warehouse, Gulberg, Lahore" },
    cta: { title: "Drop off food", body: "Drop off any Saturday, 10 am to 2 pm.", button: "Drop off food" },
    contact: { website: "rizqfoundation.pk", email: "", phone: "+92 300 5552468" },
  },
  tree: [
    photo("food-drive-photo", { x: 0, y: 0, w: 480, h: 1500 }),
    text("food-drive-badge", { x: 552, y: 90, w: 576, h: 36 }, "FOOD DRIVE", { size: 24, weight: 700, tracking: 0.2, color: "var(--accent)" }),
    boundText("food-drive-lead", { x: 552, y: 150, w: 576, h: 101 }, "headline.lead", { size: 72, weight: 800 }),
    boundText("food-drive-accent", { x: 552, y: 256, w: 576, h: 101 }, "headline.accent", { size: 72, weight: 800, color: "var(--accent)" }),
    boundText("food-drive-lede", { x: 552, y: 380, w: 576, h: 80 }, "lede", { size: 28 }),
    boundText("food-drive-areas-title", { x: 552, y: 500, w: 576, h: 48 }, "areasTitle", { size: 34, weight: 700 }),
    boundText("food-drive-sec-0", { x: 552, y: 560, w: 576, h: 42 }, "areas.0.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("food-drive-s0-i0", { x: 552, y: 606, w: 576, h: 40 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("food-drive-s0-i0b", { x: 552, y: 646, w: 576, h: 40 }, "areas.0.items.0.body", { size: 24 }),
    boundText("food-drive-s0-i1", { x: 552, y: 694, w: 576, h: 40 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("food-drive-s0-i1b", { x: 552, y: 734, w: 576, h: 40 }, "areas.0.items.1.body", { size: 24 }),
    boundText("food-drive-sec-1", { x: 552, y: 790, w: 576, h: 42 }, "areas.1.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("food-drive-s1-i0", { x: 552, y: 836, w: 576, h: 40 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("food-drive-s1-i0b", { x: 552, y: 876, w: 576, h: 40 }, "areas.1.items.0.body", { size: 24 }),
    boundText("food-drive-s1-i1", { x: 552, y: 924, w: 576, h: 40 }, "areas.1.items.1.name", { size: 28, weight: 700 }),
    boundText("food-drive-s1-i1b", { x: 552, y: 964, w: 576, h: 40 }, "areas.1.items.1.body", { size: 24 }),
    boundText("food-drive-date", { x: 552, y: 1030, w: 576, h: 42 }, "event.date", { size: 30, weight: 700 }),
    boundText("food-drive-time", { x: 552, y: 1074, w: 576, h: 40 }, "event.time", { size: 28 }),
    boundText("food-drive-place", { x: 552, y: 1118, w: 576, h: 40 }, "event.place", { size: 28 }),
    pin(shape("food-drive-cta-bg", { x: 552, y: 1200, w: 320, h: 76 }, "rect", { fill: "var(--accent)", radius: 38 }), { left: true, bottom: true }),
    pin(boundText("food-drive-cta", { x: 552, y: 1218, w: 320, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("food-drive-phone", { x: 552, y: 1310, w: 576, h: 40 }, "contact.phone", { size: 26 }), { left: true, bottom: true }),
  ],
})
