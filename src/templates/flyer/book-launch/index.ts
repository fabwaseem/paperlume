import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Book Launch: centred type, photo in the middle, details in a row. */
export default defineTemplate({
  id: "book-launch",
  name: "Book Launch",
  kind: "flyer",
  description: "A centred book launch flyer with the cover photo and launch details",
  style: { accent: "#92400e", accent2: "#fde68a", paper: "#fffbeb", ink: "#451a03", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "photo", "statement", "event", "cta", "contact"],
  category: "events",
  tags: ["events", "book", "launch", "author", "reading"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a5"],
  sampleContent: {
    brand: { name: "Readings Bookshop", role: "Independent bookshop, Lahore", logo: "" },
    headline: { lead: "A story", accent: "worth waiting for." },
    badge: "Launch night · Free entry",
    statement: { lead: "Sara Malik launches her debut novel, with a reading and signing.", accent: "Books on sale at the launch." },
    event: { title: "The Long Monsoon · Sara Malik", date: "Thursday, 26 February", time: "6 pm, reading at 6:30", place: "Readings, Gulberg" },
    cta: { title: "Save your seat", body: "Seating is limited to 80.", button: "Save a seat" },
    contact: { website: "readings.pk", email: "", phone: "+92 300 9876543" },
  },
  tree: [
    boundText("book-brand", { x: 72, y: 64, w: 1056, h: 48 }, "brand.name", { size: 38, weight: 800, align: "center" }),
    boundText("book-badge", { x: 72, y: 128, w: 1056, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent)", align: "center" }),
    boundText("book-lead", { x: 72, y: 220, w: 1056, h: 140 }, "headline.lead", { size: 96, weight: 800, align: "center" }),
    boundText("book-accent", { x: 72, y: 360, w: 1056, h: 140 }, "headline.accent", { size: 96, weight: 800, color: "var(--accent)", align: "center" }),
    photo("book-photo", { x: 72, y: 540, w: 1056, h: 480 }, "rounded"),
    boundText("book-statement", { x: 72, y: 1050, w: 1056, h: 90 }, "statement.lead", { size: 32, leading: 1.4, align: "center" }),
    boundText("book-statement-a", { x: 72, y: 1140, w: 1056, h: 44 }, "statement.accent", { size: 28, weight: 700, color: "var(--accent)", align: "center" }),
    boundText("book-date", { x: 72, y: 1210, w: 360, h: 40 }, "event.date", { size: 26, align: "center" }),
    boundText("book-time", { x: 448, y: 1210, w: 320, h: 40 }, "event.time", { size: 26, align: "center" }),
    boundText("book-place", { x: 784, y: 1210, w: 344, h: 40 }, "event.place", { size: 26, align: "center" }),
    pin(shape("book-cta-bg", { x: 450, y: 1300, w: 300, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("book-cta", { x: 450, y: 1320, w: 300, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("book-web", { x: 72, y: 1410, w: 1056, h: 40 }, "contact.website", { size: 28, align: "center" }), { left: true, bottom: true }),
  ],
})
