import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape } from "../../tree"

/** Customer Story: a full width photo up top, a customer quote, then the results in numbers. */
export default defineTemplate({
  id: "customer-story",
  name: "Customer Story",
  kind: "flyer",
  description: "A customer success flyer with a photo, a quote and the results in numbers",
  style: { accent: "#7c3aed", accent2: "#ddd6fe", paper: "#faf5ff", ink: "#1e1b4b", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "statement", "stats", "cta", "contact"],
  category: "saas",
  tags: ["customer story", "testimonial", "case study", "saas", "results"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "letter"],
  sampleContent: {
    brand: { name: "Ledgerly", role: "Invoicing for Pakistani businesses", logo: "" },
    headline: { lead: "We cut invoice chasing", accent: "from days to minutes." },
    lede: "Al-Noor Traders in Lahore moved billing to Ledgerly and never looked back.",
    badge: "Customer story",
    statement: { lead: "We cut invoice chasing", accent: "from days to minutes." },
    stats: [
      { value: "6 hrs", label: "saved every week" },
      { value: "98%", label: "invoices on time" },
      { value: "3x", label: "faster payments" },
    ],
    cta: { title: "Read the full story", body: "See how Al-Noor Traders bills 400 customers a month.", button: "Read the story" },
    contact: { website: "ledgerly.pk", email: "", phone: "+92 300 9988776" },
  },
  tree: [
    photo("customer-story-photo", { x: 0, y: 0, w: 1200, h: 620 }, "square"),
    boundText("customer-story-badge", { x: 72, y: 660, w: 500, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("customer-story-stmt", { x: 72, y: 720, w: 1056, h: 90 }, "statement.lead", { size: 56, weight: 800 }),
    boundText("customer-story-stmt2", { x: 72, y: 810, w: 1056, h: 90 }, "statement.accent", { size: 56, weight: 800, color: "var(--accent)" }),
    boundText("customer-story-lede", { x: 72, y: 920, w: 1000, h: 84 }, "lede", { size: 28 }),
    boundText("customer-story-st0", { x: 72, y: 1040, w: 300, h: 70 }, "stats.0.value", { size: 56, weight: 800, color: "var(--accent)" }),
    boundText("customer-story-st0l", { x: 72, y: 1110, w: 300, h: 40 }, "stats.0.label", { size: 26 }),
    boundText("customer-story-st1", { x: 440, y: 1040, w: 300, h: 70 }, "stats.1.value", { size: 56, weight: 800, color: "var(--accent)" }),
    boundText("customer-story-st1l", { x: 440, y: 1110, w: 300, h: 40 }, "stats.1.label", { size: 26 }),
    boundText("customer-story-st2", { x: 808, y: 1040, w: 300, h: 70 }, "stats.2.value", { size: 56, weight: 800, color: "var(--accent)" }),
    boundText("customer-story-st2l", { x: 808, y: 1110, w: 300, h: 40 }, "stats.2.label", { size: 26 }),
    divider("customer-story-rule", 72, 1180, 1056),
    boundText("customer-story-brand", { x: 72, y: 1220, w: 700, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("customer-story-role", { x: 72, y: 1268, w: 700, h: 36 }, "brand.role", { size: 26 }),
    pin(shape("customer-story-cta-bg", { x: 72, y: 1360, w: 360, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("customer-story-cta", { x: 72, y: 1380, w: 360, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("customer-story-web", { x: 460, y: 1382, w: 500, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
