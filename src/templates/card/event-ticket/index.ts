import { defineTemplate } from "../../types"
import { boundText, pin, qr, shape } from "../../tree"

/**
 * Event Ticket: 210 × 90 mm landscape with a tear-off stub, made to
 * be bulk-filled from a guest list. The event and attendee on the
 * main part; the seat, date and QR code on the stub. Laid out at
 * 1200 × 514.
 */
export default defineTemplate({
  id: "event-ticket",
  name: "Event Ticket",
  kind: "card",
  format: "event-ticket",
  formats: ["event-ticket"],
  description: "A tear-off event ticket with seat and QR entry, ready for a guest-list spreadsheet",
  style: { accent: "#7c2d12", accent2: "#ffedd5", paper: "#fffbf5", ink: "#1c1005", headingFont: "fraunces", bodyFont: "inter" },
  sections: ["badge", "event", "greeting", "qr"],
  category: "bulk",
  tags: ["ticket", "event ticket", "stub", "entry", "guest list", "bulk", "print"],
  addedAt: "2026-12-14",
  bulk: {
    fields: [
      { path: "event.title", label: "Event", sample: "Lahore Design Night" },
      { path: "greeting.title", label: "Attendee", sample: "Ayesha Khan" },
      { path: "event.date", label: "Date", sample: "Saturday, 14 March 2027" },
      { path: "event.time", label: "Time", sample: "Doors 6:30 pm" },
      { path: "event.place", label: "Place", sample: "The Garden Pavilion, Lahore" },
      { path: "badge", label: "Seat", sample: "Row C · Seat 12" },
      { path: "qr.url", label: "QR link", sample: "https://example.com/tickets/ayesha" },
    ],
  },
  sampleContent: {
    brand: { name: "Northline Events", role: "", logo: "" },
    badge: "Row C · Seat 12",
    greeting: { title: "Ayesha Khan", subtitle: "Attendee" },
    event: { title: "Lahore Design Night", date: "Saturday, 14 March 2027", time: "Doors 6:30 pm", place: "The Garden Pavilion, Lahore" },
    qr: { url: "https://example.com/tickets/ayesha", label: "Scan at the door" },
  },
  tree: [
    pin(shape("ticket-band", { x: 0, y: 0, w: 28, h: 514 }, "rect", { fill: "var(--accent)" }), { left: true, top: true, bottom: true }),
    boundText("ticket-brand", { x: 84, y: 48, w: 700, h: 34 }, "brand.name", { size: 24, weight: 800, tracking: 0.14, color: "var(--accent)" }),
    boundText("ticket-event", { x: 84, y: 96, w: 760, h: 84 }, "event.title", { size: 58, weight: 700, leading: 1.05 }),
    boundText("ticket-attendee", { x: 84, y: 216, w: 760, h: 52 }, "greeting.title", { size: 40, weight: 700 }),
    boundText("ticket-when", { x: 84, y: 330, w: 760, h: 40 }, "event.date", { size: 30 }),
    boundText("ticket-time-place", { x: 84, y: 380, w: 760, h: 40 }, "event.place", { size: 28 }),
    boundText("ticket-time", { x: 84, y: 428, w: 760, h: 36 }, "event.time", { size: 26, color: "var(--accent)" }),
    pin(shape("ticket-perf", { x: 892, y: 24, w: 3, h: 466 }, "rect", { fill: "var(--accent)" }), { right: true, top: true, bottom: true }),
    pin(boundText("ticket-seat", { x: 928, y: 48, w: 220, h: 76 }, "badge", { size: 30, weight: 800, align: "center", leading: 1.2, color: "var(--accent)" }), { right: true }),
    pin(qr("ticket-qr", { x: 958, y: 160, w: 160, h: 160 }), { right: true }),
    pin(boundText("ticket-qr-label", { x: 908, y: 336, w: 260, h: 32 }, "qr.label", { size: 20, align: "center" }), { right: true }),
    pin(boundText("ticket-stub-date", { x: 908, y: 420, w: 260, h: 56 }, "event.date", { size: 20, align: "center", leading: 1.3 }), { right: true, bottom: true }),
  ],
})
