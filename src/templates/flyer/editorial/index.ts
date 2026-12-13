import { defineTemplate } from "../../types"
import { Editorial } from "./Editorial"

export default defineTemplate({
  id: "editorial",
  name: "Editorial",
  kind: "flyer",
  category: "general",
  tags: ["portfolio", "services", "business", "about"],
  description: "Calm and light, one accent, an arched portrait",
  style: { accent: "#65a30d", accent2: "#bef264", paper: "#ffffff", ink: "#0d0f12", headingFont: "urbanist", bodyFont: "urbanist", texture: "dots" },
  sections: ["badge", "greeting", "photo", "areas", "statement", "steps", "cta", "stack", "contact", "socials", "qr"],
  Component: Editorial,
})
