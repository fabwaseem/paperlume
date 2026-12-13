import { defineTemplate } from "../../types"
import { Minimal } from "./Minimal"

export default defineTemplate({
  id: "minimal",
  name: "Minimal",
  kind: "flyer",
  category: "general",
  tags: ["simple", "clean", "text", "minimal"],
  description: "Swiss-style type, hairline rules, no boxes",
  style: { accent: "#2563eb", accent2: "#93c5fd", paper: "#f7f7f4", ink: "#0b0b0c", headingFont: "inter", bodyFont: "inter" },
  sections: ["badge", "areas", "stats", "cta", "contact", "socials", "qr"],
  Component: Minimal,
})
