import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape, text } from "../../tree"

/** Engagement Party: full-bleed photo band, gold on ivory, centred details. */
export default defineTemplate({
  id: "engagement-party",
  name: "Engagement Party",
  kind: "flyer",
  description: "A warm engagement party invite with a photo band and gold details",
  style: { accent: "#b45309", accent2: "#fde68a", paper: "#fffaf0", ink: "#2b1d0e", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "badge", "event", "statement", "cta", "contact"],
  category: "wedding",
  tags: ["wedding", "engagement", "party", "invite", "celebration"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a4"],
  sampleContent: {
    brand: { name: "Ayesha & Omar", role: "Engagement party", logo: "" },
    headline: { lead: "Ayesha & Omar", accent: "are getting engaged" },
    event: { title: "Engagement party", date: "Saturday, 13 December 2026", time: "Mehndi at 6 pm, dinner at 8", place: "The Garden House, Lahore" },
    statement: { lead: "Two families, one celebration.", accent: "" },
    cta: { title: "Join us", body: "Kindly respond by 5 December.", button: "RSVP by 5 December" },
    contact: { website: "ayeshaomar.pk", email: "", phone: "+92 300 5551234" },
  },
  tree: [
    photo("engagement-party-photo", { x: 0, y: 0, w: 1200, h: 640 }),
    shape("engagement-party-band", { x: 0, y: 640, w: 1200, h: 10 }, "rect", { fill: "var(--accent)" }),
    text("engagement-party-badge", { x: 72, y: 690, w: 1056, h: 36 }, "AN EVENING TO CELEBRATE", { size: 24, weight: 700, tracking: 0.2, color: "var(--accent)", align: "center" }),
    boundText("engagement-party-lead", { x: 72, y: 742, w: 1056, h: 136 }, "headline.lead", { size: 96, weight: 800, align: "center" }),
    boundText("engagement-party-accent", { x: 72, y: 884, w: 1056, h: 76 }, "headline.accent", { size: 54, weight: 400, italic: true, color: "var(--accent)", align: "center" }),
    divider("engagement-party-rule", 480, 990, 240),
    boundText("engagement-party-date", { x: 72, y: 1024, w: 1056, h: 45 }, "event.date", { size: 32, weight: 700, align: "center" }),
    boundText("engagement-party-time", { x: 72, y: 1072, w: 1056, h: 40 }, "event.time", { size: 28, align: "center" }),
    boundText("engagement-party-place", { x: 72, y: 1116, w: 1056, h: 40 }, "event.place", { size: 28, align: "center" }),
    boundText("engagement-party-statement", { x: 72, y: 1190, w: 1056, h: 40 }, "statement.lead", { size: 28, italic: true, align: "center" }),
    pin(shape("engagement-party-cta-bg", { x: 420, y: 1290, w: 360, h: 76 }, "rect", { fill: "var(--accent)", radius: 38 }), { hCenter: true, bottom: true }),
    pin(boundText("engagement-party-cta", { x: 420, y: 1308, w: 360, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      hCenter: true,
      bottom: true,
    }),
    pin(boundText("engagement-party-phone", { x: 72, y: 1400, w: 1056, h: 40 }, "contact.phone", { size: 26, align: "center" }), { hCenter: true, bottom: true }),
  ],
})
