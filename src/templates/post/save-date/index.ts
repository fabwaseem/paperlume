import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Save the Date: a simple centred post, names and one date. */
export default defineTemplate({
  id: "save-date",
  name: "Save the Date",
  kind: "post",
  description: "A simple save-the-date post, names and one date",
  style: { accent: "#be185d", accent2: "#fbcfe8", paper: "#fffaf5", ink: "#3f1d2c", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "event", "cta"],
  category: "wedding",
  tags: ["wedding", "save the date", "invite", "date", "marriage"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Ayesha & Bilal", role: "Wedding", logo: "" },
    headline: { lead: "Ayesha & Bilal", accent: "20 · 12 · 2026" },
    lede: "Formal invitation to follow.",
    event: { title: "The wedding", date: "20 December 2026", time: "Reception at 7 pm", place: "The Garden House, Lahore" },
    cta: { title: "RSVP", body: "Kindly respond by 1 December.", button: "RSVP" },
    contact: { website: "", email: "", phone: "+92 300 9998888" },
  },
  tree: [
    text("date-badge", { x: 72, y: 180, w: 1056, h: 44 }, "SAVE THE DATE", { size: 28, weight: 800, tracking: 0.2, color: "var(--accent)", align: "center" }),
    boundText("date-lead", { x: 72, y: 260, w: 1056, h: 140 }, "headline.lead", { size: 110, weight: 800, align: "center" }),
    boundText("date-accent", { x: 72, y: 400, w: 1056, h: 110 }, "headline.accent", { size: 96, weight: 800, color: "var(--accent)", align: "center" }),
    photo("date-photo", { x: 300, y: 560, w: 600, h: 420 }, "rounded"),
    boundText("date-lede", { x: 72, y: 1010, w: 1056, h: 50 }, "lede", { size: 30, align: "center" }),
    pin(shape("date-cta-bg", { x: 450, y: 1090, w: 300, h: 72 }, "rect", { fill: "var(--accent)", radius: 36 }), { hCenter: true, bottom: true }),
    pin(boundText("date-cta", { x: 450, y: 1106, w: 300, h: 40 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      hCenter: true,
      bottom: true,
    }),
  ],
})
