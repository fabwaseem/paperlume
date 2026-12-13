import { defineTemplate } from "../../types"
import { boundText, photo, pin, shape, text } from "../../tree"

/** Party Invite: a centred birthday story with an arched portrait. */
export default defineTemplate({
  id: "party",
  name: "Party Invite",
  kind: "story",
  description: "A centred birthday invite story, portrait in an arch",
  style: { accent: "#e11d74", accent2: "#fbcfe8", paper: "#fff6fa", ink: "#1f0d16", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["photo", "event", "cta", "contact"],
  category: "events",
  tags: ["events", "birthday", "party", "invite", "celebration"],
  addedAt: "2026-12-13",
  sampleContent: {
    brand: { name: "Ayesha", role: "Birthday girl", logo: "" },
    headline: { lead: "Ayesha turns", accent: "twenty-five!" },
    event: { title: "Ayesha's birthday", date: "Saturday, 20 December", time: "7 pm onwards", place: "The Garden House, Lahore" },
    cta: { title: "RSVP", body: "Let us know by the 15th.", button: "RSVP" },
    contact: { website: "", email: "", phone: "+92 300 9998888" },
  },
  tree: [
    text("party-badge", { x: 72, y: 300, w: 1056, h: 44 }, "YOU'RE INVITED", { size: 28, weight: 800, tracking: 0.2, color: "var(--accent)", align: "center" }),
    boundText("party-lead", { x: 72, y: 380, w: 1056, h: 150 }, "headline.lead", { size: 120, weight: 800, align: "center" }),
    boundText("party-accent", { x: 72, y: 530, w: 1056, h: 150 }, "headline.accent", { size: 120, weight: 800, color: "var(--accent)", align: "center" }),
    photo("party-photo", { x: 200, y: 720, w: 800, h: 640 }, "arch"),
    boundText("party-date", { x: 72, y: 1420, w: 1056, h: 44 }, "event.date", { size: 32, align: "center" }),
    boundText("party-time", { x: 72, y: 1470, w: 1056, h: 44 }, "event.time", { size: 32, align: "center" }),
    boundText("party-place", { x: 72, y: 1520, w: 1056, h: 44 }, "event.place", { size: 32, align: "center" }),
    pin(shape("party-cta-bg", { x: 400, y: 1960, w: 400, h: 90 }, "rect", { fill: "var(--accent)", radius: 45 }), { hCenter: true, bottom: true }),
    pin(boundText("party-cta", { x: 400, y: 1982, w: 400, h: 48 }, "cta.button", { size: 34, weight: 700, color: "var(--on-accent)", align: "center" }), {
      hCenter: true,
      bottom: true,
    }),
    pin(boundText("party-phone", { x: 72, y: 2070, w: 1056, h: 40 }, "contact.phone", { size: 26, align: "center" }), { hCenter: true, bottom: true }),
  ],
})
