import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape } from "../../tree"

/** Webinar Invite: a dark SaaS flyer, photo band, live agenda and event details. */
export default defineTemplate({
  id: "webinar-invite",
  name: "Webinar Invite",
  kind: "flyer",
  description: "A dark invite for a live product webinar, with agenda and event details",
  style: { accent: "#f59e0b", accent2: "#fde68a", paper: "#0f2a43", ink: "#ffffff", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["badge", "photo", "event", "steps", "cta", "contact"],
  category: "saas",
  tags: ["webinar", "saas", "live", "automation", "online"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a4"],
  sampleContent: {
    brand: { name: "Flowdesk", role: "Workflow automation for Pakistani teams", logo: "" },
    headline: { lead: "Ship faster with", accent: "AI workflows." },
    lede: "A 45 minute live walkthrough of the agents our Lahore team runs every day, with time for your questions.",
    badge: "Live webinar",
    event: { title: "Automating support tickets with AI agents", date: "Saturday 20 Dec 2026", time: "7:00 pm PKT", place: "Online, Google Meet" },
    steps: [
      { title: "1. The inbox triage agent", body: "Sorts, labels and drafts replies in seconds." },
      { title: "2. The escalation handoff", body: "When a human must step in, and how." },
    ],
    cta: { title: "Reserve your seat", body: "Seats are limited to 100 attendees.", button: "Reserve a seat" },
    contact: { website: "flowdesk.pk", email: "hello@flowdesk.pk", phone: "+92 300 4455667" },
  },
  tree: [
    shape("webinar-invite-bg", { x: 0, y: 0, w: 1200, h: 1500 }, "rect", { fill: "var(--paper)" }),
    boundText("webinar-invite-badge", { x: 72, y: 64, w: 600, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent-2)" }),
    boundText("webinar-invite-brand", { x: 72, y: 120, w: 700, h: 44 }, "brand.name", { size: 32, weight: 800, color: "#ffffff" }),
    boundText("webinar-invite-lead", { x: 72, y: 180, w: 1056, h: 110 }, "headline.lead", { size: 84, weight: 800, color: "#ffffff" }),
    boundText("webinar-invite-accent", { x: 72, y: 290, w: 1056, h: 110 }, "headline.accent", { size: 84, weight: 800, color: "var(--accent-2)" }),
    boundText("webinar-invite-lede", { x: 72, y: 420, w: 900, h: 84 }, "lede", { size: 28, color: "#ffffff" }),
    photo("webinar-invite-photo", { x: 72, y: 540, w: 1056, h: 380 }, "rounded"),
    boundText("webinar-invite-event", { x: 72, y: 960, w: 1056, h: 48 }, "event.title", { size: 34, weight: 700, color: "#ffffff" }),
    boundText("webinar-invite-date", { x: 72, y: 1020, w: 340, h: 40 }, "event.date", { size: 28, color: "#ffffff" }),
    boundText("webinar-invite-time", { x: 430, y: 1020, w: 300, h: 40 }, "event.time", { size: 28, color: "#ffffff" }),
    boundText("webinar-invite-place", { x: 750, y: 1020, w: 378, h: 40 }, "event.place", { size: 28, color: "#ffffff" }),
    divider("webinar-invite-rule", 72, 1080, 1056, "#334155"),
    boundText("webinar-invite-s0", { x: 72, y: 1110, w: 1056, h: 44 }, "steps.0.title", { size: 30, weight: 700, color: "#ffffff" }),
    boundText("webinar-invite-s0b", { x: 72, y: 1154, w: 1056, h: 40 }, "steps.0.body", { size: 26, color: "#ffffff" }),
    boundText("webinar-invite-s1", { x: 72, y: 1210, w: 1056, h: 44 }, "steps.1.title", { size: 30, weight: 700, color: "#ffffff" }),
    boundText("webinar-invite-s1b", { x: 72, y: 1254, w: 1056, h: 40 }, "steps.1.body", { size: 26, color: "#ffffff" }),
    pin(shape("webinar-invite-cta-bg", { x: 72, y: 1330, w: 360, h: 80 }, "rect", { fill: "var(--accent)", radius: 40 }), { left: true, bottom: true }),
    pin(boundText("webinar-invite-cta", { x: 72, y: 1350, w: 360, h: 44 }, "cta.button", { size: 30, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("webinar-invite-web", { x: 460, y: 1352, w: 500, h: 40 }, "contact.website", { size: 28, color: "#ffffff" }), { left: true, bottom: true }),
  ],
})
