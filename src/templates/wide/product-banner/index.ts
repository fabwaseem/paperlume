import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Product Banner: a wide banner, headline and proof numbers on the left, photo on the right. */
export default defineTemplate({
  id: "product-banner",
  name: "Product Banner",
  kind: "wide",
  description: "A wide product banner with a bold promise, three numbers and a photo",
  style: { accent: "#b45309", accent2: "#fde68a", paper: "#fffbeb", ink: "#451a03", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "stats", "cta", "contact"],
  category: "saas",
  tags: ["banner", "product", "saas", "header", "promo"],
  addedAt: "2026-12-13",
  formats: ["youtube", "og"],
  sampleContent: {
    brand: { name: "Ledgerly", role: "Invoicing for Pakistani businesses", logo: "" },
    headline: { lead: "Invoices in", accent: "under a minute." },
    lede: "Ledgerly turns a quote into a paid invoice before your chai gets cold.",
    badge: "Try it free",
    stats: [
      { value: "60 sec", label: "average invoice" },
      { value: "98%", label: "paid on time" },
      { value: "PKR 0", label: "to start" },
    ],
    cta: { title: "Try Ledgerly free", body: "Free for your first 50 invoices.", button: "Try it free" },
    contact: { website: "ledgerly.pk", email: "", phone: "+92 300 9988776" },
  },
  tree: [
    boundText("product-banner-brand", { x: 64, y: 56, w: 500, h: 36 }, "brand.name", { size: 28, weight: 800 }),
    boundText("product-banner-lead", { x: 64, y: 104, w: 640, h: 96 }, "headline.lead", { size: 64, weight: 800 }),
    boundText("product-banner-accent", { x: 64, y: 200, w: 640, h: 96 }, "headline.accent", { size: 64, weight: 800, color: "var(--accent)" }),
    boundText("product-banner-lede", { x: 64, y: 312, w: 600, h: 72 }, "lede", { size: 24 }),
    boundText("product-banner-st0", { x: 64, y: 400, w: 160, h: 56 }, "stats.0.value", { size: 40, weight: 800, color: "var(--accent)" }),
    boundText("product-banner-st0l", { x: 64, y: 456, w: 160, h: 32 }, "stats.0.label", { size: 22 }),
    boundText("product-banner-st1", { x: 240, y: 400, w: 160, h: 56 }, "stats.1.value", { size: 40, weight: 800, color: "var(--accent)" }),
    boundText("product-banner-st1l", { x: 240, y: 456, w: 160, h: 32 }, "stats.1.label", { size: 22 }),
    boundText("product-banner-st2", { x: 416, y: 400, w: 160, h: 56 }, "stats.2.value", { size: 40, weight: 800, color: "var(--accent)" }),
    boundText("product-banner-st2l", { x: 416, y: 456, w: 160, h: 32 }, "stats.2.label", { size: 22 }),
    photo("product-banner-photo", { x: 760, y: 56, w: 376, h: 563 }, "rounded"),
    pin(shape("product-banner-cta-bg", { x: 64, y: 540, w: 260, h: 64 }, "rect", { fill: "var(--accent)", radius: 32 }), { left: true, bottom: true }),
    pin(boundText("product-banner-cta", { x: 64, y: 556, w: 260, h: 36 }, "cta.button", { size: 26, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("product-banner-web", { x: 360, y: 556, w: 360, h: 36 }, "contact.website", { size: 24 }), { left: true, bottom: true }),
  ],
})
