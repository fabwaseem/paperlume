import { defineTemplate } from "../../types"
import { boundText, divider, pin, shape } from "../../tree"

/** Free Trial: one giant number of free days, a three step trial plan and a bold call to action. */
export default defineTemplate({
  id: "free-trial",
  name: "Free Trial",
  kind: "flyer",
  description: "A bold trial flyer led by the number of free days and how the trial works",
  style: { accent: "#db2777", accent2: "#fbcfe8", paper: "#fff1f2", ink: "#4c0519", headingFont: "unbounded", bodyFont: "dm-sans" },
  sections: ["badge", "stats", "steps", "cta", "contact"],
  category: "saas",
  tags: ["free trial", "trial", "signup", "saas", "offer"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "pinterest"],
  sampleContent: {
    brand: { name: "Shipwise", role: "Shipping labels for online sellers", logo: "" },
    headline: { lead: "Try everything.", accent: "Pay nothing yet." },
    lede: "Fourteen days of every Shipwise feature, on your real orders, with your real courier accounts.",
    badge: "Free trial",
    stats: [{ value: "14", label: "days free, no card needed" }],
    steps: [
      { title: "Connect a courier", body: "TCS, Leopards and M&P in under five minutes." },
      { title: "Print your first label", body: "Bulk labels from your Daraz or Shopify orders." },
      { title: "Decide on day 14", body: "Keep the plan or walk away. No card on file." },
    ],
    cta: { title: "Start your free trial", body: "Full access for 14 days. Cancel in one click.", button: "Start free trial" },
    contact: { website: "shipwise.pk", email: "", phone: "+92 321 4455667" },
  },
  tree: [
    shape("free-trial-disc", { x: 800, y: 60, w: 320, h: 320 }, "ellipse", { fill: "var(--accent-2)" }),
    boundText("free-trial-badge", { x: 72, y: 64, w: 500, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("free-trial-stat", { x: 72, y: 120, w: 500, h: 180 }, "stats.0.value", { size: 170, weight: 800, color: "var(--accent)" }),
    boundText("free-trial-statl", { x: 72, y: 300, w: 500, h: 44 }, "stats.0.label", { size: 32 }),
    boundText("free-trial-lead", { x: 72, y: 380, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("free-trial-accent", { x: 72, y: 490, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("free-trial-lede", { x: 72, y: 620, w: 1000, h: 84 }, "lede", { size: 28 }),
    boundText("free-trial-s0", { x: 72, y: 740, w: 1056, h: 44 }, "steps.0.title", { size: 30, weight: 700 }),
    boundText("free-trial-s0b", { x: 72, y: 784, w: 1056, h: 40 }, "steps.0.body", { size: 26 }),
    boundText("free-trial-s1", { x: 72, y: 860, w: 1056, h: 44 }, "steps.1.title", { size: 30, weight: 700 }),
    boundText("free-trial-s1b", { x: 72, y: 904, w: 1056, h: 40 }, "steps.1.body", { size: 26 }),
    boundText("free-trial-s2", { x: 72, y: 980, w: 1056, h: 44 }, "steps.2.title", { size: 30, weight: 700 }),
    boundText("free-trial-s2b", { x: 72, y: 1024, w: 1056, h: 40 }, "steps.2.body", { size: 26 }),
    divider("free-trial-rule", 72, 1110, 1056),
    pin(shape("free-trial-cta-bg", { x: 72, y: 1160, w: 380, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("free-trial-cta", { x: 72, y: 1180, w: 380, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("free-trial-ctab", { x: 500, y: 1172, w: 600, h: 72 }, "cta.body", { size: 26 }), { left: true, bottom: true }),
    pin(boundText("free-trial-web", { x: 72, y: 1300, w: 600, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
    pin(boundText("free-trial-phone", { x: 700, y: 1300, w: 400, h: 40 }, "contact.phone", { size: 28, align: "right" }), { right: true, bottom: true }),
  ],
})
