import { defineTemplate } from "../../types"
import { boundText, divider, icon, pin, shape, text } from "../../tree"

/**
 * Invitation: a 5 × 7 card with a botanical feel: an arch frame, the
 * names in the middle, the date and place below. Laid out at 1200 × 1680.
 */
export default defineTemplate({
  id: "invitation",
  name: "Botanical Invitation",
  kind: "card",
  format: "invitation-5x7",
  formats: ["invitation-5x7", "a6"],
  description: "A calm, arched invitation for a wedding or a party",
  style: { accent: "#166534", accent2: "#facc15", paper: "#fbfaf5", ink: "#0f1a12", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["event", "greeting", "photo"],
  category: "wedding",
  tags: ["invitation", "wedding", "party", "card", "botanical"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Ayesha & Hamza", role: "Together with their families", logo: "" },
    headline: { lead: "Ayesha & Hamza", accent: "are getting married" },
    lede: "Join us for an evening of dinner, music and dancing as we celebrate.",
    event: { title: "The wedding", date: "Saturday, 14 March 2027", time: "7 pm onwards", place: "The Garden Pavilion, Lahore" },
    cta: { title: "Kindly reply", body: "Please let us know by 1 March.", button: "RSVP" },
  },
  tree: [
    pin(shape("invite-arch", { x: 96, y: 96, w: 1008, h: 1488 }, "arch", { stroke: "var(--accent)", strokeWidth: 3, fill: "transparent" }), { left: true, right: true, top: true, bottom: true }),
    icon("invite-icon", { x: 556, y: 190, w: 80, h: 80 }, "heart", "var(--accent)"),
    text("invite-kicker", { x: 200, y: 340, w: 800, h: 40 }, "TOGETHER WITH THEIR FAMILIES", {
      size: 24,
      weight: 700,
      tracking: 0.22,
      color: "var(--accent)",
      align: "center",
    }),
    boundText("invite-names", { x: 160, y: 420, w: 880, h: 130 }, "brand.name", { size: 72, weight: 400, align: "center", leading: 1.1 }),
    boundText("invite-line", { x: 200, y: 560, w: 800, h: 56 }, "headline.accent", { size: 32, weight: 400, italic: true, align: "center", color: "var(--accent)" }),
    divider("invite-rule", 420, 660, 360, "var(--accent)"),
    boundText("invite-lede", { x: 240, y: 740, w: 720, h: 140 }, "lede", { size: 28, leading: 1.6, align: "center" }),
    text("invite-when", { x: 240, y: 960, w: 720, h: 34 }, "WHEN", { size: 22, weight: 800, tracking: 0.2, align: "center", color: "var(--accent)" }),
    boundText("invite-date", { x: 200, y: 1004, w: 800, h: 50 }, "event.date", { size: 32, weight: 700, align: "center" }),
    boundText("invite-time", { x: 200, y: 1056, w: 800, h: 40 }, "event.time", { size: 26, align: "center" }),
    text("invite-where", { x: 240, y: 1160, w: 720, h: 34 }, "WHERE", { size: 22, weight: 800, tracking: 0.2, align: "center", color: "var(--accent)" }),
    boundText("invite-place", { x: 160, y: 1204, w: 880, h: 48 }, "event.place", { size: 28, weight: 700, align: "center" }),
    pin(boundText("invite-rsvp", { x: 340, y: 1440, w: 520, h: 40 }, "cta.button", { size: 26, weight: 700, align: "center", color: "var(--accent)" }), {
      hCenter: true,
      bottom: true,
    }),
  ],
})
