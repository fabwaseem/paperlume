import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Launch: a dark wide banner for a product launch. */
export default defineTemplate({
  id: "launch",
  name: "Launch",
  kind: "wide",
  description: "A dark launch banner, numbers up front, photo right",
  style: { accent: "#a78bfa", accent2: "#22d3ee", paper: "#0b0b14", ink: "#ffffff", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "stats", "cta"],
  category: "saas",
  tags: ["saas", "launch", "product", "announcement", "banner"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "FireVoice", role: "Local voice studio", logo: "" },
    headline: { lead: "Ship it.", accent: "We did." },
    lede: "FireVoice 2.0 is here — 15 engines, local first.",
    stats: [
      { value: "15", label: "engines" },
      { value: "100", label: "voices" },
      { value: "0", label: "cloud" },
    ],
    cta: { title: "Try it free", body: "Free and open source.", button: "Try it free" },
    contact: { website: "firevoice.fabwaseem.com", email: "", phone: "" },
  },
  tree: [
    text("launch-badge", { x: 72, y: 64, w: 300, h: 40 }, "NOW LIVE", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent-2)" }),
    boundText("launch-lead", { x: 72, y: 120, w: 640, h: 100 }, "headline.lead", { size: 72, weight: 800 }),
    boundText("launch-accent", { x: 72, y: 220, w: 640, h: 90 }, "headline.accent", { size: 72, weight: 800, color: "var(--accent)" }),
    boundText("launch-lede", { x: 72, y: 330, w: 600, h: 100 }, "lede", { size: 28, leading: 1.4 }),
    boundText("launch-s0", { x: 72, y: 450, w: 180, h: 56 }, "stats.0.value", { size: 40, weight: 800 }),
    boundText("launch-s0l", { x: 72, y: 506, w: 180, h: 32 }, "stats.0.label", { size: 22 }),
    boundText("launch-s1", { x: 280, y: 450, w: 180, h: 56 }, "stats.1.value", { size: 40, weight: 800 }),
    boundText("launch-s1l", { x: 280, y: 506, w: 180, h: 32 }, "stats.1.label", { size: 22 }),
    boundText("launch-s2", { x: 488, y: 450, w: 180, h: 56 }, "stats.2.value", { size: 40, weight: 800 }),
    boundText("launch-s2l", { x: 488, y: 506, w: 180, h: 32 }, "stats.2.label", { size: 22 }),
    photo("launch-photo", { x: 760, y: 72, w: 368, h: 531 }, "rounded"),
    pin(shape("launch-cta-bg", { x: 72, y: 570, w: 300, h: 64 }, "rect", { fill: "var(--accent)", radius: 32 }), { left: true, bottom: true }),
    pin(boundText("launch-cta", { x: 72, y: 586, w: 300, h: 36 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
  ],
})
