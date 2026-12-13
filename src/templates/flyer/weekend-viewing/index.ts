import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Weekend Viewing: event card in the middle, photo, numbers, CTA. */
export default defineTemplate({
  id: "weekend-viewing",
  name: "Weekend Viewing",
  kind: "flyer",
  description: "A violet open-house flyer built around the weekend event card",
  style: { accent: "#7c3aed", accent2: "#ede9fe", paper: "#faf5ff", ink: "#1e0a3c", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["badge", "event", "photo", "stats", "cta", "contact"],
  category: "real-estate",
  tags: ["real estate", "open house", "viewing", "weekend", "house"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "letter"],
  sampleContent: {
    brand: { name: "Haven Realty", role: "Homes in Lahore", logo: "" },
    badge: "This weekend",
    headline: { lead: "Come and see", accent: "your next home." },
    event: { title: "Weekend viewing", date: "Saturday, 20 Dec", time: "11 am to 4 pm", place: "House 14, Street 3, Askari 11" },
    stats: [
      { value: "4", label: "Bedrooms" },
      { value: "3", label: "Baths" },
      { value: "2,200", label: "Sq ft" },
    ],
    cta: { title: "Book a viewing", body: "Walk-ins welcome, no appointment needed.", button: "Book a viewing" },
    contact: { website: "havenrealty.pk", email: "", phone: "+92 300 7654321" },
  },
  tree: [
    text("view-badge", { x: 72, y: 64, w: 400, h: 44 }, "THIS WEEKEND", { size: 28, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("view-brand", { x: 700, y: 72, w: 428, h: 40 }, "brand.name", { size: 28, weight: 700, align: "right" }),
    boundText("view-lead", { x: 72, y: 130, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("view-accent", { x: 72, y: 240, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    shape("view-event-bg", { x: 72, y: 380, w: 1056, h: 250 }, "rect", { fill: "var(--accent-2)", radius: 28 }),
    boundText("view-event", { x: 112, y: 414, w: 976, h: 48 }, "event.title", { size: 36, weight: 800 }),
    boundText("view-date", { x: 112, y: 474, w: 976, h: 44 }, "event.date", { size: 30, weight: 700 }),
    boundText("view-time", { x: 112, y: 524, w: 976, h: 44 }, "event.time", { size: 30 }),
    boundText("view-place", { x: 112, y: 574, w: 976, h: 44 }, "event.place", { size: 30 }),
    photo("view-photo", { x: 72, y: 660, w: 1056, h: 420 }, "rounded"),
    boundText("view-s0", { x: 72, y: 1110, w: 300, h: 70 }, "stats.0.value", { size: 56, weight: 800 }),
    boundText("view-s0l", { x: 72, y: 1180, w: 300, h: 36 }, "stats.0.label", { size: 26 }),
    boundText("view-s1", { x: 440, y: 1110, w: 300, h: 70 }, "stats.1.value", { size: 56, weight: 800 }),
    boundText("view-s1l", { x: 440, y: 1180, w: 300, h: 36 }, "stats.1.label", { size: 26 }),
    boundText("view-s2", { x: 808, y: 1110, w: 300, h: 70 }, "stats.2.value", { size: 56, weight: 800 }),
    boundText("view-s2l", { x: 808, y: 1180, w: 300, h: 36 }, "stats.2.label", { size: 26 }),
    pin(shape("view-cta-bg", { x: 72, y: 1330, w: 340, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("view-cta", { x: 72, y: 1352, w: 340, h: 44 }, "cta.button", { size: 30, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("view-phone", { x: 450, y: 1352, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
