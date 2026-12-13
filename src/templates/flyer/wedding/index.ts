import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Wedding Invite: a centred flyer, arched portrait, details below. */
export default defineTemplate({
  id: "wedding",
  name: "Wedding Invite",
  kind: "flyer",
  description: "A centred wedding invitation flyer, portrait in an arch",
  style: { accent: "#be185d", accent2: "#fbcfe8", paper: "#fffaf5", ink: "#3f1d2c", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "event", "cta", "contact"],
  category: "wedding",
  tags: ["wedding", "invite", "invitation", "marriage", "celebration"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Ayesha & Bilal", role: "Wedding", logo: "" },
    headline: { lead: "Ayesha & Bilal", accent: "are getting married" },
    event: { title: "The wedding", date: "Saturday, 20 December 2026", time: "Reception at 7 pm", place: "The Garden House, Lahore" },
    cta: { title: "RSVP", body: "Kindly respond by 1 December.", button: "RSVP" },
    contact: { website: "", email: "", phone: "+92 300 9998888" },
  },
  tree: [
    text("wedding-badge", { x: 72, y: 160, w: 1056, h: 40 }, "TOGETHER WITH THEIR FAMILIES", { size: 26, weight: 700, tracking: 0.2, color: "var(--accent)", align: "center" }),
    boundText("wedding-lead", { x: 72, y: 240, w: 1056, h: 140 }, "headline.lead", { size: 110, weight: 800, align: "center" }),
    boundText("wedding-accent", { x: 72, y: 380, w: 1056, h: 110 }, "headline.accent", { size: 84, weight: 400, italic: true, color: "var(--accent)", align: "center" }),
    photo("wedding-photo", { x: 300, y: 540, w: 600, h: 600 }, "arch"),
    boundText("wedding-date", { x: 72, y: 1200, w: 1056, h: 44 }, "event.date", { size: 34, weight: 700, align: "center" }),
    boundText("wedding-time", { x: 72, y: 1250, w: 1056, h: 44 }, "event.time", { size: 30, align: "center" }),
    boundText("wedding-place", { x: 72, y: 1300, w: 1056, h: 44 }, "event.place", { size: 30, align: "center" }),
    pin(shape("wedding-cta-bg", { x: 450, y: 1380, w: 300, h: 72 }, "rect", { fill: "var(--accent)", radius: 36 }), { hCenter: true, bottom: true }),
    pin(boundText("wedding-cta", { x: 450, y: 1396, w: 300, h: 40 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      hCenter: true,
      bottom: true,
    }),
  ],
})
