import { defineTemplate } from "../../types"
import { Blank } from "./Blank"

export default defineTemplate({
  id: "blank",
  name: "Blank page",
  kind: "flyer",
  category: "general",
  tags: ["blank", "empty", "start"],
  description: "Start from nothing and add your own elements",
  style: { accent: "#65a30d", accent2: "#bef264", paper: "#f3f3f1", ink: "#0d0f12", headingFont: "urbanist", bodyFont: "urbanist" },
  sections: [],
  Component: Blank,
})
