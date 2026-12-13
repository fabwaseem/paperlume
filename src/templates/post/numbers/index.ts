import { defineTemplate } from "../../types"
import { Numbers } from "./Numbers"

export default defineTemplate({
  id: "post-numbers",
  name: "Big numbers",
  kind: "post",
  category: "general",
  tags: ["stats", "numbers", "social", "results"],
  description: "One huge figure, two more and a closing line",
  style: { accent: "#ffd600", accent2: "#111214", paper: "#ffffff", ink: "#111214", headingFont: "archivo", bodyFont: "inter" },
  sections: ["stats", "statement", "contact"],
  Component: Numbers,
})
