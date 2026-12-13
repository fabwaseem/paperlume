import { defineTemplate } from "../../types"
import { Intro } from "./Intro"

export default defineTemplate({
  id: "story-intro",
  name: "Intro story",
  kind: "story",
  category: "general",
  tags: ["story", "intro", "welcome", "about"],
  description: "Full-bleed photo, big headline, swipe-up line",
  style: { accent: "#cfff1a", accent2: "#ffffff", paper: "#ffffff", ink: "#0b0c0f", headingFont: "bricolage", bodyFont: "inter" },
  sections: ["photo", "badge", "areas", "cta", "contact"],
  Component: Intro,
})
