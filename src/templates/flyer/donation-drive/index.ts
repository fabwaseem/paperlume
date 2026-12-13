import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Donation Drive: photo top band, then three ways to give. */
export default defineTemplate({
  id: "donation-drive",
  name: "Donation Drive",
  kind: "flyer",
  description: "A donation drive flyer with a photo band and three ways to give",
  style: { accent: "#dc2626", accent2: "#fecaca", paper: "#fef2f2", ink: "#450a0a", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "steps", "cta", "contact"],
  category: "nonprofit",
  tags: ["nonprofit", "donation", "give", "charity", "fundraiser"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a5"],
  sampleContent: {
    brand: { name: "Hope Foundation", role: "Donation drive", logo: "" },
    headline: { lead: "Give what", accent: "you can." },
    lede: "Rs 500 buys school books for a child for a term.",
    stepsTitle: "Three ways to give",
    steps: [
      { title: "Bank transfer", body: "Meezan Bank, Hope Foundation, 0101-0102345678." },
      { title: "JazzCash or Easypaisa", body: "Send to 0300 5559876, mark it 'donation'." },
      { title: "In person", body: "Drop by our Lahore office, weekdays 9 to 5." },
    ],
    cta: { title: "Donate now", body: "Every rupee reaches the field.", button: "Donate now" },
    contact: { website: "hopefoundation.pk", email: "", phone: "+92 300 5559876" },
  },
  tree: [
    photo("donation-drive-photo", { x: 0, y: 0, w: 1200, h: 560 }),
    boundText("donation-drive-lead", { x: 72, y: 600, w: 1056, h: 124 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("donation-drive-accent", { x: 72, y: 724, w: 1056, h: 124 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("donation-drive-lede", { x: 72, y: 860, w: 1056, h: 44 }, "lede", { size: 28 }),
    boundText("donation-drive-steps-title", { x: 72, y: 940, w: 1056, h: 48 }, "stepsTitle", { size: 34, weight: 700 }),
    boundText("donation-drive-step-0", { x: 72, y: 1000, w: 1056, h: 42 }, "steps.0.title", { size: 30, weight: 700 }),
    boundText("donation-drive-step-0b", { x: 72, y: 1042, w: 1056, h: 40 }, "steps.0.body", { size: 26 }),
    boundText("donation-drive-step-1", { x: 72, y: 1096, w: 1056, h: 42 }, "steps.1.title", { size: 30, weight: 700 }),
    boundText("donation-drive-step-1b", { x: 72, y: 1138, w: 1056, h: 40 }, "steps.1.body", { size: 26 }),
    boundText("donation-drive-step-2", { x: 72, y: 1192, w: 1056, h: 42 }, "steps.2.title", { size: 30, weight: 700 }),
    boundText("donation-drive-step-2b", { x: 72, y: 1234, w: 1056, h: 40 }, "steps.2.body", { size: 26 }),
    pin(shape("donation-drive-cta-bg", { x: 72, y: 1320, w: 340, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("donation-drive-cta", { x: 72, y: 1340, w: 340, h: 42 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("donation-drive-web", { x: 440, y: 1340, w: 500, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
