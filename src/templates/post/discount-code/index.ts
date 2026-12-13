import { defineTemplate } from "../../types"
import { boundText, divider, pin, shape, text } from "../../tree"

/** Discount Code: a centred post with the code in a big pill. */
export default defineTemplate({
  id: "discount-code",
  name: "Discount Code",
  kind: "post",
  description: "A centred discount code post with the code, the terms and the offer",
  style: { accent: "#7c3aed", accent2: "#ede9fe", paper: "#faf5ff", ink: "#1e1033", headingFont: "montserrat", bodyFont: "manrope" },
  sections: ["badge", "stats", "statement", "cta"],
  category: "retail",
  tags: ["discount code", "voucher", "promo", "online", "first order"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-34"],
  sampleContent: {
    brand: { name: "ThreadWorks", role: "Online fashion store", logo: "" },
    headline: { lead: "Take 20% off", accent: "your first order." },
    lede: "Use the code at checkout on our website. No minimum spend.",
    badge: "Online only · This week",
    stats: [
      { value: "20%", label: "off your first order" },
      { value: "PKR 0", label: "minimum spend" },
      { value: "7 days", label: "to use the code" },
    ],
    statement: { lead: "New customers only,", accent: "one code per order." },
    cta: { title: "Shop now", body: "Code applies at checkout.", button: "Shop now" },
    contact: { website: "threadworks.pk", email: "", phone: "+92 300 8899001" },
  },
  tree: [
    boundText("discount-code-brand", { x: 72, y: 80, w: 1056, h: 44 }, "brand.name", { size: 32, weight: 800, align: "center" }),
    boundText("discount-code-badge", { x: 72, y: 140, w: 1056, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.16, color: "var(--accent)", align: "center" }),
    boundText("discount-code-lead", { x: 72, y: 220, w: 1056, h: 130 }, "headline.lead", { size: 92, weight: 800, align: "center" }),
    boundText("discount-code-accent", { x: 72, y: 350, w: 1056, h: 130 }, "headline.accent", { size: 92, weight: 800, color: "var(--accent)", align: "center" }),
    shape("discount-code-pill", { x: 250, y: 530, w: 700, h: 140 }, "rect", { fill: "var(--accent-2)", radius: 20 }),
    text("discount-code-code", { x: 250, y: 560, w: 700, h: 90 }, "WELCOME20", { size: 72, weight: 800, tracking: 0.1, align: "center" }),
    boundText("discount-code-lede", { x: 72, y: 710, w: 1056, h: 80 }, "lede", { size: 28, leading: 1.4, align: "center" }),
    boundText("discount-code-s0", { x: 72, y: 830, w: 336, h: 64 }, "stats.0.value", { size: 48, weight: 800, color: "var(--accent)", align: "center" }),
    boundText("discount-code-s0l", { x: 72, y: 894, w: 336, h: 36 }, "stats.0.label", { size: 24, align: "center" }),
    boundText("discount-code-s1", { x: 432, y: 830, w: 336, h: 64 }, "stats.1.value", { size: 48, weight: 800, color: "var(--accent)", align: "center" }),
    boundText("discount-code-s1l", { x: 432, y: 894, w: 336, h: 36 }, "stats.1.label", { size: 24, align: "center" }),
    boundText("discount-code-s2", { x: 792, y: 830, w: 336, h: 64 }, "stats.2.value", { size: 48, weight: 800, color: "var(--accent)", align: "center" }),
    boundText("discount-code-s2l", { x: 792, y: 894, w: 336, h: 36 }, "stats.2.label", { size: 24, align: "center" }),
    divider("discount-code-rule", 72, 970, 1056),
    boundText("discount-code-st-lead", { x: 72, y: 1010, w: 1056, h: 60 }, "statement.lead", { size: 32, align: "center" }),
    boundText("discount-code-st-accent", { x: 72, y: 1070, w: 1056, h: 60 }, "statement.accent", { size: 32, color: "var(--accent)", align: "center" }),
    pin(shape("discount-code-cta-bg", { x: 430, y: 1140, w: 340, h: 56 }, "rect", { fill: "var(--accent)", radius: 28 }), { left: true, bottom: true }),
    pin(boundText("discount-code-cta", { x: 430, y: 1152, w: 340, h: 36 }, "cta.button", { size: 26, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
  ],
})
