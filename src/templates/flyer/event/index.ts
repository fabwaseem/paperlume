import { defineTemplate } from "../../types"
import { Event } from "./Event"

export default defineTemplate({
  id: "event",
  name: "Event",
  kind: "flyer",
  category: "general",
  tags: ["event", "party", "date", "tickets"],
  description: "Workshops, calls and launches: date, time, place and a QR",
  style: { accent: "#ff5a4e", accent2: "#ffd2c2", paper: "#fffaf7", ink: "#1d1210", headingFont: "bricolage", bodyFont: "inter" },
  sections: ["badge", "photo", "event", "areas", "cta", "contact", "socials", "qr"],
  Component: Event,
})
