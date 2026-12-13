import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Home Tour: headline, photo, the tour in three stops, small CTA. */
export default defineTemplate({
  id: "home-tour",
  name: "Home Tour",
  kind: "post",
  description: "A square home-tour post that walks through three rooms",
  style: { accent: "#065f46", accent2: "#6ee7b7", paper: "#ecfdf5", ink: "#0b1f14", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "photo", "steps", "cta", "contact"],
  category: "real-estate",
  tags: ["real estate", "tour", "house", "video", "walkthrough"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-34"],
  sampleContent: {
    brand: { name: "Haven Realty", role: "Homes in Lahore", logo: "" },
    badge: "Video tour inside",
    headline: { lead: "Walk through", accent: "every room." },
    stepsTitle: "The tour in 3 stops",
    steps: [
      { title: "The courtyard", body: "Double-height lounge, morning light." },
      { title: "The kitchen", body: "Island, pantry, and a view of the lawn." },
      { title: "The rooftop", body: "Terrace, BBQ corner, Margalla views." },
    ],
    cta: { title: "Watch the tour", body: "Full video tour, two minutes long.", button: "Watch the tour" },
    contact: { website: "havenrealty.pk", email: "", phone: "+92 300 7654321" },
  },
  tree: [
    boundText("tour-brand", { x: 72, y: 64, w: 700, h: 48 }, "brand.name", { size: 38, weight: 800 }),
    boundText("tour-badge", { x: 72, y: 122, w: 600, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.1, color: "var(--accent)" }),
    boundText("tour-lead", { x: 72, y: 182, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("tour-accent", { x: 72, y: 292, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    photo("tour-photo", { x: 72, y: 422, w: 1056, h: 330 }, "rounded"),
    boundText("tour-title", { x: 72, y: 782, w: 1056, h: 44 }, "stepsTitle", { size: 34, weight: 700 }),
    boundText("tour-0", { x: 72, y: 842, w: 1056, h: 44 }, "steps.0.title", { size: 32, weight: 700 }),
    boundText("tour-0b", { x: 72, y: 886, w: 1056, h: 40 }, "steps.0.body", { size: 26 }),
    boundText("tour-1", { x: 72, y: 946, w: 1056, h: 44 }, "steps.1.title", { size: 32, weight: 700 }),
    boundText("tour-1b", { x: 72, y: 990, w: 1056, h: 40 }, "steps.1.body", { size: 26 }),
    boundText("tour-2", { x: 72, y: 1050, w: 1056, h: 44 }, "steps.2.title", { size: 32, weight: 700 }),
    boundText("tour-2b", { x: 72, y: 1094, w: 1056, h: 40 }, "steps.2.body", { size: 26 }),
    pin(shape("tour-cta-bg", { x: 72, y: 1150, w: 320, h: 44 }, "rect", { fill: "var(--accent)", radius: 22 }), { left: true, bottom: true }),
    pin(boundText("tour-cta", { x: 72, y: 1158, w: 320, h: 30 }, "cta.button", { size: 24, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("tour-web", { x: 430, y: 1158, w: 500, h: 30 }, "contact.website", { size: 24 }), { left: true, bottom: true }),
  ],
})
