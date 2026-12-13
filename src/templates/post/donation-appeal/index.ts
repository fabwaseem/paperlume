import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Donation Appeal: dark red, huge type, photo and a sponsorship call. */
export default defineTemplate({
  id: "donation-appeal",
  name: "Donation Appeal",
  kind: "post",
  description: "A dark donation appeal post, huge type over a photo",
  style: { accent: "#f87171", accent2: "#fecaca", paper: "#7f1d1d", ink: "#fef2f2", headingFont: "archivo", bodyFont: "inter" },
  sections: ["statement", "photo", "cta", "contact"],
  category: "nonprofit",
  tags: ["nonprofit", "donate", "sponsor", "children", "education"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Hope Foundation", role: "Child sponsorship", logo: "" },
    headline: { lead: "A child is", accent: "waiting." },
    statement: { lead: "Rs 1,000 a month keeps", accent: "one child in school." },
    cta: { title: "Sponsor a child today", body: "Cancel anytime. Meet the child you support.", button: "Sponsor now" },
    contact: { website: "hopefoundation.pk", email: "", phone: "+92 300 5559876" },
  },
  tree: [
    boundText("donation-appeal-lead", { x: 72, y: 110, w: 1056, h: 154 }, "headline.lead", { size: 110, weight: 800 }),
    boundText("donation-appeal-accent", { x: 72, y: 264, w: 1056, h: 154 }, "headline.accent", { size: 110, weight: 800, color: "var(--accent)" }),
    boundText("donation-appeal-statement", { x: 72, y: 450, w: 1056, h: 50 }, "statement.lead", { size: 32, weight: 700 }),
    boundText("donation-appeal-statement-2", { x: 72, y: 504, w: 1056, h: 50 }, "statement.accent", { size: 32 }),
    photo("donation-appeal-photo", { x: 72, y: 590, w: 1056, h: 340 }, "rounded"),
    boundText("donation-appeal-cta-title", { x: 72, y: 970, w: 1056, h: 45 }, "cta.title", { size: 32, weight: 700 }),
    boundText("donation-appeal-cta-body", { x: 72, y: 1018, w: 1056, h: 40 }, "cta.body", { size: 26 }),
    pin(shape("donation-appeal-cta-bg", { x: 72, y: 1090, w: 320, h: 76 }, "rect", { fill: "var(--accent)", radius: 38 }), { left: true, bottom: true }),
    pin(boundText("donation-appeal-cta", { x: 72, y: 1108, w: 320, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("donation-appeal-web", { x: 420, y: 1108, w: 500, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
