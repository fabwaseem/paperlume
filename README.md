# Paperlume

Flyers, social posts, stories and banners that look designed. Pick a template, click any text on the design to type and restyle it, and export it at any size. Paperlume runs in the browser, saves your work locally, works offline and needs no account.

**Live demo: [paperlume.vercel.app](https://paperlume.vercel.app)**

## Features

- **160+ templates** across flyers and posters, social posts, stories, banners and covers, and cards and invites (business cards, invitations, certificates, labels, name badges, price tags, event tickets, sticker sheets). Packs cover restaurants, real estate, fitness, events, education, retail, weddings, nonprofits and a dated seasonal shelf.
- **Click-to-edit canvas.** Type straight onto the design, with a floating toolbar, per-element styles, layers, multi-select, snapping and guides, rulers, crop and masks, and a free-form mode for building from a blank page.
- **Style controls.** Palettes (including from a photo), Google Fonts and pairings, your own fonts, text effects, brand kits with logos and colours.
- **Many sizes from one design.** Presets for print and every common social format plus custom sizes, multi-page designs and carousels.
- **Export.** PNG, JPG, WebP, SVG and PDF with bleed and crop marks, a vector PDF through print, all sizes as a ZIP, and animated MP4, WebM, GIF, APNG and WebP for motion designs.
- **Bulk creation.** Fill a design from a CSV or spreadsheet, preview every row and export the lot.
- **Smart help, optional.** Rewrite and translate text, text-to-design, alt text, social captions and a design review. It uses the built-in demo or your own OpenAI-compatible key, which stays in your browser. Background removal runs in the browser with ONNX.
- **Local-first.** Designs are stored in IndexedDB with version history, backup and restore, and crash recovery. It installs as an app. Share links carry the design in the URL hash, so no server is involved.

## Tech stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Zustand, jsPDF, modern-screenshot, onnxruntime-web, Playwright for tests.

## Quick start

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build
pnpm start
pnpm test       # Playwright suite, including visual tests
```

No environment variables are required. AI keys and stock photo keys are entered in the app and stored in your browser only.

## Deploy

Paperlume is a static-friendly Next.js app. Import the repository into [Vercel](https://vercel.com) (or any Node host) and deploy with the defaults.

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md) for the staged plan and [docs/ROADMAP-PROGRESS.md](docs/ROADMAP-PROGRESS.md) for what has shipped.

## Development notes

### How it fits together

- `src/templates/<kind>/<name>/` holds one template: a component, its CSS module and an `index.ts` that calls `defineTemplate`.
- `src/templates/registry.ts` lists every template in picker order.
- `src/templates/types.ts` defines the kinds (`flyer`, `post`, `story`, `wide`), the sizes each one lists, and `KIND_ASPECT`, the page shapes each kind works in.
- `src/templates/kit.tsx` has what a template uses: `useDesign()` for content, density and section toggles; `T` for editable text; and `Photo`, `Logo`, `Icon`, `QR`, `Socials`, `Fill` and `flatItems`.
- `src/components/DesignCanvas.tsx` renders a design. A layout keeps to its shape range: on a page outside it, the layout sits centred and its background fills the rest. Inside the layout, content that would overflow is laid out on a larger page and scaled down to fit.
- `src/lib/editor.ts` and `src/components/studio/CanvasEditor.tsx` handle editing on the canvas: the selection, the floating toolbar, and per-element styles saved in `design.overrides`, keyed by content path.
- `src/templates/canvas.css` holds rules shared by all templates: heading font, weight, size, case and tracking, texture, glow, shadows, and the derived colours `--muted`, `--line`, `--sunk`.
- `src/lib/fonts.ts` loads Google Fonts on demand. Only the fonts a design uses are downloaded. The font picker previews each font from a tiny `text=` subset.
- `src/lib/exporter.ts` handles export. Images come from `modern-screenshot`, which inlines fonts and images. The PDF is built with `jspdf` at the exact page size. The vector PDF uses the browser's print dialog at the physical page size.

### Adding a template

1. Create `src/templates/post/my-template/` with `MyTemplate.tsx` and `MyTemplate.module.css`.
2. Lay it out at 1200 px wide. The height comes from the format: 1200 for square and 1500 for 4:5.
3. Put `data-surface` on the page element.
4. Colour it with `var(--paper)`, `var(--ink)`, `var(--accent)`, `var(--accent-2)`, `var(--on-accent)`, `var(--muted)`, `var(--line)` and `var(--sunk)`.
5. Scale corner radii by `var(--r)`. Size headlines with `calc(64px * var(--hs))`.
6. Read content with `const { c, show, compact } = useDesign()`. Wrap optional blocks in `show("stats")` and similar checks.
7. Render every piece of text with `<T k="headline.lead" />` (a content path) so it can be clicked, typed into and styled. In lists, use the index: ``<T k={`areas.${i}.title`} />``. Key list items by index, not by their text, or typing remounts them.
8. Add `index.ts`:

   ```ts
   export default defineTemplate({
     id: "post-my-template",
     name: "My template",
     kind: "post",
     description: "One line for the picker",
     style: { accent: "#ff5a4e", headingFont: "sora" },
     sections: ["photo", "stats", "cta"],
     Component: MyTemplate,
   })
   ```

   Add `aspect: [min, max]` (height ÷ width) if the layout works in a different range of shapes from its kind.

9. Import it in `registry.ts` and add it to `TEMPLATES`.

To add a new kind, such as a business card, add its formats in `lib/formats.ts` and entries in `KINDS` and `KIND_ASPECT`.

## License

[MIT](LICENSE)

## Author

Built by [Waseem Anjum](https://fabwaseem.com).
