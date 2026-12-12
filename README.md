# Paperlume

Flyers, social posts, stories and banners that look designed. Pick a template, click any text on the design to type and restyle it, and export PNG, JPG, WebP, SVG, PDF (with bleed and crop marks) or a vector PDF at any size. It installs as an app, works offline, and saves everything in the browser.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build
```

## How it fits together

- `src/templates/<kind>/<name>/` holds one template: a component, its CSS module and an `index.ts` that calls `defineTemplate`.
- `src/templates/registry.ts` lists every template in picker order.
- `src/templates/types.ts` defines the kinds (`flyer`, `post`, `story`, `wide`), the sizes each one lists, and `KIND_ASPECT`, the page shapes each kind works in.
- `src/templates/kit.tsx` has what a template uses: `useDesign()` for content, density and section toggles; `T` for editable text; and `Photo`, `Logo`, `Icon`, `QR`, `Socials`, `Fill` and `flatItems`.
- `src/components/DesignCanvas.tsx` renders a design. A layout keeps to its shape range: on a page outside it, the layout sits centred and its background fills the rest. Inside the layout, content that would overflow is laid out on a larger page and scaled down to fit.
- `src/lib/editor.ts` and `src/components/studio/CanvasEditor.tsx` handle editing on the canvas: the selection, the floating toolbar, and per-element styles saved in `design.overrides`, keyed by content path.
- `src/templates/canvas.css` holds rules shared by all templates: heading font, weight, size, case and tracking, texture, glow, shadows, and the derived colours `--muted`, `--line`, `--sunk`.
- `src/lib/fonts.ts` loads Google Fonts on demand. Only the fonts a design uses are downloaded. The font picker previews each font from a tiny `text=` subset.
- `src/lib/exporter.ts` handles export. Images come from `modern-screenshot`, which inlines fonts and images. The PDF is built with `jspdf` at the exact page size. The vector PDF uses the browser's print dialog at the physical page size.

## Adding a template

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
