import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Behind the Scenes: a full width photo up top, the desk headline and the filming day schedule. */
export default defineTemplate({
  id: "behind-scenes",
  name: "Behind the Scenes",
  kind: "post",
  description: "A square behind the scenes post with a photo and the filming day, step by step",
  style: { accent: "#0f766e", accent2: "#99f6e4", paper: "#f0fdfa", ink: "#042f2e", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "steps", "cta", "contact"],
  category: "creator",
  tags: ["behind the scenes", "vlog", "setup", "creator", "filming"],
  addedAt: "2026-12-13",
  formats: ["ig-square", "ig-post"],
  sampleContent: {
    brand: { name: "Ayesha Creates", role: "Lifestyle and tech on YouTube", logo: "" },
    headline: { lead: "The desk where", accent: "it all happens." },
    lede: "My desk, my mic, my mess. Filming day, start to finish.",
    badge: "Behind the scenes",
    steps: [
      { title: "9:00 am, Script and chai", body: "One page of notes, one strong cup." },
      { title: "11:00 am, Lights and camera", body: "Window light, one ring light, done." },
    ],
    cta: { title: "Watch the vlog", body: "Full behind the scenes on YouTube.", button: "Watch the vlog" },
    contact: { website: "ayeshacreates.pk", email: "hello@ayeshacreates.pk", phone: "+92 300 2233445" },
  },
  tree: [
    photo("behind-scenes-photo", { x: 0, y: 0, w: 1200, h: 600 }, "square"),
    boundText("behind-scenes-brand", { x: 72, y: 640, w: 700, h: 44 }, "brand.name", { size: 34, weight: 800 }),
    boundText("behind-scenes-lead", { x: 72, y: 700, w: 1056, h: 100 }, "headline.lead", { size: 80, weight: 800 }),
    boundText("behind-scenes-accent", { x: 72, y: 800, w: 1056, h: 100 }, "headline.accent", { size: 80, weight: 800, color: "var(--accent)" }),
    boundText("behind-scenes-lede", { x: 72, y: 920, w: 1000, h: 50 }, "lede", { size: 28 }),
    boundText("behind-scenes-s0", { x: 72, y: 990, w: 1056, h: 40 }, "steps.0.title", { size: 28, weight: 700 }),
    boundText("behind-scenes-s0b", { x: 72, y: 1030, w: 1056, h: 36 }, "steps.0.body", { size: 24 }),
    boundText("behind-scenes-s1", { x: 72, y: 1080, w: 1056, h: 40 }, "steps.1.title", { size: 28, weight: 700 }),
    pin(shape("behind-scenes-cta-bg", { x: 72, y: 1130, w: 320, h: 56 }, "rect", { fill: "var(--accent)", radius: 28 }), { left: true, bottom: true }),
    pin(boundText("behind-scenes-cta", { x: 72, y: 1144, w: 320, h: 36 }, "cta.button", { size: 26, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("behind-scenes-web", { x: 420, y: 1144, w: 500, h: 36 }, "contact.website", { size: 26 }), { left: true, bottom: true }),
  ],
})
