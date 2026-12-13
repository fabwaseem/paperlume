import { defineTemplate } from "../../types"
import { boundText, divider, photo, pin, shape } from "../../tree"

/** Podcast Episode: a photo up top, the episode headline, when it airs and what is inside it. */
export default defineTemplate({
  id: "podcast-episode",
  name: "Podcast Episode",
  kind: "flyer",
  description: "A flyer for one podcast episode, with the guest, the air date and the talking points",
  style: { accent: "#dc2626", accent2: "#fecaca", paper: "#fef2f2", ink: "#450a0a", headingFont: "archivo", bodyFont: "inter" },
  sections: ["photo", "badge", "event", "steps", "cta", "contact"],
  category: "creator",
  tags: ["podcast", "episode", "audio", "creator", "interview"],
  addedAt: "2026-12-13",
  formats: ["flyer-4x5", "a4"],
  sampleContent: {
    brand: { name: "Build in Public PK", role: "A podcast about Pakistani makers", logo: "" },
    headline: { lead: "Why Lahore builds", accent: "in public." },
    lede: "Ayesha Khan talks about shipping her first app, finding her first users, and the community that kept her going.",
    badge: "New episode",
    event: { title: "Episode 42, with Ayesha Khan", date: "Friday 18 Dec 2026", time: "8:00 pm PKT", place: "Spotify and YouTube" },
    steps: [
      { title: "The first 100 users", body: "How Ayesha found them without ads." },
      { title: "Shipping every week", body: "The routine behind 42 episodes." },
    ],
    cta: { title: "Listen now", body: "New episodes every Friday.", button: "Listen now" },
    contact: { website: "buildinpublic.pk", email: "hello@buildinpublic.pk", phone: "+92 300 1122334" },
  },
  tree: [
    photo("podcast-episode-photo", { x: 0, y: 0, w: 1200, h: 560 }, "square"),
    boundText("podcast-episode-badge", { x: 72, y: 600, w: 600, h: 40 }, "badge", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("podcast-episode-brand", { x: 72, y: 650, w: 700, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("podcast-episode-lead", { x: 72, y: 710, w: 1056, h: 110 }, "headline.lead", { size: 84, weight: 800 }),
    boundText("podcast-episode-accent", { x: 72, y: 820, w: 1056, h: 110 }, "headline.accent", { size: 84, weight: 800, color: "var(--accent)" }),
    boundText("podcast-episode-lede", { x: 72, y: 950, w: 1000, h: 84 }, "lede", { size: 28 }),
    boundText("podcast-episode-event", { x: 72, y: 1050, w: 1056, h: 44 }, "event.title", { size: 32, weight: 700 }),
    boundText("podcast-episode-date", { x: 72, y: 1100, w: 400, h: 40 }, "event.date", { size: 26 }),
    boundText("podcast-episode-time", { x: 490, y: 1100, w: 300, h: 40 }, "event.time", { size: 26 }),
    boundText("podcast-episode-place", { x: 800, y: 1100, w: 328, h: 40 }, "event.place", { size: 26 }),
    divider("podcast-episode-rule", 72, 1160, 1056),
    boundText("podcast-episode-s0", { x: 72, y: 1180, w: 1056, h: 40 }, "steps.0.title", { size: 28, weight: 700 }),
    boundText("podcast-episode-s0b", { x: 72, y: 1220, w: 1056, h: 36 }, "steps.0.body", { size: 24 }),
    boundText("podcast-episode-s1", { x: 72, y: 1270, w: 1056, h: 40 }, "steps.1.title", { size: 28, weight: 700 }),
    boundText("podcast-episode-s1b", { x: 72, y: 1310, w: 1056, h: 36 }, "steps.1.body", { size: 24 }),
    pin(shape("podcast-episode-cta-bg", { x: 72, y: 1390, w: 320, h: 72 }, "rect", { fill: "var(--accent)", radius: 36 }), { left: true, bottom: true }),
    pin(boundText("podcast-episode-cta", { x: 72, y: 1408, w: 320, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("podcast-episode-web", { x: 420, y: 1408, w: 500, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
