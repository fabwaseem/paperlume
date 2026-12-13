import { defineTemplate } from "../../types"
import { boundText, divider, pin, shape } from "../../tree"

/** Gift Registry: a list-led post, two wish lists and a shop button. */
export default defineTemplate({
  id: "registry",
  name: "Gift Registry",
  kind: "post",
  description: "A gift registry post with two wish lists and a shop link",
  style: { accent: "#b45309", accent2: "#fde68a", paper: "#fffbeb", ink: "#2b1d0e", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["areas", "cta", "contact"],
  category: "wedding",
  tags: ["wedding", "registry", "gifts", "home", "shower"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Ayesha & Omar", role: "Gift registry", logo: "" },
    headline: { lead: "Our gift registry", accent: "is open" },
    areasTitle: "Most wished for",
    areas: [
      {
        title: "For the home",
        icon: "heart",
        items: [
          { name: "Handwoven rug", body: "A 6 by 9 rug for our lounge." },
          { name: "Dinner set for eight", body: "White porcelain, simple and classic." },
        ],
      },
      {
        title: "For the kitchen",
        icon: "star",
        items: [
          { name: "Stand mixer", body: "For Ayesha's weekend baking." },
          { name: "Chai set", body: "Cups, pot and tray for guests." },
        ],
      },
    ],
    cta: { title: "Shop the list", body: "Every gift ships straight to our new home.", button: "Shop the registry" },
    contact: { website: "ayeshaomar.pk", email: "", phone: "+92 300 5551234" },
  },
  tree: [
    boundText("registry-brand", { x: 72, y: 72, w: 700, h: 42 }, "brand.name", { size: 30, weight: 800 }),
    boundText("registry-lead", { x: 72, y: 140, w: 1056, h: 107 }, "headline.lead", { size: 76, weight: 800 }),
    boundText("registry-accent", { x: 72, y: 250, w: 1056, h: 107 }, "headline.accent", { size: 76, weight: 400, italic: true, color: "var(--accent)" }),
    boundText("registry-areas-title", { x: 72, y: 390, w: 1056, h: 48 }, "areasTitle", { size: 34, weight: 700 }),
    boundText("registry-sec-0", { x: 72, y: 450, w: 1056, h: 42 }, "areas.0.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("registry-s0-i0", { x: 72, y: 500, w: 1056, h: 40 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("registry-s0-i0b", { x: 72, y: 540, w: 1056, h: 40 }, "areas.0.items.0.body", { size: 24 }),
    boundText("registry-s0-i1", { x: 72, y: 590, w: 1056, h: 40 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("registry-s0-i1b", { x: 72, y: 630, w: 1056, h: 40 }, "areas.0.items.1.body", { size: 24 }),
    boundText("registry-sec-1", { x: 72, y: 690, w: 1056, h: 42 }, "areas.1.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("registry-s1-i0", { x: 72, y: 740, w: 1056, h: 40 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("registry-s1-i0b", { x: 72, y: 780, w: 1056, h: 40 }, "areas.1.items.0.body", { size: 24 }),
    boundText("registry-s1-i1", { x: 72, y: 830, w: 1056, h: 40 }, "areas.1.items.1.name", { size: 28, weight: 700 }),
    boundText("registry-s1-i1b", { x: 72, y: 870, w: 1056, h: 40 }, "areas.1.items.1.body", { size: 24 }),
    divider("registry-rule", 72, 940, 1056),
    boundText("registry-cta-title", { x: 72, y: 976, w: 1056, h: 45 }, "cta.title", { size: 32, weight: 700 }),
    boundText("registry-cta-body", { x: 72, y: 1024, w: 1056, h: 40 }, "cta.body", { size: 26 }),
    pin(shape("registry-cta-bg", { x: 72, y: 1088, w: 300, h: 76 }, "rect", { fill: "var(--accent)", radius: 38 }), { left: true, bottom: true }),
    pin(boundText("registry-cta", { x: 72, y: 1106, w: 300, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("registry-web", { x: 400, y: 1106, w: 500, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
