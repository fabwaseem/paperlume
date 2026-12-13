import { defineTemplate } from "../../types"
import { boundText, photo, pin, qr, shape, text } from "../../tree"

/** Membership Deal: split post, big discount left, photo right, QR to join. */
export default defineTemplate({
  id: "membership-deal",
  name: "Membership Deal",
  kind: "post",
  description: "A split membership offer post with one big discount and a QR code",
  style: { accent: "#059669", accent2: "#a7f3d0", paper: "#ecfdf5", ink: "#022c22", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "stats", "cta", "qr", "contact"],
  category: "fitness",
  tags: ["fitness", "gym", "membership", "offer", "discount"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "IronWorks Gym", role: "Gym and fitness club, DHA", logo: "" },
    headline: { lead: "One year.", accent: "All access." },
    stats: [{ value: "30%", label: "off annual membership" }],
    lede: "Gym floor, classes, pool and sauna, every day of the year.",
    cta: { title: "Join before 28 Feb", body: "Offer ends 28 February.", button: "Join now" },
    contact: { website: "ironworks.pk", email: "", phone: "+92 300 1239876" },
  },
  tree: [
    photo("deal-photo", { x: 680, y: 72, w: 448, h: 700 }, "rounded"),
    boundText("deal-brand", { x: 72, y: 72, w: 560, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("deal-stat", { x: 72, y: 160, w: 560, h: 180 }, "stats.0.value", { size: 140, weight: 800, color: "var(--accent)" }),
    boundText("deal-stat-l", { x: 72, y: 340, w: 560, h: 44 }, "stats.0.label", { size: 30 }),
    boundText("deal-lead", { x: 72, y: 420, w: 560, h: 130 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("deal-accent", { x: 72, y: 550, w: 560, h: 130 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("deal-lede", { x: 72, y: 700, w: 560, h: 100 }, "lede", { size: 28, leading: 1.4 }),
    pin(shape("deal-cta-bg", { x: 72, y: 860, w: 320, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("deal-cta", { x: 72, y: 880, w: 320, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("deal-web", { x: 420, y: 880, w: 240, h: 44 }, "contact.website", { size: 26 }), { left: true, bottom: true }),
    pin(boundText("deal-phone", { x: 72, y: 980, w: 560, h: 40 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
    qr("deal-qr", { x: 72, y: 1040, w: 120, h: 120 }),
    text("deal-qr-label", { x: 210, y: 1080, w: 400, h: 40 }, "Scan to join", { size: 26, weight: 700 }),
  ],
})
