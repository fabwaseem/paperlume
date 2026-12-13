import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Venue Reveal: full-bleed photo, dark band with the venue name on top. */
export default defineTemplate({
  id: "venue-reveal",
  name: "Venue Reveal",
  kind: "post",
  description: "A venue reveal post, full-bleed photo with a dark band for the name",
  style: { accent: "#b45309", accent2: "#fde68a", paper: "#fffaf0", ink: "#2b1d0e", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "cta"],
  category: "wedding",
  tags: ["wedding", "venue", "reveal", "garden", "lahore"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-34"],
  sampleContent: {
    brand: { name: "Ayesha & Omar", role: "Wedding", logo: "" },
    headline: { lead: "The Garden House", accent: "Lahore · 20 December" },
    lede: "Gardens, fairy lights and dinner under the stars.",
    cta: { title: "See the venue", body: "Gardens, fairy lights and dinner under the stars.", button: "See the venue" },
    contact: { website: "ayeshaomar.pk", email: "", phone: "+92 300 5551234" },
  },
  tree: [
    photo("venue-reveal-photo", { x: 0, y: 0, w: 1200, h: 1200 }),
    shape("venue-reveal-band", { x: 0, y: 780, w: 1200, h: 420 }, "rect", { fill: "#24170b" }),
    boundText("venue-reveal-lead", { x: 72, y: 820, w: 1056, h: 118 }, "headline.lead", { size: 84, weight: 800, color: "#ffffff" }),
    boundText("venue-reveal-accent", { x: 72, y: 946, w: 1056, h: 73 }, "headline.accent", { size: 52, weight: 400, italic: true, color: "var(--accent-2)" }),
    boundText("venue-reveal-lede", { x: 72, y: 1030, w: 1056, h: 44 }, "lede", { size: 28, color: "#ffffff" }),
    pin(shape("venue-reveal-cta-bg", { x: 72, y: 1096, w: 280, h: 64 }, "rect", { fill: "var(--accent)", radius: 32 }), { left: true, bottom: true }),
    pin(boundText("venue-reveal-cta", { x: 72, y: 1112, w: 280, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
  ],
})
