import { defineTemplate } from "../../types"
import { boundText, divider, pin, shape } from "../../tree"

/** Awareness Week: a list-led flyer, the week's events in two groups. */
export default defineTemplate({
  id: "awareness-week",
  name: "Awareness Week",
  kind: "flyer",
  description: "An awareness week flyer listing the week's talks and events",
  style: { accent: "#0f766e", accent2: "#99f6e4", paper: "#f0fdfa", ink: "#042f2e", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["areas", "event", "cta", "contact"],
  category: "nonprofit",
  tags: ["nonprofit", "awareness", "mental health", "community", "events"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a4"],
  sampleContent: {
    brand: { name: "Sehat Pakistan", role: "Awareness week", logo: "" },
    headline: { lead: "Mental health", accent: "awareness week" },
    lede: "Free talks, screenings and support all week.",
    areasTitle: "The week's events",
    areas: [
      {
        title: "Mon to Wed",
        icon: "users",
        items: [
          { name: "Open talk: stress at work", body: "Monday 6 pm, Alhamra Hall." },
          { name: "Free screening camp", body: "Tuesday and Wednesday, 10 am to 2 pm." },
        ],
      },
      {
        title: "Thu to Sat",
        icon: "heart",
        items: [
          { name: "Youth circle", body: "Thursday 5 pm, for ages 16 to 25." },
          { name: "Family walk", body: "Saturday 8 am, Jilani Park." },
        ],
      },
    ],
    event: { title: "Awareness week", date: "15 to 20 December 2026", time: "Events daily, 10 am onwards", place: "Alhamra Hall, Lahore" },
    cta: { title: "Join us", body: "All events are free and open to everyone.", button: "See the schedule" },
    contact: { website: "sehatpakistan.pk", email: "", phone: "+92 300 5558642" },
  },
  tree: [
    boundText("awareness-week-brand", { x: 72, y: 72, w: 700, h: 42 }, "brand.name", { size: 30, weight: 800 }),
    boundText("awareness-week-lead", { x: 72, y: 140, w: 1056, h: 124 }, "headline.lead", { size: 88, weight: 800 }),
    boundText("awareness-week-accent", { x: 72, y: 264, w: 1056, h: 124 }, "headline.accent", { size: 88, weight: 800, color: "var(--accent)" }),
    boundText("awareness-week-lede", { x: 72, y: 400, w: 1056, h: 44 }, "lede", { size: 28 }),
    boundText("awareness-week-areas-title", { x: 72, y: 480, w: 1056, h: 48 }, "areasTitle", { size: 34, weight: 700 }),
    boundText("awareness-week-sec-0", { x: 72, y: 540, w: 1056, h: 42 }, "areas.0.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("awareness-week-s0-i0", { x: 72, y: 590, w: 1056, h: 40 }, "areas.0.items.0.name", { size: 28, weight: 700 }),
    boundText("awareness-week-s0-i0b", { x: 72, y: 630, w: 1056, h: 40 }, "areas.0.items.0.body", { size: 24 }),
    boundText("awareness-week-s0-i1", { x: 72, y: 680, w: 1056, h: 40 }, "areas.0.items.1.name", { size: 28, weight: 700 }),
    boundText("awareness-week-s0-i1b", { x: 72, y: 720, w: 1056, h: 40 }, "areas.0.items.1.body", { size: 24 }),
    boundText("awareness-week-sec-1", { x: 72, y: 770, w: 1056, h: 42 }, "areas.1.title", { size: 30, weight: 700, color: "var(--accent)" }),
    boundText("awareness-week-s1-i0", { x: 72, y: 820, w: 1056, h: 40 }, "areas.1.items.0.name", { size: 28, weight: 700 }),
    boundText("awareness-week-s1-i0b", { x: 72, y: 860, w: 1056, h: 40 }, "areas.1.items.0.body", { size: 24 }),
    boundText("awareness-week-s1-i1", { x: 72, y: 910, w: 1056, h: 40 }, "areas.1.items.1.name", { size: 28, weight: 700 }),
    boundText("awareness-week-s1-i1b", { x: 72, y: 950, w: 1056, h: 40 }, "areas.1.items.1.body", { size: 24 }),
    boundText("awareness-week-date", { x: 72, y: 1020, w: 1056, h: 42 }, "event.date", { size: 30, weight: 700 }),
    boundText("awareness-week-time", { x: 72, y: 1064, w: 1056, h: 40 }, "event.time", { size: 28 }),
    boundText("awareness-week-place", { x: 72, y: 1108, w: 1056, h: 40 }, "event.place", { size: 28 }),
    divider("awareness-week-rule", 72, 1170, 1056),
    boundText("awareness-week-cta-title", { x: 72, y: 1200, w: 1056, h: 45 }, "cta.title", { size: 32, weight: 700 }),
    boundText("awareness-week-cta-body", { x: 72, y: 1248, w: 1056, h: 40 }, "cta.body", { size: 26 }),
    pin(shape("awareness-week-cta-bg", { x: 72, y: 1330, w: 300, h: 76 }, "rect", { fill: "var(--accent)", radius: 38 }), { left: true, bottom: true }),
    pin(boundText("awareness-week-cta", { x: 72, y: 1348, w: 300, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("awareness-week-phone", { x: 400, y: 1348, w: 500, h: 40 }, "contact.phone", { size: 28 }), { left: true, bottom: true }),
  ],
})
