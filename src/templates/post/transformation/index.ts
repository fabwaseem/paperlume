import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Transformation: before and after photos side by side, one story below. */
export default defineTemplate({
  id: "transformation",
  name: "Transformation",
  kind: "post",
  description: "A before and after transformation post with one client story",
  style: { accent: "#7c3aed", accent2: "#ddd6fe", paper: "#faf5ff", ink: "#2e1065", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "statement", "cta", "contact"],
  category: "fitness",
  tags: ["fitness", "transformation", "results", "weight loss", "client"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-34"],
  sampleContent: {
    brand: { name: "Forge Fitness", role: "Strength & conditioning", logo: "" },
    headline: { lead: "Six months.", accent: "A new you." },
    statement: { lead: "Ayesha lost 14 kg with two coached sessions a week and a plan she could keep.", accent: "Your turn starts Monday." },
    cta: { title: "Start your transformation", body: "First consult is free.", button: "Start today" },
    contact: { website: "forgefitness.pk", email: "", phone: "+92 300 1112233" },
  },
  tree: [
    photo("trans-photo-1", { x: 72, y: 72, w: 512, h: 520 }, "rounded"),
    photo("trans-photo-2", { x: 616, y: 72, w: 512, h: 520 }, "rounded"),
    text("trans-before", { x: 72, y: 610, w: 512, h: 36 }, "BEFORE", { size: 24, weight: 800, tracking: 0.15 }),
    text("trans-after", { x: 616, y: 610, w: 512, h: 36 }, "AFTER", { size: 24, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("trans-lead", { x: 72, y: 680, w: 1056, h: 130 }, "headline.lead", { size: 92, weight: 800 }),
    boundText("trans-accent", { x: 72, y: 810, w: 1056, h: 130 }, "headline.accent", { size: 92, weight: 800, color: "var(--accent)" }),
    boundText("trans-statement", { x: 72, y: 960, w: 1056, h: 90 }, "statement.lead", { size: 32, leading: 1.4 }),
    pin(shape("trans-cta-bg", { x: 72, y: 1080, w: 340, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("trans-cta", { x: 72, y: 1100, w: 340, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("trans-web", { x: 450, y: 1100, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
