import { defineTemplate } from "../../types"
import { Bento } from "./Bento"

export default defineTemplate({
  id: "bento",
  name: "Bento",
  kind: "flyer",
  category: "general",
  tags: ["portfolio", "services", "grid", "modern"],
  description: "Bold tiles, huge uppercase type, a highlighted word",
  style: { accent: "#ffd600", accent2: "#111214", paper: "#ffffff", ink: "#121212", headingFont: "montserrat", bodyFont: "inter" },
  sections: ["badge", "photo", "stats", "areas", "steps", "cta", "stack", "contact", "socials", "qr"],
  Component: Bento,
})
