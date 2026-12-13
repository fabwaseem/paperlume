import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Volunteer Call: a nonprofit story, photo up top, ways to help below. */
export default defineTemplate({
  id: "volunteer",
  name: "Volunteer Call",
  kind: "story",
  description: "A volunteer call story, photo first, roles listed",
  style: { accent: "#059669", accent2: "#a7f3d0", paper: "#f4fbf7", ink: "#0b2418", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "steps", "cta", "contact"],
  category: "nonprofit",
  tags: ["nonprofit", "volunteer", "help", "community", "charity"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Bright Futures", role: "Education nonprofit", logo: "" },
    headline: { lead: "Give a Saturday.", accent: "Change a year." },
    lede: "Teach reading to children in your own neighbourhood.",
    stepsTitle: "Ways to help",
    steps: [
      { title: "Tutor · Saturdays 10 am", body: "" },
      { title: "Donate books · any day", body: "" },
    ],
    cta: { title: "Sign up", body: "One Saturday a month is enough.", button: "Sign up" },
    contact: { website: "brightfutures.org.pk", email: "", phone: "+92 300 7778899" },
  },
  tree: [
    photo("vol-photo", { x: 0, y: 0, w: 1200, h: 1200 }),
    text("vol-badge", { x: 72, y: 1250, w: 600, h: 44 }, "VOLUNTEERS NEEDED", { size: 28, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("vol-lead", { x: 72, y: 1310, w: 1056, h: 130 }, "headline.lead", { size: 100, weight: 800 }),
    boundText("vol-accent", { x: 72, y: 1440, w: 1056, h: 130 }, "headline.accent", { size: 100, weight: 800, color: "var(--accent)" }),
    boundText("vol-lede", { x: 72, y: 1600, w: 1056, h: 90 }, "lede", { size: 30 }),
    boundText("vol-title", { x: 72, y: 1720, w: 1056, h: 44 }, "stepsTitle", { size: 32, weight: 700 }),
    boundText("vol-0", { x: 72, y: 1772, w: 1056, h: 40 }, "steps.0.title", { size: 28, weight: 700 }),
    boundText("vol-1", { x: 72, y: 1812, w: 1056, h: 40 }, "steps.1.title", { size: 28, weight: 700 }),
    pin(shape("vol-cta-bg", { x: 72, y: 1960, w: 360, h: 90 }, "rect", { fill: "var(--accent)", radius: 45 }), { left: true, bottom: true }),
    pin(boundText("vol-cta", { x: 72, y: 1982, w: 360, h: 48 }, "cta.button", { size: 34, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("vol-web", { x: 470, y: 1982, w: 500, h: 48 }, "contact.website", { size: 30 }), { left: true, bottom: true }),
  ],
})
