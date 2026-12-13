import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Product Launch: photo top right, headline left, price, and three reasons. */
export default defineTemplate({
  id: "product-launch",
  name: "Product Launch",
  kind: "post",
  description: "A product launch post with the price and three reasons to buy",
  style: { accent: "#ca8a04", accent2: "#fde68a", paper: "#fffbeb", ink: "#1c1503", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "photo", "stats", "steps", "cta", "contact"],
  category: "retail",
  tags: ["product launch", "lamp", "new arrival", "lighting", "home"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Lumina Home", role: "Lighting and decor, Lahore", logo: "" },
    headline: { lead: "Meet the", accent: "Aurora lamp." },
    lede: "A rechargeable lamp that dims with a tap and lasts 40 hours.",
    badge: "New in store",
    stats: [
      { value: "PKR 6,500", label: "launch price" },
      { value: "40 hrs", label: "battery life" },
    ],
    stepsTitle: "Why you will love it",
    steps: [
      { title: "Tap to dim", body: "Three warmth settings, no app needed." },
      { title: "Carry it anywhere", body: "Garden, desk or load-shedding nights." },
      { title: "Charges by USB-C", body: "Full in two hours, from any charger." },
    ],
    cta: { title: "Shop the launch", body: "Launch price ends Sunday.", button: "Shop the launch" },
    contact: { website: "luminahome.pk", email: "", phone: "+92 300 6677889" },
  },
  tree: [
    photo("product-launch-photo", { x: 640, y: 0, w: 560, h: 520 }, "rounded"),
    boundText("product-launch-brand", { x: 72, y: 72, w: 500, h: 44 }, "brand.name", { size: 32, weight: 800 }),
    boundText("product-launch-badge", { x: 72, y: 130, w: 540, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("product-launch-lead", { x: 72, y: 200, w: 540, h: 110 }, "headline.lead", { size: 76, weight: 800 }),
    boundText("product-launch-accent", { x: 72, y: 310, w: 540, h: 110 }, "headline.accent", { size: 76, weight: 800, color: "var(--accent)" }),
    boundText("product-launch-lede", { x: 72, y: 450, w: 520, h: 90 }, "lede", { size: 26, leading: 1.45 }),
    boundText("product-launch-s0", { x: 72, y: 570, w: 300, h: 64 }, "stats.0.value", { size: 48, weight: 800, color: "var(--accent)" }),
    boundText("product-launch-s0l", { x: 72, y: 634, w: 300, h: 36 }, "stats.0.label", { size: 24 }),
    boundText("product-launch-s1", { x: 400, y: 570, w: 300, h: 64 }, "stats.1.value", { size: 48, weight: 800, color: "var(--accent)" }),
    boundText("product-launch-s1l", { x: 400, y: 634, w: 300, h: 36 }, "stats.1.label", { size: 24 }),
    boundText("product-launch-title", { x: 72, y: 720, w: 1056, h: 44 }, "stepsTitle", { size: 30, weight: 700 }),
    boundText("product-launch-0", { x: 72, y: 780, w: 1056, h: 40 }, "steps.0.title", { size: 28, weight: 700 }),
    boundText("product-launch-0b", { x: 72, y: 820, w: 1056, h: 36 }, "steps.0.body", { size: 24 }),
    boundText("product-launch-1", { x: 72, y: 870, w: 1056, h: 40 }, "steps.1.title", { size: 28, weight: 700 }),
    boundText("product-launch-1b", { x: 72, y: 910, w: 1056, h: 36 }, "steps.1.body", { size: 24 }),
    boundText("product-launch-2", { x: 72, y: 960, w: 1056, h: 40 }, "steps.2.title", { size: 28, weight: 700 }),
    boundText("product-launch-2b", { x: 72, y: 1000, w: 1056, h: 36 }, "steps.2.body", { size: 24 }),
    pin(shape("product-launch-cta-bg", { x: 72, y: 1080, w: 360, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("product-launch-cta", { x: 72, y: 1100, w: 360, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("product-launch-web", { x: 460, y: 1100, w: 500, h: 44 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
