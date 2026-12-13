import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Open House: a real-estate flyer with the numbers up front. */
export default defineTemplate({
  id: "open-house",
  name: "Open House",
  kind: "flyer",
  description: "A clean open-house flyer with beds, baths and size",
  style: { accent: "#2563eb", accent2: "#93c5fd", paper: "#f6f9ff", ink: "#0a1226", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "stats", "event", "cta", "contact"],
  category: "real-estate",
  tags: ["real estate", "house", "open house", "property", "listing"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Haven Realty", role: "Homes in Lahore", logo: "" },
    headline: { lead: "A home with", accent: "room to breathe." },
    stats: [
      { value: "4", label: "Bedrooms" },
      { value: "3", label: "Baths" },
      { value: "2,400", label: "Sq ft" },
    ],
    event: { title: "Open house this Saturday", date: "Saturday, 20 Dec", time: "11 am – 4 pm", place: "12 Garden Block, DHA" },
    cta: { title: "Book a viewing", body: "Private viewings on weekdays.", button: "Book a viewing" },
    contact: { website: "havenrealty.pk", email: "", phone: "+92 300 7654321" },
  },
  tree: [
    text("house-badge", { x: 72, y: 64, w: 400, h: 44 }, "OPEN HOUSE", { size: 28, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("house-brand", { x: 700, y: 72, w: 428, h: 40 }, "brand.name", { size: 28, weight: 700, align: "right" }),
    boundText("house-lead", { x: 72, y: 150, w: 1056, h: 120 }, "headline.lead", { size: 96, weight: 800 }),
    boundText("house-accent", { x: 72, y: 270, w: 1056, h: 120 }, "headline.accent", { size: 96, weight: 800, color: "var(--accent)" }),
    photo("house-photo", { x: 72, y: 420, w: 1056, h: 520 }, "rounded"),
    boundText("house-s0", { x: 72, y: 980, w: 300, h: 70 }, "stats.0.value", { size: 56, weight: 800 }),
    boundText("house-s0l", { x: 72, y: 1050, w: 300, h: 36 }, "stats.0.label", { size: 26 }),
    boundText("house-s1", { x: 440, y: 980, w: 300, h: 70 }, "stats.1.value", { size: 56, weight: 800 }),
    boundText("house-s1l", { x: 440, y: 1050, w: 300, h: 36 }, "stats.1.label", { size: 26 }),
    boundText("house-s2", { x: 808, y: 980, w: 300, h: 70 }, "stats.2.value", { size: 56, weight: 800 }),
    boundText("house-s2l", { x: 808, y: 1050, w: 300, h: 36 }, "stats.2.label", { size: 26 }),
    boundText("house-event", { x: 72, y: 1120, w: 1056, h: 44 }, "event.title", { size: 32, weight: 700 }),
    boundText("house-date", { x: 72, y: 1170, w: 350, h: 40 }, "event.date", { size: 28 }),
    boundText("house-time", { x: 440, y: 1170, w: 300, h: 40 }, "event.time", { size: 28 }),
    boundText("house-place", { x: 760, y: 1170, w: 368, h: 40 }, "event.place", { size: 28 }),
    pin(shape("house-cta-bg", { x: 72, y: 1300, w: 340, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("house-cta", { x: 72, y: 1322, w: 340, h: 44 }, "cta.button", { size: 32, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("house-phone", { x: 450, y: 1322, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
