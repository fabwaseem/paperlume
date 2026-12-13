import { defineTemplate } from "../../types"
import { Checklist } from "./Checklist"

export default defineTemplate({
  id: "post-checklist",
  name: "Checklist",
  kind: "post",
  category: "general",
  tags: ["checklist", "list", "social", "tips"],
  description: "What you get, ticked off one by one",
  style: { accent: "#16a34a", accent2: "#bbf7d0", paper: "#f7faf5", ink: "#0f1a12", headingFont: "outfit", bodyFont: "outfit" },
  sections: ["photo", "areas", "cta"],
  Component: Checklist,
})
