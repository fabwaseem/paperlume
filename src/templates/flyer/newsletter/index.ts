import { defineTemplate } from "../../types"
import { boundText, divider, pin, shape } from "../../tree"

/** Newsletter: a flyer for a weekly letter, led by the readership numbers and what is inside this issue. */
export default defineTemplate({
  id: "newsletter",
  name: "Newsletter",
  kind: "flyer",
  description: "A subscribe flyer for a weekly newsletter, with the numbers and this issue inside",
  style: { accent: "#1e40af", accent2: "#dbeafe", paper: "#eff6ff", ink: "#172554", headingFont: "bricolage", bodyFont: "inter" },
  sections: ["badge", "stats", "areas", "cta", "contact"],
  category: "creator",
  tags: ["newsletter", "email", "subscribe", "creator", "weekly"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a4"],
  sampleContent: {
    brand: { name: "The Sunday Build Sheet", role: "A weekly letter for Pakistani makers", logo: "" },
    headline: { lead: "The Sunday", accent: "Build Sheet." },
    lede: "One build, one tool and one honest number, every Sunday morning, in five minutes.",
    badge: "Weekly newsletter",
    stats: [
      { value: "4,200", label: "readers" },
      { value: "5 min", label: "to read" },
      { value: "52", label: "issues so far" },
    ],
    areasTitle: "Inside this issue",
    areas: [
      {
        title: "This week",
        icon: "sparkles",
        items: [
          { name: "How I price a build", body: "The maths behind a PKR 150,000 project." },
          { name: "Tool of the week", body: "A free invoicing tool for freelancers." },
        ],
      },
      {
        title: "Also inside",
        icon: "star",
        items: [{ name: "Reader build of the week", body: "A delivery app built in Lahore, in six weeks." }],
      },
    ],
    cta: { title: "Get it on Sunday", body: "Free forever. Unsubscribe anytime.", button: "Subscribe free" },
    contact: { website: "buildsheets.pk", email: "hello@buildsheets.pk", phone: "+92 300 3344556" },
  },
  tree: [
    boundText("newsletter-badge", { x: 72, y: 64, w: 500, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("newsletter-brand", { x: 72, y: 120, w: 700, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("newsletter-lead", { x: 72, y: 180, w: 1056, h: 110 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("newsletter-accent", { x: 72, y: 290, w: 1056, h: 110 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("newsletter-lede", { x: 72, y: 420, w: 1000, h: 84 }, "lede", { size: 28 }),
    boundText("newsletter-st0", { x: 72, y: 540, w: 300, h: 70 }, "stats.0.value", { size: 56, weight: 800, color: "var(--accent)" }),
    boundText("newsletter-st0l", { x: 72, y: 610, w: 300, h: 40 }, "stats.0.label", { size: 26 }),
    boundText("newsletter-st1", { x: 440, y: 540, w: 300, h: 70 }, "stats.1.value", { size: 56, weight: 800, color: "var(--accent)" }),
    boundText("newsletter-st1l", { x: 440, y: 610, w: 300, h: 40 }, "stats.1.label", { size: 26 }),
    boundText("newsletter-st2", { x: 808, y: 540, w: 300, h: 70 }, "stats.2.value", { size: 56, weight: 800, color: "var(--accent)" }),
    boundText("newsletter-st2l", { x: 808, y: 610, w: 300, h: 40 }, "stats.2.label", { size: 26 }),
    divider("newsletter-rule", 72, 680, 1056),
    boundText("newsletter-areas-title", { x: 72, y: 720, w: 1056, h: 44 }, "areasTitle", { size: 34, weight: 700 }),
    boundText("newsletter-sec-0", { x: 72, y: 784, w: 1056, h: 40 }, "areas.0.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("newsletter-s0-i0", { x: 72, y: 830, w: 1056, h: 36 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("newsletter-s0-i0b", { x: 72, y: 866, w: 1056, h: 72 }, "areas.0.items.0.body", { size: 24 }),
    boundText("newsletter-s0-i1", { x: 72, y: 950, w: 1056, h: 36 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("newsletter-s0-i1b", { x: 72, y: 986, w: 1056, h: 72 }, "areas.0.items.1.body", { size: 24 }),
    boundText("newsletter-sec-1", { x: 72, y: 1090, w: 1056, h: 40 }, "areas.1.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("newsletter-s1-i0", { x: 72, y: 1136, w: 1056, h: 36 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("newsletter-s1-i0b", { x: 72, y: 1172, w: 1056, h: 72 }, "areas.1.items.0.body", { size: 24 }),
    pin(shape("newsletter-cta-bg", { x: 72, y: 1300, w: 360, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("newsletter-cta", { x: 72, y: 1320, w: 360, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("newsletter-web", { x: 460, y: 1322, w: 500, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
