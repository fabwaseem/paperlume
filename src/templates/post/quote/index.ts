import { defineTemplate } from "../../types"
import { Quote } from "./Quote"

export default defineTemplate({
  id: "post-quote",
  name: "Statement",
  kind: "post",
  category: "general",
  tags: ["quote", "social", "typography"],
  description: "One strong line with the author underneath",
  style: { accent: "#ff5a4e", accent2: "#ffd2c2", paper: "#fff8f5", ink: "#1d1210", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "photo", "contact"],
  Component: Quote,
})
