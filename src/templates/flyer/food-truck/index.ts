import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Food Truck: bold street style, accent band, giant type, stops and price. */
export default defineTemplate({
  id: "food-truck",
  name: "Food Truck",
  kind: "flyer",
  description: "A bold street-food truck flyer with the week's stops and prices",
  style: { accent: "#ea580c", accent2: "#fde047", paper: "#fff7ed", ink: "#1c0f04", headingFont: "archivo", bodyFont: "inter" },
  sections: ["badge", "photo", "event", "stats", "cta", "contact"],
  category: "restaurant",
  tags: ["restaurant", "food truck", "street food", "burgers", "lahore"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a4"],
  sampleContent: {
    brand: { name: "The Rolling Paratha", role: "Street food on wheels", logo: "" },
    badge: "Find us on MM Alam Road",
    headline: { lead: "Street food,", accent: "on wheels." },
    stats: [{ value: "Rs 350", label: "starting price" }],
    event: { title: "This week's stops", date: "Friday to Sunday", time: "6 pm to midnight", place: "MM Alam Road, Gulberg" },
    cta: { title: "Find the truck", body: "We post our live location every evening.", button: "Find the truck" },
    contact: { website: "rollingparatha.pk", email: "", phone: "+92 300 1122334" },
  },
  tree: [
    shape("truck-band", { x: 0, y: 0, w: 1200, h: 200 }, "rect", { fill: "var(--accent)" }),
    boundText("truck-brand", { x: 72, y: 64, w: 700, h: 48 }, "brand.name", { size: 38, weight: 800, color: "#ffffff" }),
    text("truck-tag", { x: 800, y: 72, w: 328, h: 36 }, "EST. 2021", { size: 24, tracking: 0.12, align: "right", color: "#ffffff" }),
    boundText("truck-badge", { x: 72, y: 140, w: 1056, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.1, color: "#ffedd5" }),
    boundText("truck-lead", { x: 72, y: 240, w: 1056, h: 130 }, "headline.lead", { size: 110, weight: 800 }),
    boundText("truck-accent", { x: 72, y: 370, w: 1056, h: 130 }, "headline.accent", { size: 110, weight: 800, color: "var(--accent)" }),
    photo("truck-photo", { x: 72, y: 530, w: 1056, h: 440 }, "rounded"),
    boundText("truck-event", { x: 72, y: 1010, w: 1056, h: 44 }, "event.title", { size: 34, weight: 700 }),
    boundText("truck-date", { x: 72, y: 1064, w: 350, h: 40 }, "event.date", { size: 28 }),
    boundText("truck-time", { x: 440, y: 1064, w: 300, h: 40 }, "event.time", { size: 28 }),
    boundText("truck-place", { x: 760, y: 1064, w: 368, h: 40 }, "event.place", { size: 28 }),
    boundText("truck-stat", { x: 72, y: 1130, w: 220, h: 70 }, "stats.0.value", { size: 56, weight: 800, color: "var(--accent)" }),
    boundText("truck-stat-l", { x: 310, y: 1148, w: 500, h: 40 }, "stats.0.label", { size: 28 }),
    text("truck-menu", { x: 72, y: 1220, w: 1056, h: 40 }, "Smash burgers, loaded fries, karak chai.", { size: 26 }),
    pin(shape("truck-cta-bg", { x: 72, y: 1330, w: 320, h: 84 }, "rect", { fill: "var(--accent)", radius: 42 }), { left: true, bottom: true }),
    pin(boundText("truck-cta", { x: 72, y: 1352, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("truck-phone", { x: 430, y: 1352, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
