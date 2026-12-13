import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Blood Drive: bold red, one big fact, photo and the drive details. */
export default defineTemplate({
  id: "blood-drive",
  name: "Blood Drive",
  kind: "flyer",
  description: "A bold blood drive flyer led by one life-saving fact",
  style: { accent: "#b91c1c", accent2: "#fecaca", paper: "#ffffff", ink: "#1f2937", headingFont: "archivo", bodyFont: "inter" },
  sections: ["stats", "photo", "event", "cta", "contact"],
  category: "nonprofit",
  tags: ["nonprofit", "blood drive", "donate", "health", "save lives"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a4"],
  sampleContent: {
    brand: { name: "Lahore Blood Bank", role: "Blood drive", logo: "" },
    headline: { lead: "Give blood.", accent: "Save lives." },
    stats: [{ value: "1 pint", label: "saves up to 3 lives" }],
    event: { title: "Blood drive", date: "Saturday, 20 December 2026", time: "9 am to 4 pm", place: "Alhamra Hall, Lahore" },
    cta: { title: "Book a slot", body: "Walk-ins welcome, appointments preferred.", button: "Book a slot" },
    contact: { website: "lahorebloodbank.pk", email: "", phone: "+92 300 5556789" },
  },
  tree: [
    boundText("blood-drive-stat", { x: 72, y: 80, w: 1056, h: 210 }, "stats.0.value", { size: 150, weight: 800, color: "var(--accent)" }),
    boundText("blood-drive-stat-l", { x: 72, y: 300, w: 1056, h: 45 }, "stats.0.label", { size: 32 }),
    boundText("blood-drive-lead", { x: 72, y: 380, w: 1056, h: 135 }, "headline.lead", { size: 96, weight: 800 }),
    boundText("blood-drive-accent", { x: 72, y: 520, w: 1056, h: 135 }, "headline.accent", { size: 96, weight: 800, color: "var(--accent)" }),
    photo("blood-drive-photo", { x: 72, y: 690, w: 1056, h: 380 }, "rounded"),
    boundText("blood-drive-date", { x: 72, y: 1110, w: 1056, h: 42 }, "event.date", { size: 30, weight: 700 }),
    boundText("blood-drive-time", { x: 72, y: 1154, w: 1056, h: 40 }, "event.time", { size: 28 }),
    boundText("blood-drive-place", { x: 72, y: 1198, w: 1056, h: 40 }, "event.place", { size: 28 }),
    pin(shape("blood-drive-cta-bg", { x: 72, y: 1290, w: 340, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("blood-drive-cta", { x: 72, y: 1310, w: 340, h: 42 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("blood-drive-phone", { x: 440, y: 1310, w: 500, h: 40 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
