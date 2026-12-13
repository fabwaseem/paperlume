import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Gala Dinner: dark gold, centred, wide photo and the evening's details. */
export default defineTemplate({
  id: "gala-dinner",
  name: "Gala Dinner",
  kind: "flyer",
  description: "An elegant gala dinner flyer in dark gold, centred throughout",
  style: { accent: "#c9a227", accent2: "#fde68a", paper: "#111827", ink: "#f5f0e6", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "event", "statement", "cta", "contact"],
  category: "nonprofit",
  tags: ["nonprofit", "gala", "dinner", "fundraiser", "auction"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "pinterest"],
  sampleContent: {
    brand: { name: "Hope Foundation", role: "Annual gala", logo: "" },
    headline: { lead: "An evening", accent: "of hope." },
    statement: { lead: "Black tie. Live auction. One cause.", accent: "" },
    event: { title: "Gala dinner", date: "Saturday, 19 December 2026", time: "Doors open 7 pm", place: "The Pearl Continental, Lahore" },
    cta: { title: "Reserve a table", body: "Tables of ten, Rs 25,000 per seat.", button: "Reserve a table" },
    contact: { website: "hopefoundation.pk", email: "", phone: "+92 300 5559876" },
  },
  tree: [
    boundText("gala-dinner-brand", { x: 72, y: 90, w: 1056, h: 42 }, "brand.name", { size: 30, weight: 800, align: "center" }),
    text("gala-dinner-badge", { x: 72, y: 150, w: 1056, h: 36 }, "ANNUAL GALA DINNER", { size: 24, weight: 700, tracking: 0.2, color: "var(--accent-2)", align: "center" }),
    boundText("gala-dinner-lead", { x: 72, y: 210, w: 1056, h: 140 }, "headline.lead", { size: 100, weight: 800, align: "center" }),
    boundText("gala-dinner-accent", { x: 72, y: 350, w: 1056, h: 140 }, "headline.accent", { size: 100, weight: 400, italic: true, color: "var(--accent)", align: "center" }),
    photo("gala-dinner-photo", { x: 240, y: 510, w: 720, h: 460 }, "rounded"),
    boundText("gala-dinner-date", { x: 72, y: 1010, w: 1056, h: 45 }, "event.date", { size: 32, weight: 700, align: "center" }),
    boundText("gala-dinner-time", { x: 72, y: 1058, w: 1056, h: 40 }, "event.time", { size: 28, align: "center" }),
    boundText("gala-dinner-place", { x: 72, y: 1102, w: 1056, h: 40 }, "event.place", { size: 28, align: "center" }),
    boundText("gala-dinner-statement", { x: 72, y: 1170, w: 1056, h: 44 }, "statement.lead", { size: 30, align: "center" }),
    pin(shape("gala-dinner-cta-bg", { x: 420, y: 1260, w: 360, h: 76 }, "rect", { fill: "var(--accent)", radius: 38 }), { hCenter: true, bottom: true }),
    pin(boundText("gala-dinner-cta", { x: 420, y: 1278, w: 360, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      hCenter: true,
      bottom: true,
    }),
    pin(boundText("gala-dinner-web", { x: 72, y: 1370, w: 1056, h: 40 }, "contact.website", { size: 26, align: "center" }), { hCenter: true, bottom: true }),
  ],
})
