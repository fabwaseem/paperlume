import { defineTemplate } from "../../types"
import { Deck } from "./Deck"

export default defineTemplate({
  id: "deck",
  name: "Deck",
  kind: "flyer",
  category: "general",
  tags: ["pitch", "slides", "business", "bold"],
  description: "A colour field holding white cards and numbered pills",
  style: { accent: "#8b7cf6", accent2: "#ff9f1c", paper: "#ffffff", ink: "#0f0f14", headingFont: "space-grotesk", bodyFont: "dm-sans" },
  sections: ["photo", "stats", "statement", "areas", "steps", "cta", "stack", "contact", "socials", "qr"],
  Component: Deck,
})
