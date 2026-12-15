# Paperlume roadmap

This roadmap orders everything in [feature-research.md](feature-research.md), a catalogue of 641 features drawn from Canva, Adobe Express, Figma, Kittl, Polotno, Penpot, Photopea, Pixlr and others, into stages. The stages are ordered by three rules:

1. **Foundations before features.** The current model (template slots plus content fields) can't hold free-form elements, pages or animation. That has to change first, or every feature built before it gets rebuilt.
2. **Local-first before backend.** Paperlume's edge is that it's instant, private, offline and needs no account. Everything that can run in the browser ships before anything that needs a server.
3. **Daily value before reach.** Make one person's design faster and better, then help them make many designs, then share and publish them, then work with a team, then build a business on top.

Each stage ends with a release that people can use. Effort sizes match the catalogue: S is a couple of days, M about a week, L several weeks, XL a quarter.

---

## Done so far (v0.1 – v0.3)

- **Templates and sizes:** 16 templates in 4 kinds. 23 size presets plus custom sizes. Each layout has a range of shapes it works in, letterboxes outside that range, and scales content down to fit.
- **Editing:** click to edit text on the canvas, a floating toolbar, a per-element style popover, copy and paste style, and hiding elements.
- **Global style:** palettes, palette from a photo, 35 Google fonts and pairings, backgrounds, texture, glow, roundness and squircle corners.
- **Photo and content:** photo focal point, zoom, filters and shapes; structured content (services, stats, steps, contacts, socials, QR, event details).
- **Export:** PNG, JPG, WebP, SVG and PDF with bleed and crop marks; a vector PDF through print; all sizes as a ZIP; share and copy.
- **App:** a local designs list, JSON import and export, undo and redo, installable PWA that works offline, phone layout, light and dark themes, animated dialogs.

---

## Stage 1: Solid ground (v0.4)

*Goal: nothing is ever lost, and the app is fast and accessible at any size. No new concepts, only trust.*

| Feature | Why now | Effort |
|---|---|---|
| **Move storage from localStorage to IndexedDB/OPFS** (done 2026-12-12) | localStorage tops out around 5 MB, so a few photos fill it | M |
| **Ask the browser for persistent storage, and show how much is used** (done 2026-12-12) | Keeps the browser from clearing designs | S |
| **Version history per design (snapshots, restore, name a version)** (done 2026-12-12) | A safety net for everything that comes after | M |
| **Full backup and restore (all designs and assets as one file)** (done 2026-12-12) | Moving to another device without an account | S |
| **Autosave state, crash recovery, and a check when two tabs edit the same design** (done 2026-12-12) | Prevents silent overwrites | S |
| **Preflight before export: low-DPI photos, text near the edge, missing bleed, empty fields** (done 2026-12-12) | Catches print mistakes before they're paid for | M |
| **Contrast checker for text against its background, plus alt text for exports** (done 2026-12-12) | Accessibility from the start | S |
| **Keyboard-only editing, focus order, screen-reader labels, reduced motion everywhere** (done 2026-12-12) | Required for a WCAG 2.2 AA pass | M |
| **Error boundary with a "copy debug info" report; optional, privacy-safe crash reporting** (done 2026-12-12) | Bugs can be fixed | S |
| **Performance budget: virtualised template list, thumbnails rendered in a worker, cached fonts** (done 2026-12-12) | Stays fast with 100+ templates | M |
| **Visual regression tests: every template at every size, rendered and compared** (done 2026-12-12) | Stage 2 rewrites the core, so this has to exist first | M |

**Done when** a design with 20 photos survives a browser restart, every template passes the visual tests, and an axe audit shows no serious issues.

---

## Stage 2: A real canvas (v0.5)

*Goal: go beyond filling in templates. This is the biggest single change, and most of the catalogue depends on it.*

**Document model.** (done 2026-12-12) A template becomes a tree of elements (text, image, shape, icon, group, frame), each with a position, size, rotation and style. Today's templates convert into these trees. Content fields become bindings, so the content panel, bulk creation and AI copy keep working.

| Feature | Effort |
|---|---|
| Free-form layer mode: move, resize and rotate any element, with snapping and smart guides (done 2026-12-12) | XL |
| Layers panel: rename, reorder, hide, lock, search (done 2026-12-12) | M |
| Multi-select (shift-click and marquee), group and ungroup, align and distribute (done 2026-12-12) | M |
| Add elements: text box, shapes, lines and arrows, icons (Lucide/Phosphor), emoji, QR, dividers (done 2026-12-12) | L |
| Nudge with the arrow keys, duplicate, flip, z-order shortcuts, a context menu (done 2026-12-13) | S |
| Rulers, guides, a pixel grid, a safe-zone overlay per platform (Instagram, TikTok and YouTube UI) (done 2026-12-13) | M |
| Crop on the canvas, image frames and masks, swap an image by dropping a new one on it (done 2026-12-13) | M |
| Element blend modes, gradients, borders, effects (shadow, blur, outline, glass) (done 2026-12-13) | M |
| Responsive constraints (pin to edges, scale with the page) so free-form designs still resize (done 2026-12-13) | L |
| Selection and editing with touch gestures on phones: pinch, two-finger rotate, long-press menu (done 2026-12-13) | M |

**Done when** every existing template opens unchanged in the new model, and you can build a flyer from a blank page.

---

## Stage 3: Type, image and brand craft (v0.6)

*Goal: designs look as if a designer made them.*

**Text**
- Curved text along a path, outlined text, a 3D/extrude effect, gradient fill, text masked with an image. (done 2026-12-13)
- Upload your own fonts (stored locally), the full Google Fonts library, variable font axes, OpenType features (ligatures, small caps, tabular numbers). (done 2026-12-13)
- Auto-fit text into its box, balanced line breaks, hyphenation control, bulleted and numbered lists. (done 2026-12-13)
- Text styles (H1, H2, body, caption) shared across a design. (done 2026-12-13)

**Images**
- Background removal in the browser (WebGPU, ONNX model, no server). (done 2026-12-13)
- Adjustments: curves, levels, HSL, white balance, vignette, sharpen and blur; LUT and preset filters; duotone. (done 2026-12-13)
- Shadows and outlines that follow a cutout, an object eraser, upscaling (local model). (done 2026-12-13)
- Stock photo search through the Unsplash and Pexels APIs (free with attribution). (done 2026-12-13)
- An asset library: uploads, recently used, favourites, folders. (done 2026-12-13)

**Brand kit**
- Multiple brand kits: logos, colours, fonts, voice notes, handles and contact details. (done 2026-12-13)
- "Apply my brand" to any template in one click; a brand lock that keeps off-brand colours and fonts out. (done 2026-12-13)
- Colour tools: harmonies, contrast-safe pairs, eyedropper, palette import (ASE, CSS, Coolors URL). (done 2026-12-13)

**Done when** a user can drop in a logo and get an on-brand result from any template without touching the style panel.

---

## Stage 4: More to start from (v0.7)

*Goal: a template for every common job, and designs that adapt.*

| Feature | Effort |
|---|---|
| Template system v2: templates written as element trees, with categories, tags, search, a "new" badge, favourites (done 2026-12-13) | M |
| Grow from 16 to 150+ templates across industry packs: restaurant, real estate, fitness, events, education, retail, SaaS, creator, wedding, nonprofit (done 2026-12-13: 164 templates in all) | XL, ongoing |
| New kinds: business card, A4/Letter poster, menu, certificate, invitation, LinkedIn banner, Pinterest pin, email header, presentation slide, logo, sticker sheet (done 2026-12-13) | L |
| Magic resize v2: one design, many sizes, linked, with per-size overrides that survive edits (done 2026-12-13) | L |
| Multi-page designs: carousels (with a seamless panorama across pages), double-sided print, multi-page PDF (done 2026-12-13) | L |
| Label, card and sticker sheets (N-up imposition onto A4/Letter with cut marks) (done 2026-12-13) | M |
| Save your own design as a template, a local "My templates" shelf, start from a blank page (done 2026-12-13) | S |
| Seasonal and dated packs (holidays, sales, back to school) with a "this month" shelf (done 2026-12-13: 16 seasonal templates covering the year) | M |

---

## Stage 5: Smart help (v0.8)

*Goal: AI that saves real time, run so the user stays in control of cost and privacy.*

**Runs in the browser, free:** background removal (stage 3), upscaling, smart crop to faces, colour palette from a photo (done), auto-layout suggestions, spell check. (done 2026-12-13: auto-layout suggestions and spell check)

**Uses the user's own API key, or a hosted credit plan from stage 9:** (done 2026-12-13: provider interface and settings in the Smart help panel; the demo provider runs free, no key)
- Write and rewrite: headlines, captions, calls to action, tone shift, shorten or expand, brand voice from the brand kit. (done 2026-12-13)
- Translate a design into many languages, with a side-by-side check for text that overflows. (done 2026-12-13)
- Text to design: describe a flyer and get a filled template with content, palette and fonts. (done 2026-12-13)
- Generate images, fill or expand a photo with AI, replace an object, restyle a photo. (done 2026-12-13)
- A design review assistant: "make this more readable", contrast and hierarchy tips, a score before export. (done 2026-12-13)
- Alt text generated from the image; hashtags and a caption for social posts. (done 2026-12-13)

**Rules:** every AI action can be undone, shows its cost before it runs, never sends a design to a server without a clear notice, and labels AI-generated images in the export metadata (C2PA where possible).

---

## Stage 6: Make many at once (v0.9)

*Goal: one design becomes hundreds of variations.*

| Feature | Effort |
|---|---|
| Bulk create from CSV, XLSX or Google Sheets: map columns to fields, preview every row, export a ZIP or one PDF (done 2026-12-14) | L |
| Images by URL or filename in the sheet; a QR code per row; fit long text automatically (done 2026-12-14) | M |
| Variables in text (`{name}`, `{date}`) and conditional sections (done 2026-12-14) | M |
| Certificates, name badges, price tags and event tickets as first-class bulk templates (done 2026-12-14) | M |
| Batch export: all designs, all sizes, chosen formats, a naming pattern (done 2026-12-14) | S |
| A/B variants: duplicate with a different headline, palette or photo, compared side by side (done 2026-12-14) | S |

**Stage 6 complete (2026-12-14).**

---

## Stage 7: Motion (v1.0)

*Goal: posts and stories that move. Here Paperlume stops being "only print".*

- Animate elements on enter (fade, rise, pop, typewriter, wipe) and pages as a whole, with presets and timing. (done 2026-12-14)
- A timeline for multi-page stories, adjustable page duration, transitions. (done 2026-12-14)
- Export as MP4 (WebCodecs), GIF, WebM, and APNG/animated WebP, all in the browser. (done 2026-12-14)
- Video as an element: trim, mute, loop, cover a frame. Background music from a licence-free library, with a beat-synced cut. (done 2026-12-14; the library is built-in generated loops, see the progress log)
- Animated stickers (Lottie), a live preview on a phone mockup. (done 2026-12-14)

**Done when** a 15-second animated story exports as MP4 in the browser in under 30 seconds on a mid-range laptop.

---

## Stage 8: Accounts, sync and sharing (v1.1)

*Goal: the first stage that needs a server. It's optional: local-only stays free and works fully.*

| Feature | Effort |
|---|---|
| Optional account (passkey or magic link); designs sync with a local-first engine (CRDT, e.g. Yjs or Automerge) (done 2026-12-14; provider interface with a built-in demo and the client for the user's own server — real sign-in and cross-device sync await that server, see the progress log) | XL |
| Share a view-only link, a link to a template ("make a copy"), an embed code for websites (done 2026-12-14; the design rides in the link itself, so links work with no server) | M |
| Comments and @mentions on the canvas, a simple approve or request-changes flow (done 2026-12-14; threads sync through the account when signed in, local otherwise) | L |
| Real-time co-editing with cursors and presence (done 2026-12-14; the demo room co-edits across tabs in this browser, other devices await the user's server relay) | L |
| Folders, tags, starred items and search across all designs; trash with 30-day restore (done 2026-12-14) | M |
| Publish a design as a public page with an Open Graph image; a link-in-bio page from a design (done 2026-12-14; the OG card needs the tags hosted beside the image, which the panel hands over, or the user's own server) | M |
| Print-ready download links for printers; send to Google Drive, Dropbox or OneDrive (done 2026-12-14; cloud sending uses the user's own token per service, kept in the browser) | M |

---

## Stage 9: Publishing and a business (v1.2)

*Goal: Paperlume pays for itself without taking away anything already free.*

**Publish**
- Schedule and post to Instagram, Facebook, LinkedIn, X, Pinterest, TikTok and Threads, with a content calendar and the best posting times (done 2026-12-14; the queue and calendar run in the browser, real posting uses the person's own platform tokens, hosted scheduling awaits a server)
- Platform previews (feed, grid, story with its interface overlay) before posting (done 2026-12-14)

**Print**
- Order prints in the app (flyers, cards, posters, stickers) through a print-on-demand partner API, with a preflight check and a price quote (done 2026-12-14; demo partner prices and records locally, real orders use the person's own partner account)
- Product mockups: a design on a t-shirt, mug, sign or phone, exported for shops (done 2026-12-14)

**Business model**
- Free: everything that runs locally, unlimited designs and exports, no watermark (done 2026-12-14; held by a test that no local feature is ever gated)
- Pro: sync, sharing, brand kits beyond one, premium template packs, hosted AI credits, scheduling (done 2026-12-14 as plan definitions, flags and upgrade prompts; hosted services and payments await the user's server and payment provider, and local brand kits stay free)
- Teams: shared brand kits and templates, roles, approvals, invoices (done 2026-12-14 as local scaffolding: members, roles, seat pricing and invoices; shared sync awaits a server)
- A template marketplace with revenue share for designers, after the template format settles in stage 4 (done 2026-12-14; catalogue, 70% designer share and listing work locally, real sales and payouts await a server and payments)

**Growth**
- Onboarding that asks what you're making and opens the right template with your name filled in (done 2026-12-14)
- "Made with Paperlume" as an opt-in link on shared pages; referral credits (done 2026-12-15; off by default, attribution and balances local until a server and payments are connected)
- A public gallery of templates and SEO pages, one per use case ("free gym flyer maker") (done 2026-12-15; 12 use cases, static pages with their own titles, in the sitemap)
- The app available in 10+ languages, with templates localised for each region (done 2026-12-15; 11 languages for the studio chrome, right-to-left for Arabic and Urdu, localised starter words; deeper panel copy falls back to English until translated)

---

## Stage 10: Platform and teams (v2.0)

*Goal: other people build on Paperlume, and organisations adopt it.*

**Platform**
- A plugin API: add elements, panels and exporters, in a sandboxed iframe (done 2026-12-15; three sample plugins ship, your own install from a manifest and HTML kept in this browser, a hosted directory awaits a server)
- A public REST API that fills a template and returns an image, headless rendering with the same engine (done 2026-12-15; keys, catalogue and render contract live, the playground renders in the browser, server rendering awaits a render worker)
- An MCP server so AI agents can create designs (done 2026-12-15; five tools over Streamable HTTP plus a stdio bridge, console in the Platform tab, server rendering awaits a render worker)
- Webhooks and Zapier/Make integrations (done 2026-12-15; signed deliveries for saved, exported and posted events, delivery log in the panel)
- An embeddable editor SDK for other apps (done 2026-12-15; one script tag, origin-checked messages both ways, live demo in the panel)

**Teams and enterprise**
- Workspaces, roles and permissions (done 2026-12-15; four roles, twelve permissions, the matrix readable in the panel, enforcement across the platform sections)
- SSO (SAML/OIDC) (done 2026-12-15; configuration, PKCE sign-in start, SP metadata and response parsing in the browser, token verification awaits a server)
- Audit logs (done 2026-12-15; security-relevant actions recorded as they happen, filter, search, CSV and JSON export, gated by permission)
- Brand governance: locked templates with editable regions (done 2026-12-15; per-template policies enforced in the store, reverted edits named)
- Usage analytics (done 2026-12-15; day-bucketed counters in this browser, opt-out switch, top templates and formats)
- Data residency and retention controls (done 2026-12-15; local-only by default, region choice for hosting, retention applied to trash, versions, audit and deliveries)

**Trust and safety**
- Content reporting on public pages, and a takedown flow (done 2026-12-15; report and takedown forms in public page footers, moderation queue, unpublishing honoured by the public view)
- Abuse limits on AI and publishing (done 2026-12-15; generous daily ceilings set by admins, refusals name the numbers and the reset)
- Licence tracking for every asset
- GDPR export and deletion
- Terms for the marketplace

---

## Where the rest of the catalogue goes

Every item in [feature-research.md](feature-research.md) belongs to the stage of its category, unless a stage above names it earlier:

| Catalogue section | Stage |
|---|---|
| 1 Editor and canvas | 2 (core), with polish items through 3 |
| 2 Elements and assets | 2 (shapes, icons), 3 (stock, library), 7 (animated stickers) |
| 3 Text and typography | 3 |
| 4 Images and photo editing | 3, with AI parts in 5 |
| 5 Colour and brand | 3 |
| 6 Templates and content | 4, and ongoing |
| 7 AI features | 5 |
| 8 Layout and resize | 2 (constraints), 4 (magic resize) |
| 9 Pages and documents | 4 |
| 10 Animation and video | 7 |
| 11 Export and print | 1 (preflight), 6 (batch), 9 (print ordering) |
| 12 Sharing and publishing | 8 (links, pages), 9 (social) |
| 13 Collaboration | 8 |
| 14 Organisation and storage | 1 (local), 8 (cloud) |
| 15 Mobile and PWA | 1 (basics), 2 (touch editing); native wrappers after 8 |
| 16 Accessibility | 1, then checked at every stage |
| 17 Performance | 1, then a budget held at every stage |
| 18 Platform, API and plugins | 10 |
| 19 Data-driven and bulk creation | 6 |
| 20 Monetisation and business | 9 |
| 21 Growth and onboarding | 4 (onboarding), 9 (growth loops) |
| 22 Admin, teams and enterprise | 10 |
| 23 Trust, safety and legal | starts in 8, completed in 10 |
| 24 Quality of life and niche ideas | taken in small batches alongside each stage |

## What would change the order

- **Users mostly make social posts:** pull motion (stage 7) ahead of bulk creation (stage 6).
- **Users are print-heavy businesses:** pull preflight polish, sheets and print ordering forward.
- **An AI provider offers a free tier:** stage 5 can run in parallel with stage 4.
- **The rewrite in stage 2 is too large to ship at once:** ship free-form "extra elements" layered on top of today's templates first, then migrate the templates.
