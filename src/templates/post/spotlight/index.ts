import { defineTemplate } from "../../types"
import { Spotlight } from "./Spotlight"

export default defineTemplate({
  id: "post-spotlight",
  name: "Spotlight",
  kind: "post",
  description: "Dark card: headline, photo and four services",
  style: { accent: "#cfff1a", accent2: "#111214", paper: "#ffffff", ink: "#111214", headingFont: "urbanist", bodyFont: "urbanist" },
  sections: ["photo", "areas", "cta", "contact"],
  Component: Spotlight,
})
