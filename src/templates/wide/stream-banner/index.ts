import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape } from "../../tree"

/** Stream Banner: a wide dark banner for a live stream, headline and numbers left, photo right. */
export default defineTemplate({
  id: "stream-banner",
  name: "Stream Banner",
  kind: "wide",
  description: "A wide dark banner for a live stream, with the headline, the live numbers and a photo",
  style: { accent: "#e11d48", accent2: "#fda4af", paper: "#0f172a", ink: "#f8fafb", headingFont: "unbounded", bodyFont: "dm-sans" },
  sections: ["photo", "badge", "stats", "cta", "contact"],
  category: "creator",
  tags: ["stream", "banner", "gaming", "live", "youtube"],
  addedAt: "2026-12-13",
  formats: ["youtube", "slide"],
  sampleContent: {
    brand: { name: "Wasi Gaming", role: "PC gaming, live from Lahore", logo: "" },
    headline: { lead: "GTA 6, live,", accent: "all day, every day." },
    lede: "FPS tests, fan builds and chat games on Wasi Gaming, streaming around the clock.",
    badge: "Live now",
    stats: [
      { value: "24/7", label: "live stream" },
      { value: "30 FPS", label: "the mission" },
      { value: "Live", label: "chat games" },
    ],
    cta: { title: "Watch live", body: "Join the chat and test your build.", button: "Watch live" },
    contact: { website: "youtube.com/@wasigaming", email: "", phone: "+92 300 5566778" },
  },
  tree: [
    shape("stream-banner-bg", { x: 0, y: 0, w: 1200, h: 675 }, "rect", { fill: "var(--paper)" }),
    boundText("stream-banner-badge", { x: 64, y: 56, w: 400, h: 36 }, "badge", { size: 24, weight: 800, tracking: 0.15, color: "var(--accent-2)" }),
    boundText("stream-banner-brand", { x: 64, y: 100, w: 600, h: 36 }, "brand.name", { size: 28, weight: 800, color: "#ffffff" }),
    boundText("stream-banner-lead", { x: 64, y: 150, w: 660, h: 80 }, "headline.lead", { size: 56, weight: 800, color: "#ffffff" }),
    boundText("stream-banner-accent", { x: 64, y: 230, w: 660, h: 80 }, "headline.accent", { size: 56, weight: 800, color: "var(--accent-2)" }),
    boundText("stream-banner-lede", { x: 64, y: 326, w: 640, h: 72 }, "lede", { size: 24, color: "#ffffff" }),
    boundText("stream-banner-st0", { x: 64, y: 420, w: 160, h: 56 }, "stats.0.value", { size: 40, weight: 800, color: "var(--accent-2)" }),
    boundText("stream-banner-st0l", { x: 64, y: 476, w: 160, h: 32 }, "stats.0.label", { size: 22, color: "#ffffff" }),
    boundText("stream-banner-st1", { x: 240, y: 420, w: 160, h: 56 }, "stats.1.value", { size: 40, weight: 800, color: "var(--accent-2)" }),
    boundText("stream-banner-st1l", { x: 240, y: 476, w: 160, h: 32 }, "stats.1.label", { size: 22, color: "#ffffff" }),
    boundText("stream-banner-st2", { x: 416, y: 420, w: 160, h: 56 }, "stats.2.value", { size: 40, weight: 800, color: "var(--accent-2)" }),
    boundText("stream-banner-st2l", { x: 416, y: 476, w: 160, h: 32 }, "stats.2.label", { size: 22, color: "#ffffff" }),
    photo("stream-banner-photo", { x: 760, y: 56, w: 376, h: 563 }, "rounded"),
    pin(shape("stream-banner-cta-bg", { x: 64, y: 540, w: 260, h: 64 }, "rect", { fill: "var(--accent)", radius: 32 }), { left: true, bottom: true }),
    pin(boundText("stream-banner-cta", { x: 64, y: 556, w: 260, h: 36 }, "cta.button", { size: 26, weight: 700, color: "var(--on-accent)", align: "center" }), {
      left: true,
      bottom: true,
    }),
    pin(boundText("stream-banner-web", { x: 360, y: 556, w: 360, h: 36 }, "contact.website", { size: 24, color: "#ffffff" }), { left: true, bottom: true }),
  ],
})
