import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Spin Class: full-bleed photo with a dark panel holding the words. */
export default defineTemplate({
  id: "spin-class",
  name: "Spin Class",
  kind: "flyer",
  description: "A full-bleed spin studio flyer with a dark panel over the photo",
  style: { accent: "#f43f5e", accent2: "#fecdd3", paper: "#0f172a", ink: "#ffffff", headingFont: "unbounded", bodyFont: "inter" },
  sections: ["photo", "badge", "cta", "contact"],
  category: "fitness",
  tags: ["fitness", "spin", "cycling", "studio", "cardio"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "pinterest"],
  sampleContent: {
    brand: { name: "Cadence Spin Studio", role: "Indoor cycling, MM Alam Road", logo: "" },
    headline: { lead: "Ride the beat.", accent: "Burn the rest." },
    badge: "New studio · First ride free",
    lede: "45 minutes, lights low, music loud. First ride free.",
    cta: { title: "Book your bike", body: "Bikes fill fast on weekends.", button: "Book a bike" },
    contact: { website: "cadencespin.pk", email: "", phone: "+92 321 7778899" },
  },
  tree: [
    photo("spin-photo", { x: 0, y: 0, w: 1200, h: 1500 }),
    shape("spin-panel", { x: 0, y: 880, w: 1200, h: 620 }, "rect", { fill: "#0f172a" }),
    boundText("spin-brand", { x: 72, y: 920, w: 1056, h: 48 }, "brand.name", { size: 38, weight: 800 }),
    boundText("spin-badge", { x: 72, y: 980, w: 1056, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "var(--accent-2)" }),
    boundText("spin-lead", { x: 72, y: 1030, w: 1056, h: 130 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("spin-accent", { x: 72, y: 1160, w: 1056, h: 130 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("spin-lede", { x: 72, y: 1300, w: 1056, h: 50 }, "lede", { size: 28 }),
    pin(shape("spin-cta-bg", { x: 72, y: 1380, w: 300, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("spin-cta", { x: 72, y: 1400, w: 300, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("spin-phone", { x: 420, y: 1400, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
