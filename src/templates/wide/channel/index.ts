import { defineTemplate } from "../../types"
import { boundText, photo } from "../../tree"

/** Channel Banner: a wide banner for a YouTube channel. */
export default defineTemplate({
  id: "channel",
  name: "Channel Banner",
  kind: "wide",
  description: "A wide banner for a YouTube channel, stats included",
  style: { accent: "#f43f5e", accent2: "#fda4af", paper: "#0b0b14", ink: "#ffffff", headingFont: "urbanist", bodyFont: "inter" },
  sections: ["photo", "stats", "cta"],
  category: "creator",
  tags: ["creator", "youtube", "banner", "channel", "gaming"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Wasi Gaming", role: "YouTube channel", logo: "" },
    headline: { lead: "Build. Play.", accent: "Repeat." },
    lede: "Game builds, PC tests and streams, every week.",
    stats: [
      { value: "120K", label: "subscribers" },
      { value: "400+", label: "videos" },
      { value: "24/7", label: "live" },
    ],
    cta: { title: "Subscribe", body: "New videos every week.", button: "Subscribe" },
    contact: { website: "youtube.com/@wasigamerz", email: "", phone: "" },
  },
  tree: [
    boundText("channel-brand", { x: 72, y: 80, w: 500, h: 48 }, "brand.name", { size: 40, weight: 800 }),
    boundText("channel-lead", { x: 72, y: 160, w: 640, h: 110 }, "headline.lead", { size: 84, weight: 800 }),
    boundText("channel-accent", { x: 72, y: 270, w: 640, h: 110 }, "headline.accent", { size: 84, weight: 800, color: "var(--accent)" }),
    boundText("channel-lede", { x: 72, y: 400, w: 600, h: 90 }, "lede", { size: 28, leading: 1.4 }),
    boundText("channel-s0", { x: 72, y: 500, w: 180, h: 56 }, "stats.0.value", { size: 40, weight: 800 }),
    boundText("channel-s0l", { x: 72, y: 556, w: 180, h: 32 }, "stats.0.label", { size: 22 }),
    boundText("channel-s1", { x: 280, y: 500, w: 180, h: 56 }, "stats.1.value", { size: 40, weight: 800 }),
    boundText("channel-s1l", { x: 280, y: 556, w: 180, h: 32 }, "stats.1.label", { size: 22 }),
    boundText("channel-s2", { x: 488, y: 500, w: 180, h: 56 }, "stats.2.value", { size: 40, weight: 800 }),
    boundText("channel-s2l", { x: 488, y: 556, w: 180, h: 32 }, "stats.2.label", { size: 22 }),
    photo("channel-photo", { x: 760, y: 72, w: 368, h: 531 }, "rounded"),
  ],
})
