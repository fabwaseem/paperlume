import { defineTemplate } from "../../types"
import { Lavender } from "./Lavender"

export default defineTemplate({
  id: "soft",
  name: "Soft gradient",
  kind: "flyer",
  category: "general",
  tags: ["soft", "wellness", "calm", "gradient"],
  description: "Airy landing-page look with floating number cards",
  style: { accent: "#7c5cfc", accent2: "#c4b5fd", paper: "#ffffff", ink: "#15131f", headingFont: "jakarta", bodyFont: "jakarta", texture: "dots" },
  sections: ["badge", "photo", "stats", "stack", "areas", "steps", "cta", "contact", "socials", "qr"],
  Component: Lavender,
})
