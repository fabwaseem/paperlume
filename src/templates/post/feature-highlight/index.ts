import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Feature Highlight: a square post with a photo band up top and one feature explained below. */
export default defineTemplate({
  id: "feature-highlight",
  name: "Feature Highlight",
  kind: "post",
  description: "One feature, one photo, one reason to update, sized for the feed",
  style: { accent: "#1d4ed8", accent2: "#bfdbfe", paper: "#eff6ff", ink: "#172554", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "badge", "areas", "cta", "contact"],
  category: "saas",
  tags: ["feature", "product", "update", "saas", "app"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Ledgerly", role: "Invoicing for Pakistani businesses", logo: "" },
    headline: { lead: "Offline mode", accent: "is finally here." },
    lede: "Draft invoices on the road, even with no signal. Everything syncs when you are back online.",
    badge: "New feature",
    areas: [
      {
        title: "What offline mode does",
        icon: "plug",
        items: [{ name: "Drafts save on device", body: "Your drafts save on the device and sync later." }],
      },
    ],
    cta: { title: "Update the app", body: "Offline mode is in version 3.1.", button: "Update the app" },
    contact: { website: "ledgerly.pk", email: "", phone: "+92 300 9988776" },
  },
  tree: [
    photo("feature-highlight-photo", { x: 0, y: 0, w: 1200, h: 520 }, "square"),
    boundText("feature-highlight-badge", { x: 72, y: 560, w: 500, h: 36 }, "badge", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("feature-highlight-lead", { x: 72, y: 610, w: 1056, h: 100 }, "headline.lead", { size: 80, weight: 800 }),
    boundText("feature-highlight-accent", { x: 72, y: 710, w: 1056, h: 100 }, "headline.accent", { size: 80, weight: 800, color: "var(--accent)" }),
    boundText("feature-highlight-lede", { x: 72, y: 830, w: 1000, h: 84 }, "lede", { size: 28 }),
    boundText("feature-highlight-areas-title", { x: 72, y: 940, w: 1056, h: 40 }, "areasTitle", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("feature-highlight-a0-i0", { x: 72, y: 990, w: 1056, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("feature-highlight-a0-i0b", { x: 72, y: 1026, w: 1056, h: 40 }, "areas.0.items.0.body", { size: 26 }),
    pin(shape("feature-highlight-cta-bg", { x: 72, y: 1090, w: 320, h: 72 }, "rect", { fill: "var(--accent)", radius: 36 }), { left: true, bottom: true }),
    pin(boundText("feature-highlight-cta", { x: 72, y: 1108, w: 320, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("feature-highlight-web", { x: 420, y: 1108, w: 500, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
