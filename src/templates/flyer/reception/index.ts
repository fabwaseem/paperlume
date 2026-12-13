import { defineTemplate } from "../../types"
import { boundText, divider, pin, shape, text } from "../../tree"

/** Reception: big type only, no photo, three numbers and the details. */
export default defineTemplate({
  id: "reception",
  name: "Reception",
  kind: "flyer",
  description: "A big-type reception flyer, no photo, just the party in words",
  style: { accent: "#9d174d", accent2: "#fbcfe8", paper: "#fff7ed", ink: "#3f1d2c", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "stats", "statement", "event", "cta", "contact"],
  category: "wedding",
  tags: ["wedding", "reception", "party", "dance", "dinner"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "pinterest"],
  sampleContent: {
    brand: { name: "Ayesha & Omar", role: "Wedding reception", logo: "" },
    headline: { lead: "Eat. Dance.", accent: "Celebrate." },
    statement: { lead: "Dinner, dancing and qawwali", accent: "till midnight, under the lights." },
    stats: [
      { value: "250", label: "Guests" },
      { value: "3", label: "Courses" },
      { value: "12", label: "Midnight finish" },
    ],
    event: { title: "Reception", date: "Saturday, 20 December 2026", time: "Dinner at 7 pm", place: "The Garden House, Lahore" },
    cta: { title: "Join the party", body: "Dinner, dancing and qawwali till midnight.", button: "Join the party" },
    contact: { website: "ayeshaomar.pk", email: "", phone: "+92 300 5551234" },
  },
  tree: [
    text("reception-badge", { x: 72, y: 90, w: 1056, h: 36 }, "THE RECEPTION", { size: 24, weight: 700, tracking: 0.2, color: "var(--accent)", align: "center" }),
    boundText("reception-lead", { x: 72, y: 160, w: 1056, h: 210 }, "headline.lead", { size: 150, weight: 800, align: "center" }),
    boundText("reception-accent", { x: 72, y: 380, w: 1056, h: 210 }, "headline.accent", { size: 150, weight: 800, color: "var(--accent)", align: "center" }),
    boundText("reception-statement", { x: 72, y: 640, w: 1056, h: 50 }, "statement.lead", { size: 32, weight: 700, align: "center" }),
    boundText("reception-statement-2", { x: 72, y: 694, w: 1056, h: 50 }, "statement.accent", { size: 32, align: "center" }),
    boundText("reception-s0", { x: 72, y: 800, w: 320, h: 102 }, "stats.0.value", { size: 72, weight: 800, align: "center" }),
    boundText("reception-s0l", { x: 72, y: 906, w: 320, h: 37 }, "stats.0.label", { size: 26, align: "center" }),
    boundText("reception-s1", { x: 452, y: 800, w: 320, h: 102 }, "stats.1.value", { size: 72, weight: 800, align: "center" }),
    boundText("reception-s1l", { x: 452, y: 906, w: 320, h: 37 }, "stats.1.label", { size: 26, align: "center" }),
    boundText("reception-s2", { x: 832, y: 800, w: 320, h: 102 }, "stats.2.value", { size: 72, weight: 800, align: "center" }),
    boundText("reception-s2l", { x: 832, y: 906, w: 320, h: 37 }, "stats.2.label", { size: 26, align: "center" }),
    divider("reception-rule", 72, 980, 1056),
    boundText("reception-date", { x: 72, y: 1016, w: 1056, h: 45 }, "event.date", { size: 32, weight: 700, align: "center" }),
    boundText("reception-time", { x: 72, y: 1064, w: 1056, h: 40 }, "event.time", { size: 28, align: "center" }),
    boundText("reception-place", { x: 72, y: 1108, w: 1056, h: 40 }, "event.place", { size: 28, align: "center" }),
    pin(shape("reception-cta-bg", { x: 420, y: 1210, w: 360, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { hCenter: true, bottom: true }),
    pin(boundText("reception-cta", { x: 420, y: 1230, w: 360, h: 42 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      hCenter: true,
      bottom: true,
    }),
    pin(boundText("reception-web", { x: 72, y: 1330, w: 1056, h: 40 }, "contact.website", { size: 26, align: "center" }), { hCenter: true, bottom: true }),
  ],
})
