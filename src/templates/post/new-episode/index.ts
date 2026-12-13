import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** New Episode: a square post with a photo, the episode title, when it is out and a listen button. */
export default defineTemplate({
  id: "new-episode",
  name: "New Episode",
  kind: "post",
  description: "A square post announcing a new episode, with the air date and a listen link",
  style: { accent: "#7c2d12", accent2: "#fed7aa", paper: "#fff7ed", ink: "#431407", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "badge", "event", "cta", "contact"],
  category: "creator",
  tags: ["episode", "podcast", "new", "creator", "listen"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-34"],
  sampleContent: {
    brand: { name: "The Sunday Build Sheet", role: "A weekly letter for Pakistani makers", logo: "" },
    headline: { lead: "The pricing", accent: "episode." },
    lede: "How to price freelance work in Pakistan without guessing.",
    badge: "New episode",
    event: { title: "Episode 18, The Sunday Build Sheet", date: "Out now", time: "32 minutes", place: "Spotify and YouTube" },
    cta: { title: "Listen now", body: "New episodes every Sunday.", button: "Listen now" },
    contact: { website: "buildsheets.pk", email: "hello@buildsheets.pk", phone: "+92 300 3344556" },
  },
  tree: [
    photo("new-episode-photo", { x: 72, y: 72, w: 1056, h: 460 }, "rounded"),
    boundText("new-episode-badge", { x: 72, y: 570, w: 600, h: 36 }, "badge", { size: 26, weight: 800, tracking: 0.15, color: "var(--accent)" }),
    boundText("new-episode-lead", { x: 72, y: 620, w: 1056, h: 100 }, "headline.lead", { size: 80, weight: 800 }),
    boundText("new-episode-accent", { x: 72, y: 720, w: 1056, h: 100 }, "headline.accent", { size: 80, weight: 800, color: "var(--accent)" }),
    boundText("new-episode-lede", { x: 72, y: 840, w: 1000, h: 56 }, "lede", { size: 28 }),
    boundText("new-episode-event", { x: 72, y: 930, w: 1056, h: 44 }, "event.title", { size: 32, weight: 700 }),
    boundText("new-episode-date", { x: 72, y: 980, w: 400, h: 40 }, "event.date", { size: 26 }),
    boundText("new-episode-time", { x: 490, y: 980, w: 300, h: 40 }, "event.time", { size: 26 }),
    boundText("new-episode-place", { x: 800, y: 980, w: 328, h: 40 }, "event.place", { size: 26 }),
    pin(shape("new-episode-cta-bg", { x: 72, y: 1070, w: 320, h: 72 }, "rect", { fill: "var(--accent)", radius: 36 }), { left: true, bottom: true }),
    pin(boundText("new-episode-cta", { x: 72, y: 1088, w: 320, h: 40 }, "cta.button", { size: 28, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("new-episode-web", { x: 420, y: 1088, w: 500, h: 40 }, "contact.website", { size: 28 }), { left: true, bottom: true }),
  ],
})
