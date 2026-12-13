import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Chef's Special: full-bleed photo, tonight-only dish, a short statement. */
export default defineTemplate({
  id: "chef-special",
  name: "Chef's Special",
  kind: "post",
  description: "A square post for tonight only, photo up top and a chef's note",
  style: { accent: "#991b1b", accent2: "#fecaca", paper: "#fef2f2", ink: "#2b0a0a", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "photo", "statement", "cta", "contact"],
  category: "restaurant",
  tags: ["restaurant", "chef", "special", "dinner", "tonight"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-34"],
  sampleContent: {
    brand: { name: "Ember Kitchen", role: "Fire cooking, DHA Phase 5", logo: "" },
    badge: "Chef's pick",
    headline: { lead: "Tonight only:", accent: "nihari, reimagined." },
    statement: { lead: "Slow-cooked overnight, served with fresh naan", accent: "and a spoonful of desi ghee." },
    cta: { title: "Reserve tonight", body: "Twelve portions only, when it is gone it is gone.", button: "Reserve tonight" },
    contact: { website: "emberkitchen.pk", email: "", phone: "+92 300 6677889" },
  },
  tree: [
    photo("chef-photo", { x: 0, y: 0, w: 1200, h: 520 }, "rounded"),
    boundText("chef-brand", { x: 72, y: 56, w: 700, h: 48 }, "brand.name", { size: 38, weight: 800, color: "#ffffff" }),
    text("chef-badge", { x: 72, y: 460, w: 400, h: 40 }, "CHEF'S PICK", { size: 26, weight: 800, tracking: 0.15, color: "#ffffff" }),
    boundText("chef-lead", { x: 72, y: 560, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("chef-accent", { x: 72, y: 670, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("chef-state", { x: 72, y: 820, w: 1056, h: 48 }, "statement.lead", { size: 34 }),
    boundText("chef-state-a", { x: 72, y: 872, w: 1056, h: 48 }, "statement.accent", { size: 34, color: "var(--accent)" }),
    pin(shape("chef-cta-bg", { x: 72, y: 1020, w: 360, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("chef-cta", { x: 72, y: 1040, w: 360, h: 44 }, "cta.button", { size: 32, weight: 700, color: "#ffffff", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("chef-phone", { x: 470, y: 1040, w: 500, h: 44 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
