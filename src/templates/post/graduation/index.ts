import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape } from "../../tree"

/** Graduation: photo top band, a short statement, and the ceremony details. */
export default defineTemplate({
  id: "graduation",
  name: "Graduation",
  kind: "post",
  description: "A graduation post with the ceremony details and a save-the-date button",
  style: { accent: "#1e3a8a", accent2: "#bfdbfe", paper: "#f8fafc", ink: "#0a1730", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "photo", "statement", "event", "cta"],
  category: "education",
  tags: ["graduation", "convocation", "class of 2026", "college", "ceremony"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-34"],
  sampleContent: {
    brand: { name: "City College Lahore", role: "Intermediate and A Levels", logo: "" },
    headline: { lead: "Caps off.", accent: "Futures on." },
    statement: { lead: "Two years of early mornings,", accent: "one unforgettable evening." },
    badge: "Class of 2026",
    event: { title: "Convocation ceremony", date: "Saturday 20 June", time: "5 pm", place: "Alhamra Hall, Lahore" },
    cta: { title: "Save the date", body: "Families welcome, two guests per graduate.", button: "Save the date" },
    contact: { website: "citycollege.pk", email: "", phone: "+92 300 6677889" },
  },
  tree: [
    photo("graduation-photo", { x: 0, y: 0, w: 1200, h: 520 }),
    boundText("graduation-brand", { x: 72, y: 560, w: 800, h: 44 }, "brand.name", { size: 32, weight: 800 }),
    boundText("graduation-badge", { x: 72, y: 614, w: 900, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("graduation-lead", { x: 72, y: 680, w: 1056, h: 125 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("graduation-accent", { x: 72, y: 805, w: 1056, h: 125 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("graduation-st-lead", { x: 72, y: 950, w: 1056, h: 70 }, "statement.lead", { size: 34 }),
    boundText("graduation-st-accent", { x: 72, y: 1020, w: 1056, h: 70 }, "statement.accent", { size: 34, color: "var(--accent)" }),
    divider("graduation-rule", 72, 1110, 1056),
    boundText("graduation-event", { x: 72, y: 1140, w: 700, h: 40 }, "event.title", { size: 26, weight: 700 }),
    pin(shape("graduation-cta-bg", { x: 820, y: 1128, w: 308, h: 60 }, "rect", { fill: "var(--accent)", radius: 30 }), { left: true, bottom: true }),
    pin(boundText("graduation-cta", { x: 820, y: 1142, w: 308, h: 36 }, "cta.button", { size: 26, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
  ],
})
