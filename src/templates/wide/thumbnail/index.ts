import { defineTemplate } from "../../types"
import { Thumbnail } from "./Thumbnail"

export default defineTemplate({
  id: "wide-thumbnail",
  name: "Thumbnail",
  kind: "wide",
  description: "YouTube thumbnails and title slides: loud type and a photo",
  style: { accent: "#cfff1a", accent2: "#ff5a4e", paper: "#ffffff", ink: "#0e0f12", headingFont: "archivo", bodyFont: "inter" },
  sections: ["badge", "photo"],
  Component: Thumbnail,
})
