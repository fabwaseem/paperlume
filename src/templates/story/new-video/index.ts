import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** New Video: a creator story, thumbnail up top, watch link below. */
export default defineTemplate({
  id: "new-video",
  name: "New Video",
  kind: "story",
  description: "A dark story announcing a new video, thumbnail first",
  style: { accent: "#f43f5e", accent2: "#fda4af", paper: "#0b0b14", ink: "#ffffff", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "stats", "cta", "contact"],
  category: "creator",
  tags: ["creator", "video", "youtube", "new", "announcement"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Wasi Gaming", role: "YouTube channel", logo: "" },
    headline: { lead: "I built my own", accent: "design app." },
    lede: "Watch the full build — link in bio.",
    stats: [
      { value: "12:47", label: "minutes" },
      { value: "4K", label: "quality" },
    ],
    cta: { title: "Watch now", body: "Link in bio.", button: "Watch now" },
    contact: { website: "youtube.com/@wasigamerz", email: "", phone: "" },
  },
  tree: [
    photo("video-photo", { x: 0, y: 0, w: 1200, h: 1300 }),
    text("video-badge", { x: 72, y: 1340, w: 400, h: 44 }, "NEW VIDEO", { size: 28, weight: 800, tracking: 0.15, color: "var(--accent-2)" }),
    boundText("video-lead", { x: 72, y: 1400, w: 1056, h: 130 }, "headline.lead", { size: 100, weight: 800 }),
    boundText("video-accent", { x: 72, y: 1530, w: 1056, h: 130 }, "headline.accent", { size: 100, weight: 800, color: "var(--accent-2)" }),
    boundText("video-lede", { x: 72, y: 1690, w: 1056, h: 90 }, "lede", { size: 30 }),
    boundText("video-s0", { x: 72, y: 1800, w: 300, h: 70 }, "stats.0.value", { size: 52, weight: 800 }),
    boundText("video-s0l", { x: 72, y: 1870, w: 300, h: 36 }, "stats.0.label", { size: 26 }),
    boundText("video-s1", { x: 440, y: 1800, w: 300, h: 70 }, "stats.1.value", { size: 52, weight: 800 }),
    boundText("video-s1l", { x: 440, y: 1870, w: 300, h: 36 }, "stats.1.label", { size: 26 }),
    pin(shape("video-cta-bg", { x: 72, y: 1980, w: 360, h: 90 }, "rect", { fill: "var(--accent)", radius: 45 }), { left: true, bottom: true }),
    pin(boundText("video-cta", { x: 72, y: 2002, w: 360, h: 48 }, "cta.button", { size: 34, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("video-web", { x: 470, y: 2002, w: 500, h: 48 }, "contact.website", { size: 30 }), { left: true, bottom: true }),
  ],
})
