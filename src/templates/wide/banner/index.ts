import { defineTemplate } from "../../types"
import { Banner } from "./Banner"

export default defineTemplate({
  id: "wide-banner",
  name: "Profile banner",
  kind: "wide",
  category: "general",
  tags: ["banner", "header", "cover", "youtube"],
  description: "LinkedIn and X headers, link previews: headline, services, portrait",
  style: { accent: "#3ea6f2", accent2: "#ffb547", paper: "#f6fafe", ink: "#0d1b2a", headingFont: "manrope", bodyFont: "manrope" },
  sections: ["photo", "areas", "contact", "socials"],
  Component: Banner,
})
