import { defineTemplate } from "../../types"
import { boundText, icon, photo, pin, shape, text } from "../../tree"

/** St Patrick's Day: a green square post led by two numbers and a short photo. */
export default defineTemplate({
  id: "st-patricks",
  name: "St Patrick's Day",
  kind: "post",
  description: "A green square post for a St Patrick's Day party at the pub",
  style: { accent: "#15803d", accent2: "#f59e0b", paper: "#f0fdf4", ink: "#052e16", headingFont: "bricolage", bodyFont: "inter" },
  sections: ["photo", "stats", "cta", "contact"],
  category: "seasonal",
  months: [3],
  tags: ["st patricks day", "march", "irish", "pub", "party", "seasonal"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-34"],
  sampleContent: {
    brand: { name: "The Shamrock Pub", role: "Irish pub, Lahore", logo: "" },
    headline: { lead: "Luck of", accent: "the Irish." },
    lede: "Live fiddles, Irish stew and green beer at the pub all day long.",
    badge: "17 March",
    stats: [
      { value: "2 for 1", label: "on Irish stout" },
      { value: "17%", label: "off everything green" },
    ],
    cta: { title: "Join the party", body: "Doors open at noon on 17 March.", button: "Join the party" },
    contact: { website: "shamrock.pk", email: "", phone: "+92 321 1717171" },
  },
  tree: [
    icon("st-patricks-icon", { x: 72, y: 72, w: 64, h: 64 }, "sparkles", "var(--accent)"),
    boundText("st-patricks-brand", { x: 152, y: 80, w: 600, h: 44 }, "brand.name", { size: 28, weight: 700 }),
    text("st-patricks-date", { x: 800, y: 80, w: 328, h: 40 }, "17 MARCH", { size: 26, weight: 800, tracking: 0.12, align: "right", color: "var(--accent)" }),
    boundText("st-patricks-lead", { x: 72, y: 170, w: 1056, h: 130 }, "headline.lead", { size: 100, weight: 800 }),
    boundText("st-patricks-accent", { x: 72, y: 300, w: 1056, h: 130 }, "headline.accent", { size: 100, weight: 800, color: "var(--accent)" }),
    boundText("st-patricks-stat-0", { x: 72, y: 470, w: 500, h: 110 }, "stats.0.value", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("st-patricks-stat-0l", { x: 72, y: 580, w: 500, h: 40 }, "stats.0.label", { size: 28 }),
    boundText("st-patricks-stat-1", { x: 600, y: 470, w: 528, h: 110 }, "stats.1.value", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("st-patricks-stat-1l", { x: 600, y: 580, w: 528, h: 40 }, "stats.1.label", { size: 28 }),
    boundText("st-patricks-lede", { x: 72, y: 660, w: 1056, h: 74 }, "lede", { size: 28, leading: 1.45 }),
    photo("st-patricks-photo", { x: 72, y: 770, w: 1056, h: 240 }, "rounded"),
    pin(shape("st-patricks-cta-bg", { x: 72, y: 1050, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("st-patricks-cta", { x: 72, y: 1068, w: 320, h: 44 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("st-patricks-web", { x: 420, y: 1068, w: 500, h: 44 }, "contact.website", { size: 26 }), { left: true, bottom: true }),
  ],
})
