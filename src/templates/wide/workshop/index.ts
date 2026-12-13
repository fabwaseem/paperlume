import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Workshop Banner: a wide banner for a one-day workshop. */
export default defineTemplate({
  id: "workshop",
  name: "Workshop Banner",
  kind: "wide",
  description: "A warm wide banner for a one-day workshop",
  style: { accent: "#b45309", accent2: "#fde68a", paper: "#fdf8ef", ink: "#24170b", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "event", "cta"],
  category: "education",
  tags: ["education", "workshop", "banner", "class", "learn"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Studio School", role: "Design courses, online", logo: "" },
    headline: { lead: "Watercolour", accent: "in a day." },
    lede: "All materials included. No experience needed.",
    event: { title: "Watercolour workshop", date: "Sunday, 21 Dec", time: "10 am – 4 pm", place: "Studio School, Gulberg" },
    cta: { title: "Save my seat", body: "Twelve seats only.", button: "Save my seat" },
    contact: { website: "studioschool.pk", email: "", phone: "+92 300 4445566" },
  },
  tree: [
    text("workshop-badge", { x: 72, y: 64, w: 400, h: 40 }, "FREE WORKSHOP", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("workshop-lead", { x: 72, y: 120, w: 640, h: 100 }, "headline.lead", { size: 72, weight: 800 }),
    boundText("workshop-accent", { x: 72, y: 220, w: 640, h: 90 }, "headline.accent", { size: 72, weight: 800, color: "var(--accent)" }),
    boundText("workshop-lede", { x: 72, y: 330, w: 600, h: 90 }, "lede", { size: 28, leading: 1.4 }),
    boundText("workshop-date", { x: 72, y: 440, w: 300, h: 40 }, "event.date", { size: 28 }),
    boundText("workshop-time", { x: 390, y: 440, w: 300, h: 40 }, "event.time", { size: 28 }),
    photo("workshop-photo", { x: 760, y: 72, w: 368, h: 531 }, "rounded"),
    pin(shape("workshop-cta-bg", { x: 72, y: 560, w: 300, h: 64 }, "rect", { fill: "var(--accent)", radius: 32 }), { left: true, bottom: true }),
    pin(boundText("workshop-cta", { x: 72, y: 576, w: 300, h: 36 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
  ],
})
