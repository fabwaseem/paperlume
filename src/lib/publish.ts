/**
 * Publishing (Stage 8, Feature 6): a design as a public page with an
 * Open Graph image, and a link-in-bio page from a design.
 *
 * The public page is the share link's `page` mode: the design rides in
 * the address, so the page works from any static hosting with no
 * account. The Open Graph image is rendered in the browser at
 * 1200×630 and downloaded, and the panel hands over the meta tags to
 * paste beside it. Crawlers do not run the app, so a link pasted into
 * a chat shows the app's own card until the page is hosted with those
 * tags — with the user's own server the same page and image can be
 * hosted properly, and the panel says which is which.
 *
 * The link-in-bio page is the `bio` mode: the design's own brand,
 * photo and links (website, email, phone, socials, the call to
 * action) as a simple page of buttons, the shape link-in-bio services
 * charge for, carried in the link like everything else here.
 */

import type { Design } from "./design"
import { creditOptIn, referralCode } from "./referral"
import { shareLink } from "./share"

export type BioLink = { label: string; url: string }

const withScheme = (url: string) => (/^https?:\/\//i.test(url) ? url : `https://${url}`)

/** The links a design carries, in the order a bio page shows them. */
export function bioLinks(design: Design): BioLink[] {
  const c = design.content
  const links: BioLink[] = []
  if (c.qr.url.trim()) links.push({ label: c.qr.label.trim() || "Open link", url: withScheme(c.qr.url.trim()) })
  if (c.contact.website.trim()) links.push({ label: c.contact.website.trim(), url: withScheme(c.contact.website.trim()) })
  if (c.cta.button.trim() && c.contact.website.trim())
    links.push({ label: c.cta.button.trim(), url: withScheme(c.contact.website.trim()) })
  const socials: [string, string, string][] = [
    ["Instagram", c.socials.instagram, "https://instagram.com/"],
    ["LinkedIn", c.socials.linkedin, "https://linkedin.com/in/"],
    ["X", c.socials.x, "https://x.com/"],
    ["GitHub", c.socials.github, "https://github.com/"],
    ["YouTube", c.socials.youtube, "https://youtube.com/@"],
  ]
  for (const [label, handle, base] of socials) {
    const h = handle.trim().replace(/^@/, "")
    if (h) links.push({ label: `${label} · @${h}`, url: /^https?:\/\//i.test(handle.trim()) ? handle.trim() : base + h })
  }
  if (c.contact.email.trim()) links.push({ label: c.contact.email.trim(), url: `mailto:${c.contact.email.trim()}` })
  if (c.contact.phone.trim()) links.push({ label: c.contact.phone.trim(), url: `tel:${c.contact.phone.trim().replace(/[^+\d]/g, "")}` })
  // The same destination twice reads as a mistake on a bio page.
  return links.filter((l, i) => links.findIndex((x) => x.url === l.url) === i)
}

/** The public page link for a design. */
/** The opt-in credit code, or undefined: shared pages carry no credit unless turned on. */
const credit = (by?: string) => (creditOptIn() ? referralCode(by ?? "") : undefined)

export const publicPageLink = (design: Design, by?: string) => shareLink("page", design, by, credit(by))

/** The link-in-bio link for a design. */
export const bioPageLink = (design: Design, by?: string) => shareLink("bio", design, by, credit(by))

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

/**
 * The Open Graph and Twitter meta tags for a published design, to paste
 * into the page that hosts it beside the downloaded OG image.
 */
export function ogMetaTags(design: Design, pageUrl: string, imageUrl: string): string {
  const title = design.name
  const description =
    design.altText?.trim() ||
    [design.content.headline.lead, design.content.headline.accent].filter(Boolean).join(" ") ||
    design.content.lede
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${esc(pageUrl)}">`,
    `<meta property="og:image" content="${esc(imageUrl)}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
    `<meta name="twitter:image" content="${esc(imageUrl)}">`,
  ].join("\n")
}

/**
 * The Open Graph image for a design: the design itself, cover-cropped
 * onto the 1200×630 card every chat and feed expects, on the design's
 * own paper colour. Rendered in the browser; hosting it beside the
 * page is what makes crawlers pick it up.
 */
export async function ogImage(design: Design): Promise<Blob> {
  const { renderDesignFile } = await import("./exporter")
  const png = await renderDesignFile(design, "png", 1200)
  const bmp = await createImageBitmap(png)
  const canvas = document.createElement("canvas")
  canvas.width = 1200
  canvas.height = 630
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Couldn't draw the Open Graph image.")
  ctx.fillStyle = design.style.paper
  ctx.fillRect(0, 0, 1200, 630)
  const scale = Math.max(1200 / bmp.width, 630 / bmp.height)
  const w = bmp.width * scale
  const h = bmp.height * scale
  ctx.drawImage(bmp, (1200 - w) / 2, (630 - h) / 2, w, h)
  bmp.close()
  return new Promise<Blob>((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("Couldn't draw the Open Graph image."))), "image/png"),
  )
}
