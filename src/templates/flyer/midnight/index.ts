import { defineTemplate } from "../../types"
import { Midnight } from "./Midnight"

export default defineTemplate({
  id: "midnight",
  name: "Midnight",
  kind: "flyer",
  description: "Dark with a luminous gradient and a ringed portrait",
  style: { accent: "#a78bfa", accent2: "#22d3ee", paper: "#ffffff", ink: "#0b0b14", headingFont: "sora", bodyFont: "inter" },
  sections: ["badge", "photo", "stats", "areas", "cta", "contact", "socials", "qr"],
  Component: Midnight,
})
