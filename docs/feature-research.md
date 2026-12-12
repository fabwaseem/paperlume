# Paperlume feature research

A catalogue of features Paperlume could add, gathered from the feature pages, help centres and launch coverage of Canva, Adobe Express, Figma / Figma Buzz, Kittl, Polotno, Penpot, tldraw, Pixlr, Photopea, Visme, VistaCreate, Picsart, Placeit, Simplified and Desygner, plus ideas that fit a local-first, browser-only app.

Paperlume today: 16 templates in 4 kinds, 23 size presets plus custom sizes, click-to-edit text with a per-element style popover, copy/paste style, a global style panel (palettes, palette from photo, Google fonts, pairings, background modes, texture, glow, roundness, squircle), a photo panel, a content panel (brand, headline, services, stats, steps, CTA, contacts, socials, QR, event), a local designs list with JSON import/export, undo/redo, PNG/JPG/WebP/SVG/PDF export with bleed and crop marks, vector PDF via print, all sizes as ZIP, share sheet, clipboard copy, light/dark UI and a phone layout. Items below that Paperlume already has are left out or listed only as an extension.

## How to read the tables

- **Effort**: S = up to a couple of days, M = about a week, L = several weeks, XL = a quarter or more.
- **Backend**: "yes" means it needs a server, accounts, or stored user data off the device. "opt" means it works locally but is better with sync or a server.
- **AI/API**: "yes" means it needs a paid AI model or third-party paid API (could run on-device in some cases, noted as "local").
- **Seen in**: products where a source I read names the feature. Blank means I did not confirm it for a specific product, not that nobody has it. C = Canva, AE = Adobe Express, F = Figma / Figma Buzz, K = Kittl, P = Polotno SDK, PP = Penpot, TL = tldraw, PX = Pixlr, PH = Photopea, V = Visme, VC = VistaCreate, PA = Picsart, PL = Placeit, S = Simplified, D = Desygner.

---

## 1. Editor and canvas

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Free-form layer mode | Move any element anywhere, beyond the fixed template slots | XL | no | no | |
| Layers panel | List, rename, reorder, hide, lock layers | M | no | no | PH, PP |
| Search and filter layers | Find layers by name or type in big designs | S | no | no | PP |
| Multi-select | Shift-click and marquee to select many elements | M | no | no | TL |
| Group / ungroup | Treat several elements as one | M | no | no | |
| Nested frames | Frames inside frames that clip their children | L | no | no | PP |
| Lock element | Stop an element from being moved or edited | S | no | no | S, D |
| Lock position only | Allow text edits but not moves | S | no | no | |
| Hide element | Toggle visibility without deleting | S | no | no | |
| Duplicate (Ctrl+D) | Copy in place with an offset | S | no | no | |
| Nudge with arrows | Move by 1px or a set nudge amount with Shift | S | no | no | PP |
| Configurable nudge amount | User sets small and big nudge steps | S | no | no | PP |
| Rulers | Pixel or unit rulers along the canvas | S | no | no | PP |
| Guides | Drag guides from the rulers | M | no | no | PP, PH |
| Smart guides | Live alignment lines and spacing hints while dragging | M | no | no | PP |
| Snapping options | Toggle snap to grid, guides, objects, pixels | M | no | no | PP, PH |
| Layout grid overlay | Column/row grid overlay for structure | S | no | no | |
| Safe-zone overlays | Show platform UI zones (story bars, YouTube timestamp) | S | no | no | |
| Bleed and margin overlay | Show trim, bleed and safe area live on canvas | S | no | no | |
| Align and distribute | Align left/centre/right, distribute spacing | S | no | no | PP, TL |
| Tidy up | Auto-space a messy selection into an even grid | M | no | no | |
| Match size | Make selected elements the same width/height | S | no | no | |
| Free transform | Rotate, scale, skew with handles | M | no | no | PH, TL |
| Flip horizontal / vertical | Mirror an element | S | no | no | |
| Numeric transform fields | Type exact X, Y, W, H, rotation | S | no | no | |
| Constraints | Pin element to edges/centre when frame resizes | M | no | no | F, PP |
| Zoom controls | Fit, 100%, zoom to selection, pinch zoom | S | no | no | PP |
| Pan with space/hand tool | Drag the view | S | no | no | TL |
| Minimap | Small overview for large or multi-page canvases | M | no | no | |
| Infinite canvas mode | Many artboards side by side on one board | L | no | no | K, PP |
| Artboards of mixed sizes | Several sizes in one file | L | no | no | K, PH |
| Focus mode | Hide all UI except the canvas | S | no | no | PP |
| Presentation / view mode | Full-screen preview of the design | S | no | no | PP |
| Context menu | Right-click actions on elements | S | no | no | |
| Command palette | Ctrl+K search for any action | M | no | no | |
| Keyboard shortcuts sheet | Cheat sheet and remappable keys | S | no | no | PP |
| Quick actions bar | Floating toolbar near the selection | M | no | no | |
| Edit history panel | Visual list of past steps you can jump to | M | no | no | PP, PH |
| Named versions | Save "v1", "approved" snapshots of a design | M | opt | no | PP |
| Autosave indicator | Show saved state and last save time | S | no | no | |
| Crash recovery | Restore unsaved work after a tab crash | S | no | no | |
| Cross-tab sync | Same design open in two tabs stays in sync | M | no | no | TL |
| Paste anything | Paste images, text, SVG, URLs from the clipboard as elements | M | no | no | TL |
| Drag and drop files | Drop images, fonts, JSON onto the canvas | S | no | no | TL |
| Eyedropper | Pick colour from anywhere on screen (EyeDropper API) | S | no | no | |
| Measure tool | Show distances between elements on hover (Alt) | M | no | no | |
| Pixel preview | View at device pixel scale to check sharpness | S | no | no | |
| Outline view | Show element outlines only | S | no | no | |
| Comparison view | Before/after toggle for edits | S | no | no | |
| Split view of sizes | Edit one size while previewing others | M | no | no | |
| Theme for the canvas surround | Dark/light/grey pasteboard | S | no | no | TL |
| Reduced motion in UI | Respect prefers-reduced-motion | S | no | no | TL |
| Touch gestures | Two-finger pan/zoom/rotate on tablets | M | no | no | |
| Pen/stylus support | Pressure for drawing | M | no | no | |
| Selection cycling | Tab through elements, Alt-click to select beneath | S | no | no | |
| Select same | Select all of same type, fill, or font | S | no | no | |
| Find and replace text | Replace text across a design or all sizes | S | no | no | |
| Spell check | Underline misspellings in text | S | no | no | |
| Element comments pins | Local notes pinned to elements | S | no | no | |
| Locked aspect ratio toggle | Keep proportions when resizing | S | no | no | |
| Rotation snapping | Snap rotation to 15 degrees | S | no | no | |
| Corner radius per corner | Different radius on each corner | S | no | no | |
| Boolean operations | Union, subtract, intersect, exclude shapes | L | no | no | PP |
| Layer masks | Use one element to clip another | M | no | no | PP, PH |
| Blend modes | Multiply, screen, overlay per element | S | no | no | |
| Blur (layer / background) | Gaussian or backdrop blur on elements | S | no | no | PP |
| Fixed elements on scroll | For web-like or long designs | M | no | no | PP |
| RTL canvas support | Mirror layout for right-to-left languages | M | no | no | PP |

## 2. Elements and assets

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Basic shapes | Rectangle, circle, polygon, star, line, arrow | M | no | no | TL |
| Shape library | Hundreds of decorative shapes, blobs, badges | M | no | no | |
| Lines and arrows with heads | Dashed, dotted, arrowheads, connectors | M | no | no | TL |
| Connectors that follow | Arrows stay attached when shapes move | L | no | no | TL |
| Pen / vector path tool | Draw bezier paths and edit nodes | L | no | no | PP, PH |
| Freehand draw | Pencil and marker drawing | M | no | no | PP, TL |
| Highlighter tool | Semi-transparent strokes | S | no | no | |
| Icon library | Searchable open icon sets (Lucide, Phosphor, Tabler) | M | no | no | |
| Icon recolour | Change icon colours to palette | S | no | no | |
| Illustration packs | Curated open-licence vector illustrations | M | opt | no | K |
| Stickers | Cut-out stickers and emoji | S | no | no | |
| Emoji picker | Insert emoji as elements | S | no | no | |
| Frames / photo placeholders | Drop-zones shaped as circles, arches, blobs | M | no | no | |
| Device frames | Phone/laptop/browser frames for screenshots | M | no | no | |
| Grids / collage layouts | Photo grids with gutters | M | no | no | AE, VC |
| Badges and ribbons | Sale, new, discount bursts | S | no | no | |
| Dividers and ornaments | Line art, flourishes | S | no | no | |
| Patterns | Repeating pattern fills (dots, stripes, checks) | M | no | no | |
| Gradient library | Preset linear, radial, mesh-like gradients | S | no | no | PP |
| Noise and grain textures | More texture types and intensity | S | no | no | AE |
| Paper and overlay textures | Paper, film, dust overlays | S | no | no | AE |
| Charts | Bar, line, pie, donut from typed numbers | L | no | no | V |
| Live chart data | Charts from CSV or Google Sheets | L | opt | no | C |
| Tables | Editable tables with styling | L | no | no | |
| Progress bars and rating stars | Data-driven widgets | S | no | no | |
| Countdown / date tiles | Event date widgets | S | no | no | |
| Maps | Static map image from an address | M | yes | yes | |
| Barcodes | EAN/UPC/Code128 generator | S | no | no | |
| QR styles | Logo in centre, dots, colours, frames | M | no | no | AE, VC |
| Dynamic QR | Editable target URL and scan counts | M | yes | no | |
| vCard QR | Contact card QR from contact fields | S | no | no | |
| Wi-Fi QR | Network login QR for venues | S | no | no | |
| Payment QR | UPI/PayPal links as QR | S | no | no | |
| Stock photos search | Unsplash/Pexels search inside the app | M | opt | no | F, VC |
| Stock video | Pexels video search | M | opt | no | VC |
| Stock audio | Royalty-free music search | M | opt | no | AE |
| GIF search | Giphy/Tenor search | S | opt | no | |
| Font upload | Use your own font files | M | no | no | PP |
| More Google fonts | Full Google Fonts catalogue with search | M | no | no | |
| Uploads library | Reusable library of your uploaded images | M | no | no | |
| Favourites / starred assets | Pin assets you use often | S | no | no | |
| Recently used | Recent elements, fonts, colours | S | no | no | |
| Asset search across all | One search for shapes, icons, photos | M | opt | no | AE |
| 3D characters / objects | Posable 3D figures | XL | opt | opt | V |
| Mockups | Place a design on t-shirts, mugs, phones, signs | L | opt | no | K, PL |
| Mockup scenes | Realistic photo scenes with perspective warp | L | opt | no | PL |
| Logo element | Brand logo as a first-class element | S | no | no | |
| Signature element | Draw or type a signature | S | no | no | |
| Speech bubbles | Callout shapes with tails | S | no | no | |
| Code / embed blocks | Code snippet styling for dev posts | S | no | no | |
| Social post mock | Fake tweet/post card element | S | no | no | |
| Video element | Place video clips on the canvas | L | no | no | AE, P |
| Audio element | Background music track | M | no | no | AE |
| Lottie element | Animated Lottie files | M | no | no | F |
| Interactive elements | Quizzes, calculators from prompts (web exports) | XL | yes | yes | C |
| Component / symbol | Reusable element with instances | L | no | no | F |
| Component variants | Variants and properties for components | L | no | no | F |
| Element library sharing | Export/import an element pack as a file | M | no | no | |

## 3. Text and typography

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Add free text box | Add new text anywhere, not just template fields | M | no | no | |
| Rich text in one box | Mixed bold/italic/colour inside a paragraph | L | no | no | |
| Bulleted and numbered lists | List formatting | M | no | no | |
| Text styles (H1, body) | Saved typography styles | M | no | no | PP |
| Typography palette | Document-level type scale | M | no | no | PP |
| Text effects presets | Shadow, lift, hollow, splice, echo, glitch, neon | M | no | no | K, AE |
| Outline / stroke text | Stroke around letters | S | no | no | |
| Gradient text | Gradient fill on text | S | no | no | |
| Image-filled text | Photo inside letters | M | no | no | |
| Curved text | Text on an arc/circle | M | no | no | K |
| Text on a path | Text follows any vector path | L | no | no | |
| Warp / envelope text | Arch, bulge, wave, flag | L | no | no | K |
| 3D / extruded text | Faux 3D extrusion | M | no | no | K |
| AI text effects | Generate textured lettering from a prompt | M | yes | yes | AE |
| Auto-fit text | Shrink to fit box | S | no | no | |
| Grow box to text | Box hugs content | S | no | no | F |
| Text balancing | Even line lengths (text-wrap: balance) | S | no | no | |
| Widow/orphan control | Avoid lonely last words | S | no | no | |
| OpenType features | Ligatures, small caps, tabular numbers, alternates | M | no | no | |
| Variable font axes | Slider for weight, width, slant | M | no | no | |
| Font search and filters | Filter by style, mood, language support | M | no | no | |
| Font preview with your text | Show the headline in every font | S | no | no | |
| Font pairing suggestions | More pairing rules and AI pairings | S | no | opt | AE |
| Missing font handling | Substitute and warn on import | S | no | no | |
| Superscript / subscript | For prices, trademarks | S | no | no | |
| Drop cap | Large first letter | S | no | no | |
| Columns in text | Multi-column text boxes | M | no | no | |
| Vertical text | For CJK and stylised layouts | M | no | no | |
| RTL and complex scripts | Arabic, Hebrew, Devanagari shaping | M | no | no | PP |
| Hyphenation | Language-aware hyphenation | S | no | no | |
| Text decoration | Underline styles, strike, highlight shapes | S | no | no | |
| Text background shapes | Pill/marker backgrounds behind words | S | no | no | |
| Emphasis on a word | Style one word differently in a headline | M | no | no | |
| Smart quotes and dashes | Auto typographic punctuation | S | no | no | |
| Character counter | Count for platform limits | S | no | no | |
| Readability check | Contrast and minimum size warnings | S | no | no | |
| Text templates | Pre-styled text combos to drop in | M | no | no | AE |
| Price formatter | Currency, strike-through old price | S | no | no | |
| Date/time formatter | Locale-aware dates for events | S | no | no | |

## 4. Images and photo editing

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Background removal | One-click cut-out of the subject | M | opt | local/yes | AE, P, K, PX, VC, PA |
| On-device background removal | Run a small model in the browser (WebGPU/ONNX) | L | no | local | |
| Background change | Replace background with colour, image or generated scene | M | opt | opt | AE, PA |
| Object remover / eraser | Brush over an object to remove it | L | yes | yes | AE, PX, VC, PA |
| Generative fill | Select an area and describe what to put there | L | yes | yes | AE, P, PX |
| Generative expand | Extend a photo past its edges | L | yes | yes | C, P, PX |
| Select and move subject | Pull a subject out as its own layer | L | yes | yes | C |
| Edit text in a photo | Detect and edit text baked into an image | L | yes | yes | C |
| Separate image into layers | Split a flat image into editable layers | XL | yes | yes | P, PX |
| Upscale | Increase resolution of small photos | M | yes | yes | P, K, PX |
| Sharpen / super sharp | AI deblur | M | yes | yes | PX |
| Denoise | Remove noise and grain | M | yes | yes | PX |
| Colorize | Add colour to black-and-white photos | M | yes | yes | PX |
| Skin / portrait enhance | Smooth skin, even tone | M | yes | yes | PX |
| Auto enhance | One-click exposure/contrast fix | S | no | no | PA |
| Crop with aspect presets | Crop to 1:1, 4:5, 16:9 | S | no | no | AE |
| Rotate and straighten | Fine rotation with a horizon line | S | no | no | |
| Perspective correction | Fix keystoned photos | M | no | no | |
| Adjustments | Brightness, contrast, saturation, warmth, tint, highlights, shadows | S | no | no | AE, PH |
| Curves and levels | Advanced tonal control | M | no | no | PH |
| HSL per colour | Adjust hue/sat/light per colour range | M | no | no | |
| Duotone | Two-colour photo treatment from palette | S | no | no | |
| Filter presets | More one-tap filters | S | no | no | AE |
| Custom filter presets | Save your own filter settings | S | no | no | |
| Vignette and grain | Photo finishing | S | no | no | |
| Blur and tilt-shift | Blur gallery effects | M | no | no | PH |
| Photo outline / sticker edge | White outline around cut-outs | S | no | no | |
| Drop shadow on cut-outs | Shadow following subject shape | S | no | no | |
| Reflection / mirror effect | Floor reflection under products | S | no | no | |
| Pixelate / redact | Hide faces, plates or data | S | no | no | |
| Face detection focal point | Auto-set the focal point on faces | M | no | local | |
| Smart crop per size | Keep subject in frame when resizing | M | no | local | |
| Masks with brush | Paint a mask on a photo | M | no | no | PH |
| Selections (lasso, magic wand) | Pixel selections | L | no | no | PH |
| Clone / heal brush | Retouch blemishes | L | no | no | PH |
| Vectorize image | Turn a bitmap into vector paths | M | opt | opt | K, PH |
| Image converter | Convert HEIC, AVIF, WebP, PNG, JPG, SVG | S | no | no | AE, VC, PX |
| HEIC import | Open iPhone photos | S | no | no | |
| RAW import | Basic camera RAW development | L | no | no | |
| PSD import | Open Photoshop files as layers | L | no | no | PH |
| Image compression | Target file size on export | S | no | no | |
| EXIF strip | Remove location and camera data | S | no | no | |
| Photo collage maker | Auto-arrange several photos | M | no | no | AE, PX, VC |
| Product photo studio | Cut-out, shadow and backdrop for e-commerce | M | yes | yes | VC, PX |
| Face swap | Swap faces in photos | L | yes | yes | PX |
| Image to image | Restyle a photo with a prompt | L | yes | yes | PX |
| Instruct edit | "Make it night", "add snow" edits | L | yes | yes | PX |
| Insert object | Add a generated object into a scene | L | yes | yes | AE |
| Relight | Change lighting direction on a subject | L | yes | yes | |
| Sticker maker | Turn a photo into a die-cut sticker | M | opt | opt | VC, PX |

## 5. Colour and brand

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Brand kit | Saved logos, colours, fonts, voice per brand | M | opt | no | AE, K, V, VC |
| Multiple brand kits | Switch between clients/brands | S | opt | no | |
| Brand kit from website | Pull logo, colours, fonts from a URL | M | yes | opt | |
| Brand kit from logo | Extract a palette from an uploaded logo | S | no | no | |
| Apply brand to any template | One click to restyle a template with brand | M | no | no | |
| Brand kit export/import | Share a brand file with others | S | no | no | |
| Brand guidelines page | Generate a printable brand sheet | M | no | no | |
| Colour styles | Named colours that update everywhere | M | no | no | PP |
| Design tokens | Export colours/fonts as tokens (JSON/CSS) | M | no | no | PP |
| Colour picker with formats | HEX, RGB, HSL, OKLCH, CMYK fields | S | no | no | PP |
| Contrast checker | WCAG ratio between text and background | S | no | no | |
| Auto-fix contrast | Nudge colours to pass AA | M | no | no | |
| Colour blindness preview | Simulate protan/deutan/tritan | S | no | no | |
| Palette generator | Harmonies: complementary, triadic, analogous | S | no | no | |
| Palette shuffle | Randomly reassign palette roles | S | no | no | |
| AI palette from prompt | "Autumn coffee shop" to palette | S | yes | yes | |
| Trending palettes | Curated seasonal palettes | S | opt | no | |
| Gradient editor | Multi-stop, angle, radial | M | no | no | PP |
| Spot colours | Pantone-like named spot inks for print | L | no | no | |
| CMYK preview | Soft-proof out-of-gamut colours | L | no | no | PH |
| ICC profiles | Export PDF with print profile | L | no | no | PH |
| Brand voice | Tone settings used by AI copy | S | opt | yes | C |
| Brand fonts restriction | Limit to brand fonts and colours | M | yes | no | C |
| Brand check | Scan a design for off-brand colours/fonts | M | no | no | |
| Logo variants | Light, dark, mono, icon logos auto-picked by background | M | no | no | |
| Brand templates | Templates tied to a brand kit | M | opt | no | C, F |

## 6. Templates and content

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Many more templates | Grow from 16 to hundreds | XL | opt | no | AE, VC |
| Template categories by use | Sale, event, hiring, menu, real estate | M | no | no | VC |
| Industry packs | Beauty, fitness, restaurants, real estate, travel | L | no | no | VC |
| Template search | Search by keyword, colour, style | M | opt | no | |
| Template preview with your brand | Show every template already in your colours and logo | M | no | no | |
| Template preview with your content | Fill templates with your saved content | M | no | no | |
| Remix template | Start from a template and shuffle layout/style | M | no | no | AE |
| Save as my template | Turn any design into a reusable template | S | no | no | |
| Template locks | Locked areas when others use your template | M | opt | no | C, D, F |
| Seasonal / calendar templates | Holidays and events ahead of time | M | opt | no | |
| Business cards | Front/back card templates | M | no | no | AE, K |
| Menus | Restaurant menu templates | M | no | no | AE, K |
| Invitations and cards | Events, weddings, birthdays | M | no | no | AE |
| Certificates | Award and course certificates | M | no | no | AE |
| Resumes | CV templates | M | no | no | AE |
| Invoices / receipts | Simple business documents | M | no | no | AE |
| Brochures | Bi-fold and tri-fold | L | no | no | AE, K, V |
| Labels and tags | Product labels, hang tags | M | no | no | K, VC |
| Packaging dielines | Boxes with fold/cut lines | XL | no | no | K |
| T-shirt and merch designs | Apparel-ready transparent art | M | no | no | AE, K |
| Marketplace listing images | Etsy, Amazon, eBay listing formats | M | no | no | K, VC |
| Shop banners | Shopify, Etsy store banners | S | no | no | K |
| Display ad sets | IAB ad sizes as a set | M | no | no | VC |
| Infographics | Multi-section data templates | L | no | no | V |
| Timelines | Timeline layouts | M | no | no | V |
| Flowcharts / diagrams | Boxes and arrows layouts | L | no | no | V, TL |
| Presentations | Slide decks | XL | no | no | AE, V |
| Ebooks / reports | Long multi-page documents | XL | no | no | V |
| Newsletters | Email header and section graphics | M | no | no | V |
| Media kits | Creator media kits | M | no | no | K |
| Memes | Meme templates with top/bottom text | S | no | no | AE |
| Profile pictures | Avatar with ring and background | S | no | no | AE |
| Carousels | Multi-slide Instagram/LinkedIn carousels with continuity | L | no | no | |
| Quote cards | Quote + author templates | S | no | no | |
| Testimonial cards | Review/star rating templates | S | no | no | |
| Before/after posts | Split comparison templates | S | no | no | |
| Hiring posts | Job ad templates | S | no | no | |
| Podcast covers | Episode art sets | S | no | no | VC |
| YouTube intros | Short animated intro templates | L | no | no | VC |
| Content block library | Reusable sections (pricing, team, FAQ) | M | no | no | |
| Copy snippets | Saved phrases, legal lines, CTAs | S | no | no | |
| Content presets per business | Multiple saved content profiles | S | no | no | |
| Placeholder content generator | Realistic sample text per industry | S | no | opt | |
| Template marketplace | Community or paid templates | XL | yes | no | |
| Template versioning | Update a template and notify users | L | yes | no | F |
| Starter kits | Bundles: launch kit, event kit, restaurant kit | M | no | no | |

## 7. AI features

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Text to design | Prompt produces a full design from templates | L | yes | yes | AE, V, K |
| Text to template set | One prompt makes post, story and banner versions | L | yes | yes | |
| Design chat assistant | Chat to edit the open design | XL | yes | yes | AE, K, PX |
| Creative agent | Multi-step agent that builds a campaign | XL | yes | yes | K |
| AI copywriter | Write headlines, CTAs, captions | M | yes | yes | C, AE, VC, V, P |
| Rewrite / shorten / expand | Tone and length tools on any text | S | yes | yes | C, P |
| Proofread | Grammar and spelling fixes | S | yes | yes | P |
| Translate design | Translate all text, keep layout | M | yes | yes | C |
| Auto-fit after translate | Reflow and shrink text after translation | M | no | no | |
| Caption and hashtag writer | Social captions to go with the design | S | yes | yes | |
| Alt text generator | Describe the image for accessibility | S | yes | yes | |
| Text to image | Generate images from a prompt | M | yes | yes | AE, P, K, PX, VC, V |
| Image from reference | Generate in the style of a reference image | M | yes | yes | P |
| Text to vector | Generate editable vector art | L | yes | yes | K |
| Generate logo | Prompt to logo options | M | yes | yes | AE, K |
| Generate icon / illustration in brand style | Assets that match the palette | M | yes | yes | |
| Generate background | Abstract/scene backgrounds from a prompt | S | yes | yes | AE |
| Generate pattern | Seamless pattern from a prompt | M | yes | yes | |
| Generate texture | Paper, fabric, grain textures | S | yes | yes | |
| Image to video | Animate a still photo | L | yes | yes | P, PX |
| Text to video | Short clips from a prompt | L | yes | yes | AE, K, PX |
| Text to speech | Voiceover for videos | M | yes | yes | PX |
| Speech to text captions | Auto captions on video | M | yes | yes | AE, PX |
| Text to music | Background music from a prompt | M | yes | yes | PX |
| AI design critique | Feedback on hierarchy, contrast, clutter | M | yes | yes | |
| Layout suggestions | Suggest better layouts for current content | L | opt | opt | |
| Auto layout suggestion | Detect and apply stacking/spacing | M | no | no | F |
| Smart crop with AI | Crop around the subject per size | M | no | local | |
| Magic resize with AI reflow | Resize and reflow intelligently to any size | L | no | opt | C, AE, S |
| Content to many formats | Turn a design into a blog, email, doc | L | yes | yes | C |
| Data insights | Summarise data before charting | M | yes | yes | C |
| Prompt library | Saved and shared prompts | S | opt | no | |
| Style transfer | Apply look of one design to another | M | no | opt | |
| AI font identification | Identify a font from a photo | M | yes | yes | |
| AI colour naming | Name colours and palettes | S | no | opt | |
| AI image search | Semantic search across uploads | M | no | local | |
| Bring your own key | Users paste their own AI provider key | S | no | yes | P |
| On-device models | Small WebGPU models for offline AI | L | no | local | |
| AI credits meter | Show remaining AI usage | S | yes | no | |
| AI content labels | Mark AI-generated assets | S | no | no | AE |
| MCP server | Let AI agents read and edit designs | M | opt | no | K, PP |
| Agent-friendly JSON schema | Documented, validated design JSON | M | no | no | P |
| AI workflows / recipes | Preset multi-step AI flows (merch, ads) | L | yes | yes | K, PP |

## 8. Layout and resize

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Magic resize to selected sizes | Pick sizes and get adapted copies | M | no | no | C, AE, S |
| Per-size overrides | Tweak one size without breaking the link | M | no | no | |
| Linked multi-size editing | Edit once, update all sizes | L | no | no | F |
| Auto layout (stacks) | Vertical/horizontal stacks with gap and padding | L | no | no | F, PP |
| Wrap | Wrap items to next line | M | no | no | F |
| Grid layout | CSS-grid-like rows and columns with spans | L | no | no | F, PP |
| Hug / fill / fixed sizing | Sizing modes for children | M | no | no | F |
| Min/max sizes | Limits on flexible elements | S | no | no | F |
| Space between/around/evenly | Distribution modes | S | no | no | F |
| Baseline alignment | Align text baselines | S | no | no | F |
| Ignore auto layout | Absolute child inside a stack | S | no | no | F |
| Layout variations | Shuffle through alternative layouts | M | no | no | |
| Density control | Spacious vs compact slider | S | no | no | |
| Hierarchy slider | Bigger headline vs more content | S | no | no | |
| Content-aware fit | Hide optional blocks when space is tight | M | no | no | |
| Custom size library | Save and name your own sizes | S | no | no | |
| Unit support | px, mm, cm, in, pt with DPI | S | no | no | |
| Paper sizes | A-series, US Letter, Tabloid, DL | S | no | no | |
| Social size updates | Remote updatable size list | S | opt | no | |
| Orientation switch | Portrait/landscape flip with reflow | S | no | no | |
| Margins and columns setup | Print layout grids | S | no | no | |
| Video resize | Resize video projects to other ratios | L | no | no | AE, VC |

## 9. Pages, multi-page and documents

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Multiple pages per design | Add, duplicate, reorder pages | L | no | no | AE |
| Page thumbnails strip | Navigate pages | M | no | no | |
| Page numbers | Auto numbering | S | no | no | |
| Master pages | Shared header/footer across pages | M | no | no | |
| Double-sided print | Front and back pairs | M | no | no | |
| Spreads view | Facing pages for booklets | M | no | no | |
| Imposition | Print multiple-up on a sheet, booklet ordering | L | no | no | |
| Business card sheet layout | N-up on A4/Letter with cut marks | M | no | no | |
| Label sheet layouts | Avery-style label grids | M | no | no | |
| PDF import and edit | Open a PDF and edit text/images | XL | no | no | AE |
| Combine PDFs | Merge pages from PDFs | M | no | no | AE |
| Organise PDF pages | Reorder, delete, rotate pages | M | no | no | AE |
| PDF to PNG | Convert pages to images | S | no | no | PX |
| Presentation mode | Present pages as slides | M | no | no | AE, V |
| Presenter notes | Notes per page | S | no | no | |
| Record presentation | Record voice/camera over slides | L | opt | no | V |
| Export to PPTX | PowerPoint export | L | no | no | P |
| Import PPTX | Open PowerPoint files | XL | no | no | |
| Document mode | Long scrolling doc with text flow | XL | no | no | V |
| Table of contents | Auto TOC for multi-page | M | no | no | |
| Forms | Fillable form designs | L | yes | no | V |
| Interactive PDF links | Clickable links in PDF | S | no | no | |
| Web page export | Publish a design as a simple web page | L | yes | no | |
| Whiteboard mode | Sticky notes and freeform board | XL | no | no | V, TL |

## 10. Animation and video

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Page animations | One-click animated presets per design | M | no | no | AE, VC |
| Element animations | Enter, exit, emphasis per element | M | no | no | AE |
| Animated text effects | Typewriter, rise, pop, wipe | M | no | no | |
| Timeline editor | Keyframes and timing per element | XL | no | no | P |
| Motion paths | Animate along a path | L | no | no | |
| Animated backgrounds | Moving gradients and particles | M | no | no | |
| Animated stickers | GIF/Lottie stickers | M | no | no | F |
| Export GIF | Animated GIF output | M | no | no | P |
| Export MP4 | Video via WebCodecs/ffmpeg.wasm | L | no | no | P |
| Export WebM | Lightweight web video | M | no | no | |
| Export APNG / animated WebP | Animated images with quality | M | no | no | |
| Export Lottie | Lottie JSON from animations | L | no | no | |
| Video trimming | Trim clips | M | no | no | AE, F |
| Split and merge clips | Basic video editing | L | no | no | AE |
| Video speed | Speed up and slow down | M | no | no | AE |
| Video crop | Crop video frames | M | no | no | AE |
| Video background removal | Cut out people in video | XL | yes | yes | AE |
| Captions on video | Auto or manual captions | L | opt | opt | AE |
| Music and beat sync | Cut to the beat of music | L | no | opt | |
| Video to GIF | Convert videos to GIFs | M | no | no | AE, VC |
| Video resize | Change ratio of video | M | no | no | AE, VC |
| Animate characters from audio | Lip-sync characters to a recording | XL | yes | yes | AE |
| Cinematic effects / motion graphics | Packaged motion effects | L | no | no | AE |
| Slideshow from photos | Auto slideshow with transitions | M | no | no | |
| Stories video export | 9:16 story video with safe zones | M | no | no | |
| Animated QR / CTA | Pulsing CTA elements | S | no | no | |
| Server render queue | Render heavy videos in the cloud | L | yes | no | P |

## 11. Export and print

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Transparent PNG | Export without background | S | no | no | |
| Export scale presets | 1x, 2x, 3x, custom DPI | S | no | no | |
| Target file size | Compress until under N KB | S | no | no | |
| Export selection only | Export just selected elements | S | no | no | |
| Export per page / range | Choose pages to export | S | no | no | |
| CMYK PDF / PDF-X | Print-ready PDF with profile | XL | opt | no | |
| Outline fonts in PDF | Convert text to paths for print shops | M | no | no | |
| Embedded fonts in SVG | Self-contained SVG | S | no | no | |
| Preflight check | Warn on low DPI, text near edge, RGB-only, missing bleed | M | no | no | |
| Print size calculator | Show physical size and effective DPI | S | no | no | |
| Proof sheet | Contact sheet of all sizes | S | no | no | |
| Export naming rules | Custom file names with tokens | S | no | no | |
| Export presets | Saved export settings | S | no | no | |
| Export to folder | File System Access API save to a folder | S | no | no | |
| Batch export designs | Export many designs at once | M | no | no | |
| ICO / favicon export | Favicon set from a logo | S | no | no | |
| App icon export | iOS/Android icon set | S | no | no | |
| Open Graph image export | 1200x630 with meta snippet | S | no | no | |
| Email-safe export | Optimised images for email | S | no | no | |
| HTML/CSS export | Code export of the design | L | no | no | PP |
| Export to PPTX | Slides export | L | no | no | P |
| Print ordering | Order prints delivered to the door | XL | yes | yes | AE, C |
| Paper and finish options | Paper weight, matte, gloss, uncoated | L | yes | yes | C |
| Special finishes | Foil, raised gloss for print orders | XL | yes | yes | C |
| Print on demand merch | Shirts, mugs, totes, stickers via POD partner | XL | yes | yes | AE |
| Print shop handoff | Send print-ready files to a local printer by email | M | yes | no | |
| Print at home | Optimised home-printer output and tiling | M | no | no | |
| Poster tiling | Split a large poster over A4 sheets | M | no | no | |
| Die-cut lines | Cut contour for stickers | M | no | no | |
| Fold marks | Marks for brochures | S | no | no | |
| Registration and colour bars | Pro print marks | S | no | no | |
| Watermark | Optional watermark on exports | S | no | no | |
| Content credentials | Embed C2PA provenance on export | M | no | no | AE |
| Metadata on export | Title, author, copyright in file | S | no | no | |

## 12. Sharing and publishing

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Share link (view) | Public read-only link | M | yes | no | AE |
| Share as template link | Others open a copy | M | yes | no | |
| Share via file (no backend) | Share a design JSON or .paperlume file | S | no | no | |
| Share via URL hash | Encode a small design in the link itself | M | no | no | |
| Peer-to-peer share | Send a design to another device via WebRTC | L | opt | no | |
| Embed code | Embed a design on a website | M | yes | no | |
| Social scheduler | Schedule posts to networks | XL | yes | yes | AE, VC, V |
| Direct posting | Post now to Instagram, Facebook, LinkedIn, X, Pinterest, TikTok | XL | yes | yes | AE, VC |
| Content calendar | Plan posts on a calendar | L | yes | no | |
| Best time to post | Suggest posting times | M | yes | yes | |
| Caption per network | Network-specific captions and hashtags | M | opt | opt | |
| Post previews | See how the post looks in each app | M | no | no | |
| Link in bio page | Simple bio page from brand kit | L | yes | no | |
| Publish to Google Business Profile | Post offers and events | L | yes | yes | |
| Send to email | Email the design to yourself | S | yes | no | |
| WhatsApp share | Share with prefilled message | S | no | no | |
| Upload to cloud drives | Google Drive, Dropbox, OneDrive | M | yes | no | |
| Etsy / Shopify push | Send images to listings | L | yes | yes | |
| Short links and UTM | Trackable CTA links/QR | M | yes | no | |
| Post analytics | Basic reach and clicks after posting | L | yes | yes | |
| Approval link | Client approves before posting | M | yes | no | C |

## 13. Collaboration

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Real-time co-editing | Several people edit at once | XL | yes | no | AE, K, PP, TL |
| Live cursors and presence | See who is where | M | yes | no | TL |
| Follow a collaborator | Viewport follows another user | M | yes | no | TL |
| Cursor chat | Quick messages at the cursor | S | yes | no | TL |
| Comments | Threaded comments on elements | L | yes | no | AE |
| Mentions | @ mention teammates in comments | M | yes | no | |
| Resolve comments | Resolve and filter threads | S | yes | no | |
| Review mode | Reviewer can comment but not edit | M | yes | no | |
| Approvals | Request and give approval | M | yes | no | C |
| Edit links with roles | View, comment, edit permissions | M | yes | no | AE |
| Invite collaborators | Email invites | M | yes | no | AE |
| Shared projects / folders | Team workspace | L | yes | no | AE, K |
| Shared brand kits | Team-level brand kits | M | yes | no | |
| Shared template library | Team templates | M | yes | no | F |
| Activity feed | Who changed what | M | yes | no | |
| Version diff | Compare two versions visually | L | opt | no | |
| Branching | Try changes on a copy and merge back | XL | yes | no | |
| Offline-first CRDT sync | Edit offline, merge later (Yjs/Automerge) | XL | yes | no | |
| Handoff / inspect | Dev handoff of sizes and colours | M | opt | no | PP |
| Task assignments | Assign a design to someone | M | yes | no | |

## 14. Organisation and storage

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Folders | Organise designs in folders | S | no | no | AE |
| Tags | Tag designs and filter | S | no | no | |
| Search designs | Search by name and text content | S | no | no | |
| Sort and filter | By date, size, kind | S | no | no | |
| Thumbnails | Generated previews in the list | S | no | no | |
| Trash with restore | Soft delete with 30-day restore | S | no | no | |
| Duplicate design | Copy a whole design | S | no | no | |
| Star / pin designs | Favourites on top | S | no | no | |
| IndexedDB storage | Move from localStorage to IndexedDB/OPFS for big assets | M | no | no | |
| Storage usage meter | Show space used and request persistence | S | no | no | |
| Persistent storage request | navigator.storage.persist to avoid eviction | S | no | no | |
| Full backup export | One file with all designs and assets | S | no | no | |
| Backup reminders | Nudge to export a backup | S | no | no | |
| Sync to user's own cloud | Save to Drive/Dropbox/iCloud via their APIs | L | opt | no | |
| Sync to local folder | File System Access API folder as library | M | no | no | |
| Account sync | Optional account to sync designs | XL | yes | no | |
| End-to-end encrypted sync | Sync without server reading designs | XL | yes | no | |
| Asset deduplication | Store images once by hash | M | no | no | |
| Projects / campaigns | Group sizes and designs per campaign | M | no | no | |
| DAM integrations | Connect Bynder, Brandfolder | L | yes | yes | F |
| Open file format | Documented .paperlume format | M | no | no | P |
| Import from other tools | Import SVG, PSD, Figma frames, Canva PDFs | XL | no | no | PH |

## 15. Mobile and PWA

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Install prompt | Custom "install app" flow | S | no | no | |
| Share target | Receive images shared from other apps | S | no | no | |
| File handling | Open .paperlume files from the OS | S | no | no | |
| Protocol handler | Open web+paperlume links | S | no | no | |
| App shortcuts | Long-press icon shortcuts (new story, new flyer) | S | no | no | |
| Offline indicator | Show what works offline | S | no | no | |
| Update toast | "New version, reload" | S | no | no | |
| Background sync | Queue uploads until online | M | yes | no | |
| Bottom-sheet editor on phones | Touch-first panels | M | no | no | |
| Camera capture | Take a photo straight into a design | S | no | no | |
| Haptics | Subtle vibration on snaps | S | no | no | |
| Native share of files | Share PNG/PDF via Web Share Level 2 | S | no | no | |
| Window controls overlay | Desktop PWA title bar integration | S | no | no | |
| Native wrappers | Capacitor/Tauri apps for stores | L | no | no | PX |
| Desktop app | Tauri/Electron desktop build | L | no | no | PX, P |
| Widgets / quick create | OS widgets for quick templates | L | no | no | |
| Tablet layout | Optimised iPad/Android tablet UI | M | no | no | |

## 16. Accessibility

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Full keyboard editing | Move, resize, select by keyboard | M | no | no | TL |
| Screen reader support | Announce canvas elements and changes | L | no | no | TL |
| Focus management | Visible focus, trapped dialogs | S | no | no | |
| Alt text field | Alt text per image, embedded in exports | S | no | no | |
| Design accessibility checker | Contrast, font size, alt text checks | M | no | no | |
| Accessible PDF | Tagged PDF with reading order | L | no | no | |
| Reading order panel | Set order for exported docs | M | no | no | |
| Dyslexia-friendly font option | UI font switch | S | no | no | |
| High-contrast UI theme | Forced-colours support | S | no | no | TL |
| UI scale | Larger UI controls | S | no | no | |
| Reduced motion | Turn off UI animation | S | no | no | TL |
| Captions for video exports | Burned-in or sidecar captions | M | opt | opt | AE |
| Language and RTL UI | Localised and mirrored UI | L | no | no | PP |

## 17. Performance

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Web Worker export | Export without freezing the UI | M | no | no | |
| OffscreenCanvas rendering | Render in workers | M | no | no | |
| WebGL/WebGPU renderer | Fast effects and filters | XL | no | no | |
| Lazy font loading | Load fonts on demand and cache | S | no | no | |
| Image downscaling on import | Keep working copies small | S | no | no | |
| Virtualised lists | Fast designs/template lists | S | no | no | |
| Code splitting by panel | Smaller first load | S | no | no | |
| Precache templates | Offline-first assets | S | no | no | |
| Performance budget in CI | Track bundle size and LCP | S | no | no | |
| Memory guard | Warn before huge exports | S | no | no | |

## 18. Platform, API and plugins

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Plugin system | Third-party panels and tools in a sandbox | XL | opt | no | PP, F |
| Add-ons marketplace | Browse and install plugins | XL | yes | no | |
| Scripting / actions | Record and replay edit steps | L | no | no | PH |
| Variables | Named variables in templates | M | no | no | PH |
| Embeddable editor SDK | Other sites embed Paperlume | XL | opt | no | P |
| White-label editor | Rebrand for partners | L | opt | no | P |
| Render API | Server renders designs to PNG/PDF/MP4 | L | yes | no | P |
| Self-hosted render | Node package to render JSON designs | L | no | no | P |
| Template API | Create and fill templates via API | L | yes | no | P |
| Webhooks | Notify on export/publish | M | yes | no | |
| Zapier/Make integration | Automations from other apps | L | yes | no | |
| MCP server | AI agents create and edit designs | M | opt | no | K, PP |
| URL-driven designs | Prefill a template from URL params | S | no | no | |
| Design JSON schema | Public, validated schema | M | no | no | P |
| Design tokens import | Pull tokens from Figma/Style Dictionary | M | no | no | PP |
| Translation integrations | Lokalise/Phrase connectors | L | yes | yes | F |
| DAM integrations | Bynder/Brandfolder connectors | L | yes | yes | F |
| Animation integrations | LottieFiles/Jitter import | M | opt | no | F |
| Open source core | Publish the editor core | M | no | no | PP, TL |
| Self-host option | Run your own instance | M | no | no | PP, P |

## 19. Data-driven and bulk creation

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Bulk create from CSV | One design per row | M | no | no | C, F, P |
| Bulk create from XLSX | Excel with embedded images | M | no | no | F |
| Bulk from Google Sheets | Live sheet as source | M | opt | no | C |
| Field mapping UI | Map columns to text/image slots | M | no | no | F |
| Image URLs in data | Fetch images per row | S | no | no | |
| Grid review of results | Review all generated designs | S | no | no | F |
| Multi-edit across results | Change one, apply to all | M | no | no | F |
| Bulk export as ZIP | Download all generated designs | S | no | no | |
| Per-row QR codes | Unique QR per row (tickets, badges) | S | no | no | |
| Name badges / tickets | Event badges from attendee list | M | no | no | |
| Price list / catalogue | Product grid from data | L | no | no | |
| Personalised certificates | Names from a list | S | no | no | |
| Data merge to multi-page PDF | All rows in one print PDF | M | no | no | |
| Scheduled data refresh | Re-render when data changes | L | yes | no | C |

## 20. Monetisation and business

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Free core forever | Keep local editing free | S | no | no | |
| Pro one-time licence | Pay once for pro features (offline licence key) | M | yes | no | |
| Pro subscription | Monthly/annual plan | L | yes | no | |
| AI credit packs | Pay-as-you-go AI credits | M | yes | yes | |
| Team plan | Seats, shared brand kits | L | yes | no | |
| Premium template packs | Paid template bundles | M | yes | no | |
| Creator marketplace | Sell templates with revenue share | XL | yes | yes | |
| Print revenue | Margin on print orders | XL | yes | yes | AE, C |
| Mockup / merch upsell | Order merch of the design | XL | yes | yes | |
| Affiliate stock assets | Paid stock with affiliate links | M | yes | yes | |
| Education / nonprofit plans | Discounted or free plans | S | yes | no | AE, VC |
| Remove watermark tier | Free exports watermarked (optional) | S | no | no | |
| Licence and invoices | Receipts for business buyers | M | yes | yes | |
| Agency/client workspaces | Separate client spaces | L | yes | no | |
| SDK licensing | Sell the editor as an SDK | XL | yes | no | P |
| Donations / sponsor | Support button | S | no | no | |

## 21. Growth and onboarding

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Onboarding quiz | Ask business type and goal, prefill content | S | no | no | VC |
| Sample business demo | Try the app with sample content | S | no | no | |
| Interactive tour | Coach marks for key features | S | no | no | |
| Empty-state guidance | Helpful first steps in empty lists | S | no | no | |
| Tips of the day | Discoverability of shortcuts | S | no | no | |
| Tool landing pages | SEO pages per tool (QR maker, resize, BG remover) | M | no | no | AE, VC |
| Template landing pages | SEO pages per template type | M | no | no | AE, VC |
| Free mini-tools | Single-purpose tools that lead into the editor | M | no | no | AE, VC, PX |
| Made-with badge | Optional small credit on free exports | S | no | no | |
| Referral programme | Rewards for invites | M | yes | no | |
| Remix links | Others remix a shared design | M | yes | no | |
| Community gallery | Showcase of user designs | L | yes | no | PP |
| Tutorials / learning centre | How-to guides and videos | M | no | no | PP, V |
| Changelog in app | What's new panel | S | no | no | PP |
| Feedback widget | In-app feedback form | S | yes | no | |
| Privacy-friendly analytics | Cookieless usage stats | S | yes | no | |
| Ambassador programme | Creator ambassadors | M | yes | no | PP, VC |
| Localisation | UI in many languages | L | no | no | VC |

## 22. Admin, teams and enterprise

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Team workspace | Shared space for a team | L | yes | no | K, VC |
| Roles and permissions | Admin, designer, member, viewer | M | yes | no | P |
| Brand controls | Restrict colours/fonts to brand | M | yes | no | C |
| Folder-level brand controls | Lock a folder to a brand kit | M | yes | no | C |
| Approval rules | Required approvals before publish | M | yes | no | C |
| Group visibility | Groups see only some templates | M | yes | no | D |
| SSO / SAML | Enterprise login | L | yes | no | |
| SCIM provisioning | Automatic user management | L | yes | no | |
| Audit log | Record of admin and design actions | M | yes | no | |
| Usage reports | Seats, exports, AI usage | M | yes | no | |
| Data residency | Choose storage region | L | yes | no | P |
| Custom storage | Store files in customer's bucket | L | yes | no | P |
| Self-hosted enterprise | On-prem deployment | L | opt | no | PP, P |
| Security and compliance page | SOC 2 / GDPR docs | M | yes | no | PP |

## 23. Trust, safety and legal

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Privacy by default | Clear "your designs never leave your device" messaging | S | no | no | |
| Licence info per asset | Show licence and attribution needs | S | no | no | |
| Attribution helper | Auto credit lines for stock | S | no | no | |
| Font licence notes | Show font licences (OFL) | S | no | no | |
| AI disclosure | Label AI-generated content | S | no | no | AE |
| Content credentials (C2PA) | Signed provenance in exports | M | opt | no | AE |
| Prompt moderation | Block harmful AI prompts | M | yes | yes | |
| Image moderation | Check uploads for public sharing | M | yes | yes | |
| Report content | Report shared designs/templates | M | yes | no | |
| Trademark warnings | Warn on logos of known brands | M | yes | yes | |
| GDPR tools | Export/delete account data | M | yes | no | |
| Cookie-free by default | No tracking cookies | S | no | no | |
| Terms and privacy pages | Legal docs | S | no | no | VC |
| Age-appropriate defaults | Safer defaults for under-18s in education | M | yes | no | |
| Political ad notices | Disclaimers for political/election posts | S | no | no | |

## 24. Quality of life and niche ideas

| Feature | What it does | Effort | Backend | AI/API | Seen in |
|---|---|---|---|---|---|
| Random design ("surprise me") | Shuffle template, palette, fonts | S | no | no | |
| Style lock | Keep fonts while shuffling colours, and vice versa | S | no | no | |
| Design score | Simple score for balance, contrast, density | M | no | no | |
| Weather/date-aware content | "Open today" or weather-based specials | M | yes | yes | |
| Menu prices sync | Menu boards from a price list | M | no | no | |
| Digital signage mode | Full-screen loop of designs on a TV | M | no | no | |
| Event pack | Poster, story, ticket, badge from one event entry | M | no | no | |
| Local business pack | Google review QR, opening hours card | S | no | no | |
| Real estate pack | Listing flyers from property data | M | no | no | VC |
| Restaurant pack | Menu, special of the day, delivery promo | M | no | no | VC |
| Sale pack | Countdown, % off badges, before/after price | S | no | no | VC |
| Hiring pack | Job post, LinkedIn banner, careers card | S | no | no | |
| Podcast pack | Cover, episode cards, audiogram | L | no | no | VC |
| Audiogram | Waveform animation from audio | L | no | no | |
| Countdown story stickers | Story countdown graphics | S | no | no | |
| Social proof widgets | Follower count, rating badges | S | no | no | |
| Screenshot beautifier | Frame screenshots with gradient and shadow | S | no | no | |
| Code screenshot | Pretty code images | S | no | no | |
| Tweet-to-image | Turn a post into a branded image | M | yes | yes | |
| Blog-to-carousel | Turn an article into carousel slides | M | yes | yes | |
| Quote from URL | Pull a quote and author from a link | M | yes | yes | |
| Product-from-URL | Pull product name, price, photo from a shop link | M | yes | yes | |
| Holiday calendar suggestions | Remind of upcoming days to post about | S | no | no | |
| Watermark your photos | Batch watermark photos with your logo | S | no | no | |
| Print bleed fixer | Auto-extend backgrounds into bleed | S | no | no | |
| Colour-by-number of brand | Swap brand colours across all saved designs | M | no | no | |
| Global content update | Change phone number once, update every design | M | no | no | |
| Undo across sessions | Persist undo history with the design | M | no | no | |

---

## Sources

- Adobe Express features: https://www.adobe.com/express/feature
- Adobe Content Credentials (Firefly / Express): https://helpx.adobe.com/firefly/using/content-credentials.html
- Adobe Express generative AI updates: https://www.adobe.com/express/learn/blog/new-generative-ai-innovations
- Canva Magic Studio coverage (Magic Grab, Expand, Switch, Write): https://www.shopify.com/blog/how-to-use-canva-ai
- Canva Create 2025 / Visual Suite 2.0 (Sheets, Magic Charts, Canva Code, Bulk Create): https://canva.com/newsroom/news/canva-create-2025 and https://www.constellationr.com/blog-news/insights/canva-launches-visual-suite-20-adds-canva-sheets-canva-code
- Canva brand controls, template locks, approvals, folder controls: https://www.canva.com/help/brand-control/ , https://www.canva.com/help/brand-template-locks/ , https://www.canva.com/help/design-approval/ , https://www.canva.com/help/folder-brand-controls/
- Canva Print paper and finishes: https://www.canva.com/help/choose-paper-type/ and https://www.canva.com/help/print-and-delivery/
- Figma auto layout properties: https://help.figma.com/hc/en-us/articles/360040451373-Explore-auto-layout-properties
- Figma Buzz (bulk create, templates): https://www.figma.com/blog/introducing-figma-buzz/ and https://help.figma.com/hc/en-us/articles/31271589645079-Create-marketing-assets-in-Figma-Buzz
- Figma Buzz new features (plugins, video trim, DAM/translation plugins): https://www.figma.com/blog/new-features-in-figma-buzz/
- Kittl features: https://www.kittl.com/features
- Polotno SDK: https://polotno.com/sdk
- Penpot features: https://penpot.app/features
- tldraw SDK: https://tldraw.dev/
- Pixlr: https://pixlr.com/
- Photopea learn: https://www.photopea.com/learn/
- Visme features: https://www.visme.co/features/
- VistaCreate: https://create.vista.com/
- Picsart photo editor: https://www.picsart.com/photo-editor and https://picsart.com/blog/post/picsart-ignite-ai-tools-suite
- Placeit reviews (mockups): https://shotkit.com/placeit-review/
- Simplified magic resize and lock layers: https://simplified.com/blog/product-updates/magic-resize and https://simplified.com/design/tool
- Desygner restrictions (template locks, groups): https://www.g2.com/products/desygner-com/reviews

Microsoft Designer's page returned no readable feature list, so nothing is attributed to it. Canva's own features and Magic Studio pages returned 403, so Canva attributions come from its help centre and launch coverage.
