import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Wedding Countdown: one huge number, a side photo, the date below. */
export default defineTemplate({
  id: "wedding-countdown",
  name: "Wedding Countdown",
  kind: "post",
  description: "A countdown post with one huge number and the wedding date",
  style: { accent: "#be185d", accent2: "#fbcfe8", paper: "#fdf2f8", ink: "#3f1d2c", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "stats", "event", "cta", "contact"],
  category: "wedding",
  tags: ["wedding", "countdown", "save the date", "marriage", "celebration"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Ayesha & Omar", role: "Wedding", logo: "" },
    headline: { lead: "Ayesha & Omar", accent: "say I do" },
    stats: [{ value: "42", label: "days to go" }],
    lede: "Two families, one celebration in Lahore.",
    event: { title: "Wedding", date: "Saturday, 20 December 2026", time: "Nikkah at 5 pm", place: "The Garden House, Lahore" },
    cta: { title: "Save the date", body: "Two families, one celebration in Lahore.", button: "Save the date" },
    contact: { website: "ayeshaomar.pk", email: "", phone: "+92 300 5551234" },
  },
  tree: [
    photo("wedding-countdown-photo", { x: 720, y: 80, w: 408, h: 500 }, "rounded"),
    boundText("wedding-countdown-stat", { x: 72, y: 80, w: 600, h: 336 }, "stats.0.value", { size: 240, weight: 800, color: "var(--accent)" }),
    boundText("wedding-countdown-stat-l", { x: 72, y: 424, w: 600, h: 51 }, "stats.0.label", { size: 36 }),
    boundText("wedding-countdown-lead", { x: 72, y: 500, w: 600, h: 101 }, "headline.lead", { size: 72, weight: 800 }),
    boundText("wedding-countdown-accent", { x: 72, y: 606, w: 600, h: 101 }, "headline.accent", { size: 72, weight: 400, italic: true, color: "var(--accent)" }),
    boundText("wedding-countdown-date", { x: 72, y: 740, w: 600, h: 42 }, "event.date", { size: 30, weight: 700 }),
    boundText("wedding-countdown-time", { x: 72, y: 784, w: 600, h: 40 }, "event.time", { size: 28 }),
    boundText("wedding-countdown-place", { x: 72, y: 828, w: 600, h: 40 }, "event.place", { size: 28 }),
    boundText("wedding-countdown-lede", { x: 72, y: 900, w: 1056, h: 44 }, "lede", { size: 28 }),
    pin(shape("wedding-countdown-cta-bg", { x: 72, y: 1000, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("wedding-countdown-cta", { x: 72, y: 1020, w: 320, h: 42 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("wedding-countdown-web", { x: 420, y: 1020, w: 500, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
