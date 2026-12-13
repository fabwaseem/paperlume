import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Fundraiser: a nonprofit post led by the amount raised. */
export default defineTemplate({
  id: "fundraiser",
  name: "Fundraiser",
  kind: "post",
  description: "A fundraiser post, amount raised up front",
  style: { accent: "#059669", accent2: "#a7f3d0", paper: "#f4fbf7", ink: "#0b2418", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "stats", "cta", "contact"],
  category: "nonprofit",
  tags: ["nonprofit", "fundraiser", "donate", "charity", "giving"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Bright Futures", role: "Education nonprofit", logo: "" },
    headline: { lead: "Every rupee", accent: "builds a classroom." },
    stats: [
      { value: "PKR 2.4m", label: "raised so far" },
      { value: "80%", label: "of the goal" },
      { value: "312", label: "donors" },
    ],
    lede: "Your gift puts books in a child's hands.",
    cta: { title: "Donate now", body: "Every rupee builds a classroom.", button: "Donate now" },
    contact: { website: "brightfutures.org.pk", email: "", phone: "+92 300 7778899" },
  },
  tree: [
    text("fund-badge", { x: 72, y: 72, w: 400, h: 44 }, "FUNDRAISER", { size: 28, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("fund-lead", { x: 72, y: 140, w: 1056, h: 120 }, "headline.lead", { size: 100, weight: 800 }),
    boundText("fund-accent", { x: 72, y: 260, w: 1056, h: 120 }, "headline.accent", { size: 100, weight: 800, color: "var(--accent)" }),
    boundText("fund-s0", { x: 72, y: 410, w: 300, h: 70 }, "stats.0.value", { size: 56, weight: 800 }),
    boundText("fund-s0l", { x: 72, y: 480, w: 300, h: 36 }, "stats.0.label", { size: 26 }),
    boundText("fund-s1", { x: 440, y: 410, w: 300, h: 70 }, "stats.1.value", { size: 56, weight: 800 }),
    boundText("fund-s1l", { x: 440, y: 480, w: 300, h: 36 }, "stats.1.label", { size: 26 }),
    boundText("fund-s2", { x: 808, y: 410, w: 300, h: 70 }, "stats.2.value", { size: 56, weight: 800 }),
    boundText("fund-s2l", { x: 808, y: 480, w: 300, h: 36 }, "stats.2.label", { size: 26 }),
    photo("fund-photo", { x: 72, y: 560, w: 1056, h: 400 }, "rounded"),
    boundText("fund-lede", { x: 72, y: 990, w: 1056, h: 50 }, "lede", { size: 30 }),
    pin(shape("fund-cta-bg", { x: 72, y: 1070, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("fund-cta", { x: 72, y: 1090, w: 320, h: 44 }, "cta.button", { size: 32, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("fund-web", { x: 430, y: 1090, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
