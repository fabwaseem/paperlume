import { defineTemplate } from "../../types"
import { Midnight } from "./Midnight"

export default defineTemplate({
  id: "midnight",
  name: "Midnight",
  kind: "flyer",
  category: "general",
  tags: ["dark", "night", "event", "bold"],
  description: "Dark editorial: a serif headline, one warm accent, hairline rules",
  style: {
    accent: "#ff7a4d",
    accent2: "#d8ccb6",
    paper: "#f2ece2",
    ink: "#161513",
    headingFont: "fraunces",
    bodyFont: "inter",
    shadows: false,
  },
  sections: ["badge", "photo", "stats", "areas", "cta", "contact", "socials", "qr"],
  Component: Midnight,
})
