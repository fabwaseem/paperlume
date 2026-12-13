import { defineTemplate } from "../../types"
import { Services } from "./Services"

export default defineTemplate({
  id: "story-services",
  name: "Service cards",
  kind: "story",
  category: "general",
  tags: ["story", "services", "list"],
  description: "Four big service cards and a swipe-up",
  style: { accent: "#ff7a1a", accent2: "#ffe2cc", paper: "#fff8f2", ink: "#1f130a", headingFont: "unbounded", bodyFont: "dm-sans", headingWeight: 700 },
  sections: ["areas", "cta", "contact"],
  Component: Services,
})
