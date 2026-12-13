import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Film Screening: photo top, a dark strip with the club name, then the film. */
export default defineTemplate({
  id: "film-screening",
  name: "Film Screening",
  kind: "flyer",
  description: "A film club flyer with a photo top and a dark details strip",
  style: { accent: "#b91c1c", accent2: "#fecaca", paper: "#f9fafb", ink: "#111827", headingFont: "space-grotesk", bodyFont: "inter" },
  sections: ["photo", "badge", "event", "cta", "contact"],
  category: "events",
  tags: ["events", "film", "screening", "cinema", "movie"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "ig-34"],
  sampleContent: {
    brand: { name: "The Old Cinema Club", role: "Film society, Lahore", logo: "" },
    headline: { lead: "One night.", accent: "One film." },
    badge: "Members free · Guests PKR 800",
    lede: "A restored classic on the big screen, with an introduction by the director.",
    event: { title: "Mughal-e-Azam · Restored 4K", date: "Saturday, 21 February", time: "7 pm, doors 6:30 pm", place: "Alhamra Hall 2" },
    cta: { title: "Reserve a seat", body: "Only 200 seats in the hall.", button: "Reserve a seat" },
    contact: { website: "oldcinemaclub.pk", email: "", phone: "+92 345 1122334" },
  },
  tree: [
    photo("film-photo", { x: 0, y: 0, w: 1200, h: 640 }),
    shape("film-strip", { x: 0, y: 640, w: 1200, h: 180 }, "rect", { fill: "#111827" }),
    boundText("film-brand", { x: 72, y: 680, w: 1056, h: 44 }, "brand.name", { size: 34, weight: 800, color: "#ffffff" }),
    boundText("film-badge", { x: 72, y: 730, w: 1056, h: 36 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "#fecaca" }),
    boundText("film-lead", { x: 72, y: 860, w: 1056, h: 130 }, "headline.lead", { size: 92, weight: 800 }),
    boundText("film-accent", { x: 72, y: 990, w: 1056, h: 130 }, "headline.accent", { size: 92, weight: 800, color: "var(--accent)" }),
    boundText("film-lede", { x: 72, y: 1150, w: 1056, h: 90 }, "lede", { size: 30, leading: 1.4 }),
    boundText("film-event", { x: 72, y: 1270, w: 1056, h: 44 }, "event.title", { size: 32, weight: 700 }),
    boundText("film-date", { x: 72, y: 1330, w: 340, h: 40 }, "event.date", { size: 26 }),
    boundText("film-time", { x: 440, y: 1330, w: 340, h: 40 }, "event.time", { size: 26 }),
    boundText("film-place", { x: 808, y: 1330, w: 320, h: 40 }, "event.place", { size: 26 }),
    pin(shape("film-cta-bg", { x: 72, y: 1400, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("film-cta", { x: 72, y: 1420, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("film-phone", { x: 430, y: 1420, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
