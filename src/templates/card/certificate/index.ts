import { defineTemplate } from "../../types"
import { boundText, icon, pin, shape, text } from "../../tree"

/**
 * Certificate: A4 landscape. A double rule, a seal, the name in the
 * centre and two signature lines. Laid out at 1200 × 848.
 */
export default defineTemplate({
  id: "certificate",
  name: "Certificate",
  kind: "card",
  format: "certificate",
  formats: ["certificate"],
  description: "A formal certificate of completion with a seal and signatures",
  style: { accent: "#b45309", accent2: "#fde68a", paper: "#fffdf7", ink: "#24170b", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "statement", "greeting"],
  category: "bulk",
  tags: ["certificate", "award", "course", "completion", "print", "bulk"],
  addedAt: "2026-12-13",
  bulk: {
    fields: [
      { path: "greeting.title", label: "Name", sample: "Ayesha Khan" },
      { path: "badge", label: "Course", sample: "Design Foundations · 2026" },
      { path: "statement.lead", label: "Achievement", sample: "For completing the twelve-week programme" },
      { path: "statement.accent", label: "Distinction", sample: "with distinction" },
      { path: "__name", label: "File name", sample: "ayesha-khan" },
    ],
  },
  sampleContent: {
    brand: { name: "Northline Academy", role: "School of design", logo: "" },
    headline: { lead: "Certificate", accent: "of completion" },
    lede: "This certificate is presented to",
    badge: "Design Foundations · 2026",
    greeting: { title: "Ayesha Khan", subtitle: "Recipient" },
    statement: { lead: "For completing the twelve-week programme", accent: "with distinction" },
    contact: { website: "northline.academy", email: "hello@northline.academy", phone: "" },
    cta: { title: "Signed", body: "Course director and programme lead.", button: "View the programme" },
  },
  tree: [
    pin(shape("cert-frame", { x: 48, y: 48, w: 1104, h: 752 }, "rect", { stroke: "var(--accent)", strokeWidth: 2, fill: "transparent" }), { left: true, right: true, top: true, bottom: true }),
    pin(shape("cert-frame-2", { x: 64, y: 64, w: 1072, h: 720 }, "rect", { stroke: "var(--accent)", strokeWidth: 1, fill: "transparent" }), { left: true, right: true, top: true, bottom: true }),
    icon("cert-icon", { x: 564, y: 116, w: 72, h: 72 }, "star", "var(--accent)"),
    boundText("cert-brand", { x: 160, y: 216, w: 880, h: 36 }, "brand.name", { size: 24, weight: 700, tracking: 0.18, align: "center", color: "var(--accent)" }),
    boundText("cert-title", { x: 160, y: 270, w: 880, h: 110 }, "headline.lead", { size: 82, weight: 400, align: "center" }),
    boundText("cert-sub", { x: 160, y: 380, w: 880, h: 46 }, "headline.accent", { size: 30, weight: 400, italic: true, align: "center", color: "var(--accent)" }),
    boundText("cert-presented", { x: 160, y: 468, w: 880, h: 34 }, "lede", { size: 24, align: "center" }),
    boundText("cert-name", { x: 160, y: 500, w: 880, h: 92 }, "greeting.title", { size: 64, weight: 700, align: "center" }),
    shape("cert-rule", { x: 470, y: 600, w: 260, h: 3 }, "rect", { fill: "var(--accent)" }),
    boundText("cert-course", { x: 160, y: 620, w: 880, h: 34 }, "badge", { size: 22, weight: 700, align: "center" }),
    boundText("cert-honour", { x: 160, y: 654, w: 880, h: 32 }, "statement.lead", { size: 22, align: "center", color: "var(--muted)" }),
    pin(shape("cert-sig-1", { x: 200, y: 730, w: 260, h: 2 }, "rect", { fill: "var(--ink)" }), { left: true, bottom: true }),
    pin(text("cert-sig-1n", { x: 200, y: 742, w: 260, h: 28 }, "Course director", { size: 18, align: "center", color: "var(--muted)" }), { left: true, bottom: true }),
    pin(shape("cert-sig-2", { x: 740, y: 730, w: 260, h: 2 }, "rect", { fill: "var(--ink)" }), { right: true, bottom: true }),
    pin(text("cert-sig-2n", { x: 740, y: 742, w: 260, h: 28 }, "Programme lead", { size: 18, align: "center", color: "var(--muted)" }), {
      right: true,
      bottom: true,
    }),
  ],
})
