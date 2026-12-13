import { defineTemplate } from "../../types"
import { Sky } from "./Sky"

export default defineTemplate({
  id: "sky",
  name: "Sky",
  kind: "flyer",
  category: "general",
  tags: ["travel", "outdoor", "bright", "photo"],
  description: "Bright hero, floating cards and a feature grid",
  style: { accent: "#3ea6f2", accent2: "#ffb547", paper: "#ffffff", ink: "#0e1b2b", headingFont: "manrope", bodyFont: "manrope" },
  sections: ["badge", "photo", "stats", "areas", "steps", "statement", "cta", "stack", "contact", "socials", "qr"],
  Component: Sky,
})
