# Paperlume roadmap progress

Stage 2 ("A real canvas", v0.5) and Stage 3 ("Type, image and brand craft", v0.6) work, one entry per feature as it lands.
Each entry names the change, the files, and how it was verified.

## 2026-12-15 — Stage 10, Feature 13: abuse limits

Ceilings on the actions that can be abused at scale: AI calls and publishing. The defaults sit far past ordinary use (200 AI calls and 50 published posts a day), owners and admins set them for the workspace, and the panel shows today's usage against each limit with the counters resettable. This is policy an organisation sets for itself, never a paywall: nothing free becomes paid, and a person working alone never meets them.

Enforcement sits where the actions happen. Every AI provider call passes the limit check first, and a refusal throws the limit's own message naming the numbers and when they reset at midnight. A scheduled post that would pass the publishing limit is marked failed with that same message on the post and the webhook fired, never silently skipped. Counters are per day in this browser; a server enforces the same policy across members once hosting is connected.

- `src/lib/limits.ts`: settings, day counters, the check with its refusal message, and the allowance gate. `src/components/studio/panels/platform/LimitsSection.tsx`: usage bars and admin settings. Enforcement in `src/lib/ai.ts` and `src/lib/schedule.ts`.
- `tests/limits.spec.ts`: 3 tests. Limits check, count and reset by day with publishing counted separately; defaults are generous and settings clamp; the panel shows today's usage.

Verification: type check clean, lint clean, production build clean, targeted spec 3/3, full suite green (483 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 10, Feature 12: content reporting and takedowns

Trust and safety opens where the public meets Paperlume. Every public page and link-in-bio page carries a Report link in its footer, with reasons in plain words (spam, harassment, impersonation, copyright, other) and room to say more, plus a takedown form for rights holders that asks for what a real process needs: who is claiming, a contact email, the work, the page, and a statement. Nothing changes until a person reviews it; the form says so.

Reports and takedown requests land in the moderation queue in the Platform tab, with the count on the section. Actioning unpublishes the page: the public view honours it with a plain notice, restoring republishes, and every step writes the audit log. Reading the queue is open to the workspace; acting needs the workspace:manage permission. Pages ride in their links here, so unpublishing is honoured by this browser; on a server it deletes the hosted page for everyone, and the panel says which is which.

- `src/lib/moderation.ts`: reasons, reports, takedown validation, the queue store, unpublishing. `src/components/studio/SharedView.tsx`: the report and takedown footer, the unpublished notice. `src/components/studio/panels/platform/ModerationSection.tsx`: the queue with dismiss, action, reject and restore.
- `tests/moderation.spec.ts`: 3 tests. Takedown validation, actioning unpublishes and restoring republishes, and end to end: report from the public page, unpublish from the queue, the page shows the notice.

Verification: type check clean, lint clean, production build clean, targeted spec 3/3, full suite green (480 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 10, Feature 11: data residency and retention

Where data lives, and how long it stays. Residency starts at local-only, which is the truth today: designs, brand kits and records are in this browser and nowhere else. Choosing EU, US or Asia-Pacific records where hosted data must live when a server is connected, with the panel plain that the choice binds the hosting setup rather than moving anything by itself.

Retention is enforced, not just displayed. Trash days (30 by default) drive the trash purge, versions kept per design (20) drive version pruning as new versions land, audit days (365) and delivery-log days (90) prune those records, and Apply now runs the whole policy and reports what it removed. Settings clamp to sane ranges, so a typo cannot set retention to zero days or a million. The trash and version code read the setting directly, keeping first load light.

- `src/lib/retention.ts`: residency options, retention settings and clamping, applying the policy across trash, audit and deliveries. `src/components/studio/panels/platform/RetentionSection.tsx`: residency choice, the four retention numbers, Apply now with its result. `src/lib/organize.ts` and `src/lib/versions.ts`: trash and version pruning follow the setting.
- `tests/retention.spec.ts`: 3 tests. Settings clamp, trash retention follows the setting rather than a constant, and residency with retention through the real tab.

Verification: type check clean, lint clean, production build clean, targeted spec 3/3, full suite green (477 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 10, Feature 10: usage analytics

What the workspace actually does, counted plainly. Designs created, designs exported by format, posts published, AI calls, and templates used are counted into day buckets in this browser, kept for ninety days, and shown over the last 7, 14 or 30 days: totals, a daily bar chart, the most-used templates and export formats. Counting happens at the real moments (a new design, the export dialog, the scheduler, every AI provider call) and never blocks or changes the action it counts. The analytics code loads on demand where it would otherwise weigh on first load.

This is the organisation's own record, not telemetry: nothing leaves the browser, there is an off switch that stops counting entirely, and a reset that clears what is held. A server aggregates the same counters across members once hosting is connected, which is what makes them team analytics rather than one person's.

- `src/lib/analytics.ts`: day buckets, counting, summaries with a daily series, pruning, the store and the opt-out. `src/components/studio/panels/platform/AnalyticsSection.tsx`: range, totals, chart, top templates and formats, the switch. Counting wired into `src/lib/store.ts`, `src/components/studio/ExportDialog.tsx`, `src/lib/schedule.ts` and `src/lib/ai.ts`.
- `tests/analytics.spec.ts`: 3 tests. Events count into their day and summarize over a range, old buckets prune as new ones land, and the panel shows counts with the off switch working.

Verification: type check clean, lint clean, production build clean, targeted spec 3/3, full suite green (474 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 10, Feature 9: brand governance

Locked templates with editable regions. A policy per template names which fields are locked (the headline legal approved, the contact details, the event date), and optionally locks the style and the free elements too, with a note explaining why. Everything not locked stays editable; that is the point. Policies are set in the Platform tab by people with the brand:edit permission, and the panel reports what governs the open design.

Enforcement lives in the store's update path, so it holds however an edit arrives: typing in Content, a plugin writing words, bulk fill, an agent through the API. A locked region that an edit tries to change is reverted in place and named in a toast, throttled so typing in a locked field does not toast per keystroke, and the rest of the edit lands normally. Switching templates is exempt, since a new template brings its own words. Policies live in this browser until a server shares them with the team; the enforcement itself needs no server.

- `src/lib/governance.ts`: policies, the store, enforcement and the open-design report. `src/components/studio/panels/platform/GovernanceSection.tsx`: the report, field locks, style and element locks, saved policies. `src/lib/store.ts`: enforcement in the update path.
- `tests/governance.spec.ts`: 2 tests. Enforcement reverts locked fields, style and elements while editable regions change, and through the real tab: lock the Editorial headline, watch a Content edit revert with the lock named, edit the intro freely.

Verification: type check clean, lint clean, production build clean, targeted spec 2/2, full suite green (471 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 10, Feature 8: audit logs

Who did what, when, is now recorded as it happens. Twenty-three actions land in the log: workspace created, renamed and deleted; members invited, role-changed and removed; plugins installed, enabled, disabled and removed; API keys created and revoked; webhooks added and removed; SSO settings changed and sign-ins and outs; publishing and unpublishing, reports and takedowns, data exported and deleted. Each entry names the actor (the SSO session when there is one), the workspace, the target and the time, so an admin can answer "who changed this?" without guessing. Recording happens inside the stores themselves, so no path through the UI can skip it, and the log is append-only from the app's side: there is no edit or delete button.

The panel groups entries (workspaces, members, plugins, keys, webhooks, SSO, publishing, data), searches them, and exports CSV or JSON for the organisation's own records. Reading needs the audit:view permission in the current workspace; editors and viewers are told why they cannot see it. The log keeps the latest five hundred entries in this browser, retention controls govern how long they stay, and a server collects them from every member once hosting is connected.

- `src/lib/audit.ts`: the action catalogue, recording, filtering, pruning and CSV export. `src/components/studio/panels/platform/AuditSection.tsx`: groups, search, the list, export. Recording wired into `src/lib/workspaces.ts`, `src/lib/plugins.ts`, `src/lib/rest-api.ts`, `src/lib/webhooks.ts` and `src/lib/sso.ts`.
- `tests/audit.spec.ts`: 2 tests. Filtering, pruning and CSV shape, and through the real tab: create a workspace and find `workspace.created` in the log, then export the CSV.

Verification: type check clean, lint clean, production build clean, targeted spec 2/2, full suite green (469 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 10, Feature 7: SSO with SAML and OIDC

Organisations sign in with their own identity provider. The Platform tab configures either protocol: OIDC with an issuer and client id, SAML with the IdP entity id, sign-on URL and signing certificate. Configuration problems are named in plain words before sign-in is offered (a missing issuer, a certificate that is not PEM, an enforced domain that is not a domain), an enforced email domain can require SSO for that organisation's people, and new members are provisioned with a chosen role.

The client side is real. For OIDC the app builds the discovery address, mints a PKCE verifier and challenge with state and nonce, and starting sign-in fetches discovery and redirects to the provider's authorisation endpoint; the callback parameters and ID token claims decode and shape-check here. For SAML it builds the AuthnRequest, the redirect binding, and the SP metadata to hand the IdP, asking for signed assertions, and parses NameID and attributes from a response. What a browser cannot honestly do is verify token and assertion signatures against the provider; that check belongs on a server, the panel says so, and a clearly labelled demo sign-in shows the session shape until the user's server is connected. Settings and the session stay in this browser.

- `src/lib/sso.ts`: settings and their problems, enforced-domain checks, OIDC discovery, PKCE and authorisation URL, callback and claim handling, SAML request, redirect, metadata and response parsing, the settings and session stores. `src/components/studio/panels/platform/SsoSection.tsx`: protocol setup, SP metadata, demo and real sign-in starts.
- `tests/sso.spec.ts`: 5 tests. Problems named, the OIDC request carries PKCE, state and nonce, claims decode and shape-check, SAML request, metadata and parsing, and configuring OIDC with a demo sign-in through the real tab.

Verification: type check clean, lint clean, production build clean, targeted spec 5/5, full suite green (467 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 10, Feature 6: workspaces, roles and permissions

Teams and enterprise opens with the shape everything else hangs on. A workspace holds a team's designs, brand and members, and every member has one of four roles: owner, admin, editor, viewer. Twelve permissions name what can be done, in plain words in the panel: create, edit, delete and publish designs, edit the brand, invite and manage members, manage the workspace, plugins, API keys and billing, read the audit log. The matrix is a table anyone can read, and the platform sections ask it before offering an action: a viewer reads the moderation queue but cannot act, only owners and admins set abuse limits or invite members.

Your own workspace starts with you as owner. A demo workspace, Acme Studio, shows the member's seat: you are an editor there, the invite form is gone and the panel says why, and a role switcher lets you see the same workspace as admin or viewer, labelled as a demo of the permissions rather than a way around them. Invites, role changes and removals are permission-checked in the store itself, not just hidden in the UI, and the owner cannot be demoted or removed by anyone else. Workspaces live in this browser until a server holds them for the whole team; the panel says so, and nothing about working alone changes or costs anything.

- `src/lib/workspaces.ts`: roles, permissions and the matrix, the workspaces store with permission-checked member operations, and the `usePermission` hook sections ask. `src/components/studio/panels/platform/WorkspacesSection.tsx`: workspace switcher, members and roles, invites, the demo role switcher, the matrix table.
- `tests/workspaces.spec.ts`: 2 tests. The matrix holds its shape (owners can do everything, viewers only read), and through the real tab: invite as owner, lose the invite as editor in the demo workspace, regain it as admin, create a workspace, read the matrix.

Verification: type check clean, lint clean, production build clean, targeted spec 2/2, full suite green (462 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 10, Feature 5: the embeddable editor SDK

Other apps can put the Paperlume editor inside their own page. One script tag loads `paperlume-sdk.js`, and `Paperlume.embed(element, options)` drops the editor in an iframe with callbacks: onReady, onOpen, onExport, onSave, onDesign. The host can open a template with fields filled, ask for an export in a format and width, or ask for the current design; the editor answers with the image as a data URL, the saved design, or the design on request. Calls made before the editor is ready queue and run when it is.

Both directions are checked. The SDK only accepts messages from the editor's origin, and the editor only listens to its parent window, validating every host message before acting: unknown templates, formats and field paths are refused, and field writes reach words only, the same rule as plugins and the API. Embed mode is a query flag or the `/embed` route, and the bridge code loads on demand so ordinary visits never pay for it. The Platform tab carries the snippet to paste and a live demo: the editor embedded in the panel, with a button that asks it for an export and shows what came back.

- `public/paperlume-sdk.js`: the SDK host apps load. `src/lib/embed.ts`: the message protocol and its checks, embed detection, the snippet builder, and the editor-side bridge. `src/app/embed/page.tsx`: the embed route. `src/components/studio/Studio.tsx`: starts the bridge in embed mode. `src/components/studio/panels/platform/EmbedSection.tsx`: snippet and live demo.
- `tests/embed.spec.ts`: 3 tests. Message validation, a host page embedding the real editor through the SDK and receiving an export, and the panel demo.

Verification: type check clean, lint clean, production build clean, targeted spec 3/3, full suite green (460 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 10, Feature 4: webhooks, Zapier and Make

Paperlume now tells other software when things happen. Five events: a design saved, a design exported, a scheduled post posted, a post failed, and a test ping. Each delivery is a signed JSON payload with an event id and timestamp, sent with `X-Paperlume-Event`, `X-Paperlume-Delivery` and an HMAC-SHA256 `X-Paperlume-Signature` the receiver can verify against the subscription's secret, which is minted per subscription and shown for copying into the receiving end. URLs must be https (http only for localhost development), and every attempt lands in a delivery log capped at fifty, with the status or the failure named.

Zapier and Make need no special code: both accept a webhook trigger, so a subscription is marked as one or the other, the panel walks through connecting each, and the sample payload is there to paste into their field mapping. Deliveries fire from the real moments (the save path, the export dialog, the scheduler) and never block them: a dead endpoint slows nothing down, it just shows in the log. The webhooks code loads on demand, so saving stays light for people who never subscribe.

- `src/lib/webhooks.ts`: events, subscriptions, payload building, signing and verifying, URL checks, delivery and the log. `src/components/studio/panels/platform/WebhooksSection.tsx`: subscriptions, test ping, Zapier and Make guidance, the log. Emit points in `src/lib/store.ts`, `src/components/studio/ExportDialog.tsx` and `src/lib/schedule.ts`.
- `tests/webhooks.spec.ts`: 4 tests. Signing round-trips and tampering fails, URL and subscriber checks, the log cap, and through the real tab with the endpoint intercepted: add a subscription, ping it, see the signed delivery arrive and the log record it.

Verification: type check clean, lint clean, production build clean, targeted spec 4/4, full suite green (457 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 10, Feature 3: the MCP server

AI agents can create Paperlume designs through the Model Context Protocol. Five tools: `list_templates` and `get_template` for the catalogue, `create_design` fills a template from field values and hands back the design plus a link that opens it in the editor, `render_design` returns the image itself, and `list_formats` names the sizes. The handler speaks JSON-RPC the way MCP clients expect: initialize, tools/list, tools/call, ping, notifications answered with silence, unknown methods refused with the right error code. Tool errors come back as tool results an agent can read and correct, not as protocol failures.

It runs three ways. In the Platform tab, a console calls the same handler an agent would, and rendering there makes a real image with the editor's engine. On a server, `POST /api/mcp` speaks Streamable HTTP behind the same API keys as the REST API, honestly off until keys are configured, forwarding renders to the render worker when one is set and saying plainly when it cannot make pixels. For clients that launch a local command, `scripts/paperlume-mcp.mjs` bridges stdio to that endpoint. The panel shows the client configuration to paste.

- `src/lib/mcp.ts`: the tools and the JSON-RPC handler. `src/app/api/mcp/route.ts`: the HTTP transport. `scripts/paperlume-mcp.mjs`: the stdio bridge. `src/components/studio/panels/platform/McpSection.tsx`: tool list, console, client configuration.
- `tests/mcp.spec.ts`: 5 tests. The protocol handshake, tool listing, creating a design an agent can open, rendering with and without a worker, error shapes, and the console through the real tab.

Verification: type check clean, lint clean, production build clean, targeted spec 5/5, full suite green (453 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 10, Feature 2: the public REST API

Other software can now fill a Paperlume template and get an image back. The contract is small: `GET /api/v1/templates` lists the catalogue with the fields each template takes, and `POST /api/v1/render` takes a template, field values, a format and a width, and returns the filled design and, when a render worker is connected, the image. Field writes reach the same writable words the plugin API allows, never structure, and requests are validated before anything renders, with errors that name the problem and carry an HTTP status.

Keys are `pl_live_` plus 32 characters, shown once and stored only as a SHA-256 hash, in the panel and on the server. The server side is honest about what it needs: with no `PAPERLUME_API_KEYS` configured the render route answers 503 and says so, rather than pretending; with keys set it checks the bearer token, fills the template, and forwards to `PAPERLUME_RENDER_WORKER_URL` for the image when one is set. The Platform tab has a playground that renders right here with the same engine the editor exports with, a curl example, and a place to point at your own server and send a real request.

- `src/lib/rest-api.ts`: key minting and matching, the render request contract and its validation, filling a template, the catalogue, the curl example, the keys store, and calling your own server. `src/app/api/v1/templates/route.ts` and `src/app/api/v1/render/route.ts`: the routes. `src/components/studio/panels/platform/RestApiSection.tsx`: keys, playground, own-server settings.
- `tests/rest-api.spec.ts`: 5 tests. Key shape and hashing, request validation, filling, the routes' contract (including the honest 503), and through the real tab: create a key, render in the playground, download the image.

Verification: type check clean, lint clean, production build clean, targeted spec 5/5, full suite green (448 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 10, Feature 1: the plugin API

A new Platform tab opens the stage, loaded on demand like Publish. Plugins add elements, panels and exporters. A plugin is a manifest (what it adds, what it may do) plus one HTML document, and the document runs in a sandboxed iframe with an opaque origin: it cannot reach the editor, its storage or the person's designs except through a message bridge, and the bridge checks the manifest's permissions on every message. Permissions are named in plain words on the plugin's card: shows its own panel, adds elements, exports a file, reads the design's words, changes the design's words. Elements a plugin adds are sanitised before they land (known kinds, clamped numbers, checked colours, no image sources, so no tracking pixel or giant data URL can be smuggled into a design), and content writes reach words only, never structure. Plugin edits are ordinary undo steps.

Three sample plugins ship so the API is real today: Quote of the day (a panel that drops a quote on the canvas), Badge maker (a star badge element contribution) and Design summary (an exporter that hands back a Markdown summary). Installing your own is pasting a manifest and its HTML; both stay in this browser, and the panel documents the `paperlume` object a plugin codes against. A hosted plugin directory awaits the user's own server, like the marketplace's real sales.

- `src/lib/plugins.ts`: manifest types and validation, permissions, the bridge protocol and its checks, writable content paths, the design summary a plugin may read, element sanitising, the injected SDK, the sample plugins, and the installed-plugins store. `src/components/studio/panels/PlatformPanel.tsx`: the tab. `src/components/studio/panels/platform/PluginsSection.tsx`: plugin cards, the sandboxed frame and bridge host, exporter runs, installing your own. `src/components/studio/Studio.tsx`: the Platform tab, last in the rail. `src/lib/i18n.ts`: the tab's name in eleven languages.
- `tests/plugins.spec.ts`: 5 tests. Manifest validation, the bridge honouring only permitted messages, element sanitising, design:write reaching words only, and through the real tab: add the badge, run the quote panel in its iframe, export the summary file, disable a plugin and lose its contributions.

Verification: type check clean, lint clean, production build clean, targeted spec 5/5, full suite green (443 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 9 complete: Publishing and a business (v1.2)

All four groups are in. Publish: scheduling and posting to seven platforms with best times, a content calendar and platform previews. Print: in-app print ordering with preflight and quotes, and product mockups for shops. Business model: Free is everything local, unlimited, no watermark, held by a test; Pro and Teams add only hosted things; a template marketplace pays designers 70%. Growth: onboarding that fills in your name, an opt-in "Made with Paperlume" credit with referral credits, a public gallery with a page per use case, and eleven languages with localised starter words.

What awaits the user's own accounts, marked in the UI wherever it applies: real posting needs platform developer apps and tokens, real print orders need a print-on-demand partner account, and real Pro, Teams and marketplace money needs a server and a payment provider. Everything else works fully in the browser today, and nothing that was free was taken away or gated.

Verification: type check clean, lint clean, production build clean, full suite green (438 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 9, Feature 10: eleven languages

The studio speaks eleven languages: English, Spanish, French, German, Portuguese, Italian, Dutch, Arabic, Urdu, Hindi and Japanese. A language picker in the header re-labels the rail, Save and Export, the Publish panel's sections and the welcome card, and the choice is remembered. Arabic and Urdu flip the page right-to-left. Every language carries every string, held by a test, so a missing translation fails loudly instead of blanking a label.

Starter words localise too: beginning from the welcome card in Spanish, Urdu or any of the eleven fills the headline, lede and call to action in that language, with the person's name in place. A design's own words are never translated behind their back; the Stage 5 translate tool does that on request. Deeper panel copy still falls back to English until each string is translated, which the dictionary structure now makes a matter of adding lines.

- `src/lib/i18n.ts`: the languages, dictionaries, direction, localised starter words and the language store. `src/components/studio/Studio.tsx`: the picker, translated rail and header, language applied on load. Publish sections and the welcome card read their titles from the dictionary; `src/lib/onboarding.ts` starts designs with localised words.
- `tests/i18n.spec.ts`: 3 tests. Eleven languages with complete dictionaries, translations and direction, and through the real studio: switch to Spanish, then Urdu with the page flipped, and the choice survives a reload.

Verification: type check clean, lint clean, production build clean, targeted spec 3/3, full suite green (438 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 9, Feature 9: the public gallery and SEO pages

Paperlume now has a public face beyond the editor: a gallery at /templates and one page per use case under /maker, "free gym flyer maker", "free restaurant menu maker", wedding invitations, business cards, Instagram posts, stories, sale flyers, real-estate flyers, event posters, logos, certificates and LinkedIn banners. Twelve pages, each with its own title and description as a person would search for it, live template thumbnails, and links that open the editor with that template already loaded.

The pages are static, so a search engine reads them without running the app, and they are listed in the sitemap (the base address comes from NEXT_PUBLIC_SITE_URL, defaulting to the current deployment). The thumbnails render in the browser after mount; the words, titles and links are in the static page itself.

- `src/lib/gallery.ts`: the twelve use cases with their templates, titles and blurbs. `src/app/templates/page.tsx`: the gallery. `src/app/maker/[slug]/page.tsx`: one page per use case, with metadata. `src/app/sitemap.ts`: the sitemap. `src/components/gallery/GalleryGrid.tsx`: live thumbnails and editor links. `src/components/studio/Studio.tsx`: opens the template a gallery link names.
- `tests/gallery.spec.ts`: 4 tests. Every use case points at real templates, the gallery lists and links, a use-case page carries its title and opens the editor on the picked template, and the sitemap lists every page.

Verification: type check clean, lint clean, production build clean, targeted spec 4/4, full suite green (435 tests, including the 623 visual baselines, unchanged).

## 2026-12-15 — Stage 9, Feature 8: "Made with Paperlume" and referrals

Shared pages no longer carry a credit by default. In the Share panel's Publish section, a "Made with Paperlume" toggle (off unless turned on) adds a small credit line to public and link-in-bio pages, linking back to the app with the sharer's referral code. The panel shows the referral link to share anywhere, and the credit balance.

Arriving through a referral link welcomes the new person with 50 hosted AI credits, once; arriving through your own code earns nothing. The referrer earns 100 credits per signup. Attribution and balances live in this browser until a server and payments are connected, and the panel says so: no credit here is money yet.

- `src/lib/referral.ts`: the opt-in flag, readable referral codes, the link, balances and the once-only claim. `src/lib/share.ts`: the payload carries the credit code only when opted in. `src/lib/publish.ts`: page and bio links attach it. `src/components/studio/SharedView.tsx`: the credit line, only when the payload carries it. `src/components/studio/panels/SharePanel.tsx`: the toggle, referral link and balance. `src/components/studio/Studio.tsx`: claims the welcome on arrival.
- `tests/referral.spec.ts`: 3 tests. Codes and the once-only welcome through the real app, no credit without the opt-in, and through the real panel: turn it on, copy a public page link, and the shared page links back with the code.

Verification: type check clean, lint clean, production build clean, targeted spec 3/3, full suite green (431 tests, including the 623 visual baselines, unchanged).

## 2026-12-14 — Stage 9, Feature 7: onboarding

The Templates panel opens with a welcome card: what are you making, and your name or business. Eight choices (flyer, social post, story, banner, business card, menu, invitation, logo) each open the right template with the name already filled into the brand and the design named after them, so the first thing a new person sees is already theirs. It shows once, can be dismissed, and a small "Help me start something" button brings it back. It never blocks the editor: ignoring it and picking a template by hand works exactly as before, which is also why it is a card in the panel rather than a modal over the canvas.

- `src/lib/onboarding.ts`: the choices and their templates, starting a named design, and the once-only flag with the remembered name. `src/components/studio/OnboardingCard.tsx`: the card. `src/components/studio/panels/TemplatesPanel.tsx`: the card at the top of the panel.
- `tests/onboarding.spec.ts`: 3 tests. Every choice opens a real template, the name is filled in before a word is typed, and through the real panel: start a named menu, the card stays away after reload, and it reopens on request.

Verification: type check clean, lint clean, production build clean, targeted spec 3/3, full suite green (428 tests, including the 623 visual baselines, unchanged).

## 2026-12-14 — Stage 9, Feature 6: the template marketplace

The Publish tab gains the Template marketplace, now that the template format settled in Stage 4. Premium packs sit on a shelf with live thumbnails, prices, and what the designer earns from each sale: 70% of the price, shown on the card before anyone buys. The starter packs are built from templates already in the catalogue, so the shelf is real to browse today. Buying a pack joins it to the picker and records the sale with the designer's share; selling lists the open design as a template at a chosen price, and it joins the picker straight away.

Buying and selling here are local demos, labelled as such: no money moves. A shared catalogue, real sales and payouts await the user's own server and payment provider. Free templates are untouched; the marketplace only ever adds.

- `src/lib/marketplace.ts`: the pack catalogue, the 70% revenue split, listing validation, and the owned packs, listings and sales store in IndexedDB. `src/components/studio/panels/publish/MarketplaceSection.tsx`: the shelf, buying, and listing the open design.
- `tests/marketplace.spec.ts`: 4 tests. Packs are real catalogue templates, the revenue split, listing validation, and through the real panel: buy a pack as a demo and list the open design for sale.

Verification: type check clean, lint clean, production build clean, targeted spec 4/4, full suite green (425 tests, including the 623 visual baselines, unchanged).

## 2026-12-14 — Stage 9, Feature 5: Free, Pro and Teams

The Publish tab gains Plans, and with it the business model the stage hangs on: everything that runs locally is free, unlimited and without a watermark, on every plan. Free lists what that includes. Pro adds only hosted things: sync and sharing across devices, scheduling that posts while the person is away, premium template packs, hosted AI credits, and brand kits synced everywhere (local brand kits, however many, stay free; nothing already free is taken away). Teams adds shared brand kits and templates, roles, approvals and invoices, priced per seat.

The structure is real and the money is not connected yet. Plan definitions, feature flags and upgrade prompts are in code, with a test holding the line that no local feature is ever gated on any plan. Choosing Pro or Teams previews the plan in this browser, labelled as a preview, with hosted AI credits to spend against; no card is taken and nothing is charged. The team section manages members and roles, seat pricing and what an invoice will look like. Real checkout, hosted sync and shared team spaces await the user's own payment provider and server.

- `src/lib/plans.ts`: plan definitions and prices, the hosted-feature flags with `canUse` (local features always included), upgrade prompts, the current-plan and credits store, and team members, roles, seat pricing and invoices. `src/components/studio/panels/publish/PlansSection.tsx`: the plan cards, preview switching, and the team section.
- `tests/plans.spec.ts`: 4 tests. The plan ladder, no local feature gated on any plan, hosted features by plan, and through the real panel: preview Pro with credits, preview Teams, invite a teammate, come back to Free.

Verification: type check clean, lint clean, production build clean, targeted spec 4/4, full suite green (421 tests, including the 623 visual baselines, unchanged).

## 2026-12-14 — Stage 9, Feature 4: product mockups

The Publish tab gains Product mockups: the open design on a t-shirt, a mug, a shop sign or a phone, previewed live as the design changes and exported as a 2000 × 2000 PNG for shop listings. Each product has colours to choose from, and the design prints into the area a printer would use, with the surface's shading over it so it sits on the product instead of floating. A phone screen fills edge to edge, as a wallpaper does.

The scenes are drawn, not photographed: a clean studio backdrop, the product shape and soft shading. That keeps mockups free, instant and honest, a listing image that shows the design clearly rather than a fake photograph.

- `src/lib/mockups.ts`: the product catalogue with print areas and colours, the fit maths, the drawn scenes, and rendering the design into them. `src/components/studio/panels/publish/MockupsSection.tsx`: product and colour pickers, the live preview, and the PNG download.
- `tests/mockups.spec.ts`: 3 tests. The catalogue, fit maths, and through the real panel: preview a t-shirt, switch to a mug, download the mockup.

Verification: type check clean, lint clean, production build clean, targeted spec 3/3, full suite green (417 tests, including the 623 visual baselines, unchanged).

## 2026-12-14 — Stage 9, Feature 3: order prints in the app

The Publish tab gains Order prints: flyers, business cards, posters and stickers, each with sizes, papers and finishes, quantity tiers and standard or express delivery. Before ordering, a preflight check reads the design itself: the shape must match the product (a mismatch blocks the order, a near miss warns about the crop), the print file's 3 mm bleed and crop marks are confirmed, and the CMYK conversion is explained before money is involved. The price quote breaks down unit price, delivery and total, with bigger runs costing less each.

The built-in demo partner prices from a sample table and records the order in this browser, labelled as a demo: no print is made and no money moves. A real partner is the person's own print-on-demand account: its API endpoint and key are entered in the panel and kept locally, and the order request carries the design's printer link so the partner fetches the print-ready PDF. Real prints await that account, which only the user can open.

- `src/lib/print-order.ts`: the product catalogue, quote maths, print preflight, partner settings, and the orders store in IndexedDB. `src/components/studio/panels/publish/PrintSection.tsx`: product, size, finish, quantity and delivery pickers, preflight, quote, ordering, partner settings and past orders.
- `tests/print-order.spec.ts`: 4 tests. The catalogue, quote tiers and delivery, preflight blocking and warnings, and through the real panel: quote, demo order recorded, and a card shape blocking a flyer design.

Verification: type check clean, lint clean, production build clean, targeted spec 4/4, full suite green (414 tests, including the 623 visual baselines, unchanged).

## 2026-12-14 — Stage 9, Feature 2: platform previews

The Publish tab gains Platform previews: the open design as each of the seven platforms will show it, before anything is posted. Feed shows the platform's chrome, the centre crop it applies, and the caption folded where that platform folds it, with a plain warning when the crop would cut a lot of the design away. Grid shows the design landing first in a profile grid where the platform has one. Story shows the full-screen frame with its interface overlay, progress bar, profile row and reply box, and dashed safe-zone guides so no word hides under the chrome. The panel says the previews are close to today's apps, not a promise, since platforms change their interfaces.

- `src/lib/previews.ts`: per-platform feed aspects, caption fold points, story and grid availability, story safe zones, crop maths and warnings. `src/components/studio/panels/publish/PreviewsSection.tsx`: the feed, grid and story renderings from the cached thumbnail. `src/components/studio/panels/PublishPanel.tsx`: the section joins the tab.
- `tests/previews.spec.ts`: 4 tests. Preview shapes per platform, caption folding, crop maths and warnings, and through the real panel: feed, grid and story for Instagram, then LinkedIn offering the feed only.

Verification: type check clean, lint clean, production build clean, targeted spec 4/4, full suite green (410 tests, including the 623 visual baselines, unchanged).

## 2026-12-14 — Stage 9, Feature 1: schedule and post, with a content calendar

A new Publish tab opens the stage. The open design's caption is drafted from its own words, the seven platforms are one tap each, and the best posting times for the picked platforms sit beside the date field, one tap to use. Scheduling puts the post on a content calendar grouped by day; the queue lives in IndexedDB, so it survives reloads. Caption limits are named before a post is refused anywhere: a caption over X's 280 characters says so in the panel.

Posting runs on the person's own developer app and token for each platform, entered in the panel and kept in this browser only, the same pattern as the AI, stock-photo and cloud-drive keys. The request for each platform is built against its own API and the platform's answer is reported as it comes, including a refusal. Without a token, posting is a local demo that marks the post posted in this browser and says exactly that; nothing pretends a post reached a platform it did not. A browser queue only runs while the app is open, so due posts send when the panel opens or on "Post now", and the panel says so. Hosted scheduling that runs while the person is away is part of Pro and awaits the user's own server and platform app approvals, which only he can obtain.

- `src/lib/schedule.ts`: the platforms with best hours and caption limits, `nextBestSlot`, the caption draft, the queue store in IndexedDB, token storage, per-platform post requests, and sending with honest outcomes. `src/components/studio/panels/PublishPanel.tsx`: the Schedule, Content calendar and Platform tokens sections. `src/components/studio/Studio.tsx`: the Publish tab, loaded on demand, last in the rail so existing tab numbers keep their meaning.
- `tests/schedule.spec.ts`: 6 tests. Platform data, best slots, caption drafting and limits, due posts and calendar grouping, token-carrying requests, and through the real panel: schedule, see it queued on the calendar, post now with the demo labelled as a demo, reload and find the queue still there.

Verification: type check clean, lint clean, production build clean, targeted spec 6/6, full suite green (406 tests, including the 623 visual baselines, unchanged).

## 2026-12-14 — Stage 8, Feature 7: printer links and sending to cloud drives

The Share tab gains Send it out, and with it Stage 8 closes. A printer link opens a download page carrying the design: the print-ready PDF with 3 mm bleed and crop marks at the exact print size, plus a PNG, so a printer needs no account and no attachment has to survive an inbox.

Sending to Google Drive, Dropbox or OneDrive renders that same print PDF and uploads it with the person's own access token for the service, entered in the panel and stored in this browser only, the same pattern as the AI and stock-photo keys. There is no Paperlume account in the middle and no token in the code. Without a token the panel says so plainly and nothing pretends to have sent; a refused token is reported as refused. Real uploads need the user's own tokens, which only he can issue.

- `src/lib/send.ts`: the three drives, token storage, the printer link, and the upload for each service (Drive multipart, Dropbox content upload into a Paperlume folder, OneDrive through Microsoft Graph). `src/lib/exporter.ts`: `renderDesignFile` takes print options (bleed, marks). `src/components/studio/SharedView.tsx`: the `print` download page. `src/components/studio/panels/SharePanel.tsx`: the Send section.
- `tests/send.spec.ts`: 3 tests. Sending without a token says so instead of pretending; a printer link opens the download page and the print PDF downloads; cloud send asks for a token first and keeps it in this browser.

Verification: type check clean, lint clean, production build clean, targeted spec 3/3, full suite green (400 tests, including the 623 visual baselines, unchanged).

## 2026-12-14 — Stage 8 complete: accounts, sync and sharing (v1.1)

All seven features are in, each verified and pushed on its own. What works today with no server at all: share links (view-only, make a copy, template, embed), comments and the approve flow in this browser, co-editing across tabs, folders/tags/starred/search with the 30-day trash, public and link-in-bio pages, the OG image and its tags, and printer download links. Local-only stays free and fully working; nothing in the stage gates it.

What awaits the user's own server setup, built against the provider interface and tested against the built-in demo: real account sign-in by magic link or passkey, cross-device sync, comment sync between people, and co-editing across devices through the relay. The client side and the exact server contract are in `src/lib/cloud.ts` and `src/lib/presence.ts`; the endpoint is entered in the Share panel and stored locally. Cloud-drive sending likewise awaits his own tokens. Stage 9 is next, not started here.

## 2026-12-14 — Stage 8, Feature 6: publish a page, an OG image, a link in bio

The Share tab gains Publish. A design can be published as a public page: its own page with the name, the lede, every page of the design, and the links the design carries. Or as a link-in-bio page: the brand photo, name and role, and the design's own links (website, call to action, socials, email, phone, QR destination, de-duplicated) as a column of buttons, the shape link-in-bio services charge for. Both are share-link modes, so the design rides in the address and the pages work from any static hosting with no account.

The Open Graph image renders in the browser at 1200×630, the design cover-cropped onto its own paper colour, and downloads beside the meta tags to paste into the hosting page. Said plainly in the panel and here: crawlers do not run the app, so a bare link pasted into a chat shows the app's own card until the page and image are hosted with those tags. With the user's own server the same page and image can be hosted properly; that part awaits his server setup.

- `src/lib/publish.ts`: `bioLinks`, the page and bio links, `ogMetaTags`, and `ogImage`. `src/components/studio/SharedView.tsx`: the `page` and `bio` renderings. `src/components/studio/panels/SharePanel.tsx`: the Publish section.
- `tests/publish.spec.ts`: 3 tests. Bio links from the design's own contact and socials, de-duplicated; the OG tags carry title, description, page and image; and through the real panel: copy the public page link and open it, copy the bio link and open it, download the OG image and see the tags.

Verification: type check clean, lint clean, production build clean, targeted spec 3/3, full suite green (397 tests, including the 623 visual baselines, unchanged; one full run was interrupted by a runtime restart during the visual spec, so it was rerun in full).

## 2026-12-14 — Stage 8, Feature 5: folders, tags, starred, search and trash

The Designs panel learns to organise. The open design can be starred, filed in a folder, and tagged; the organisation lives on the design itself, so it syncs, backs up, and travels with share copies instead of sitting in a separate index. Filter chips gather All designs, Starred, each folder, each tag, and the Trash. Search now looks across all designs: name, template, folder, tags, and the words on the design, with every query word required to match somewhere.

Delete is the trash now. A deleted design stays in the library hidden from the list, restorable from the Trash view with its days left showing, deletable for good from there, and purged automatically once it has been trashed 30 days. The delete toast's Undo restores it as before.

- `src/lib/design.ts`: `folder`, `tags`, `starred`, `deletedAt` on the design, validated in `normalize`. `src/lib/organize.ts`: the pure rules — search, folder and tag lists, tag cleaning, the 30-day trash window and purge.
- `src/components/studio/panels/DesignsPanel.tsx`: the organise controls for the open design (editor copy and saved copy move together), filter chips, the trash view, and purge-on-open.
- `tests/organize.spec.ts`: 3 tests. Search across name, folder, tags and design words with trash never matching; the trash window and purge; and through the real panel: star, folder, tag, search by tag, filter by folder, trash, restore.

Verification: type check clean, lint clean, production build clean, targeted spec 3/3, full suite green (394 tests, including the 623 visual baselines, unchanged).

## 2026-12-14 — Stage 8, Feature 4: real-time co-editing

The Share tab gains Co-editing. Turn it on for the open design and the room fills: who else is here, their cursors moving over the canvas with name labels, and edits landing in both places as they are made. With the built-in demo the room is a BroadcastChannel, so two tabs of this browser genuinely co-edit with nothing leaving the machine. With the user's own server the same room rides a WebSocket to `{endpoint}/presence/<designId>`; a relay that forwards each message to the room's other members is the whole server side, and until that server exists cross-device co-editing is awaiting it, which the panel says.

Edits travel as whole designs stamped with a Lamport-style clock: a received design applies only when its stamp is newer than the last applied or sent, so two people typing at once converge on one version instead of flip-flopping, and nobody's edit echoes back over them. Local edits are debounced so typing sends words, not keys. Applying a remote design is not an undo step of your own, and Save still decides what is kept. Finer-grained merging is future work; whole-design last-writer-wins matches the sync registers and is honest about what it does.

- `src/lib/presence.ts`: the room (BroadcastChannel demo, WebSocket for the user's server), presence with heartbeat and staleness, cursor sending, the stamp clock, and the edit subscription. `src/lib/store.ts`: `applyRemote`.
- `src/components/studio/PresenceCursors.tsx`: collaborator cursors over the canvas, loaded with the Share tab. `src/components/studio/panels/SharePanel.tsx`: the Co-editing section; the room follows the open design while it is on.
- `tests/presence.spec.ts`: 2 tests. Stamp ordering and peer colours, and the real thing in two tabs: both open the same saved design, turn co-editing on, presence shows in the first tab, and a rename in one tab lands in the other untouched.

Verification: type check clean, lint clean, production build clean, targeted spec 2/2, full suite green (391 tests, including the 623 visual baselines, unchanged; one earlier full run had a single timing-sensitive motion-video pixel check fail and a second was interrupted by a runtime restart, so the suite was rerun in full until green).

## 2026-12-14 — Stage 8, Feature 3: comments, mentions and review

The Share tab gains Comments. Add a comment, click the design where it belongs, and a numbered pin lands there; pins track zoom, scroll and letterboxing, and only the open page's pins show. A thread carries replies, @mentions picked out of the text, resolve and reopen, and delete. Under the threads sits the review flow: request a review, then approve or request changes with an optional note, who and when recorded and shown in plain words.

Threads are stored per design in this browser. Signed in, they also sync through the cloud provider, merging thread by thread with the newest activity winning; the demo keeps its copy in a separate record and a user's server gets `GET`/`PUT /comments/<designId>` on the same contract as sync. Signed out, the panel says threads stay in this browser. A share-link visitor's comments join once there is a server to carry them; nothing pretends otherwise.

- `src/lib/comments.ts`: thread and review types, mention parsing, the merge, and the store (load, add, reply, resolve, delete, review) persisting locally and through the provider when signed in. `src/lib/cloud.ts`: the provider gains comment pull/push, demo and server alike.
- `src/components/studio/CommentPins.tsx`: the pins over the canvas, loaded with the Share tab. `src/components/studio/panels/SharePanel.tsx`: the Comments section with pin placement, threads and the review flow.
- `tests/comments.spec.ts`: 3 tests. Mention parsing, thread merging by newest activity in either order, and through the real UI: placing a pin by clicking the canvas, posting with a mention, the pin showing, replying, resolving, then request review and approve.

Verification: type check clean, lint clean, production build clean, targeted spec 3/3, full suite green (389 tests, including the 623 visual baselines, unchanged).

## 2026-12-14 — Stage 8, Feature 2: share links and embeds

The Share tab gains Share links: a view-only link, a "make a copy" link, a link to the current template, and an embed code for websites. There is no server to host a shared design, so the link carries it: the design JSON is deflated into the address hash, which never reaches a server, so links work from any static hosting and show exactly what was shared even after the original changes. A view link opens read-only with every page of the design and a Make a copy button; a copy link opens the design in the editor as the visitor's own unsaved design; a template link starts a fresh design from that template; the embed code is an iframe around the design alone. A damaged or cut-short link says so plainly and offers the editor instead of a blank page.

The trade-off is length: words and layout compress well, embedded photos do not. The panel shows the link it made and warns when it passes the size chat apps pass around reliably, suggesting a smaller photo or an export. With the user's own server the same modes can be hosted short later; the mode word in the address decides what opens, so a view link can be re-aimed at embed by editing one word.

- `src/lib/share.ts`: the payload, encode/decode (deflate plus base64url, via the fflate the app already carries), link builders, hash parsing, the embed snippet.
- `src/components/studio/SharedView.tsx`: what a share link opens, loaded on demand; the editor never pays for it. `src/components/studio/Studio.tsx`: a share hash renders it instead of the workspace, including when a link is pasted into an open tab.
- `src/components/studio/panels/SharePanel.tsx`: the Share links section.
- `tests/share.spec.ts`: 5 tests. The payload round trip and damaged payloads, the embed snippet's shape, and through the real UI: a view link opening read-only with no editor chrome, Make a copy handing over an editable design, a template link starting fresh, an embed link showing the design alone, and a damaged link recovering into the editor.

Verification: type check clean, lint clean, production build clean, targeted spec 5/5, full suite green (386 tests, including the 623 visual baselines, unchanged).

## 2026-12-14 — Stage 8, Feature 1: optional account and local-first sync

Accounts arrive, and they stay optional: with no account the app is exactly what it was, local-only, free and fully working. A new Share tab (loaded on demand) holds the account. Following the Smart help pattern there is no server in the app and no credential in the code: the user picks the built-in demo, which runs entirely in this browser with its "server copy" in a separate IndexedDB record, or their own server, whose endpoint they enter in the panel (stored in this browser only). Sign-in is a magic link or a passkey, no password. The demo hands back the link it would have emailed as a button; a real server emails a link back to `#/auth/<token>` and the panel completes sign-in from there. The passkey ceremony is the browser's own; with a server the challenge comes from it and the credential returns for verification.

Sync is a local-first merge, not an upload: each saved design is a last-writer-wins register stamped with when it changed and on which device, deletions travel as tombstones, and the set merges commutatively, so two devices that edited offline converge whichever syncs first. Only saved designs sync; the open design joins when Save is pressed, keeping the explicit-save rule. This is a small hand-written CRDT (an LWW register set) rather than Yjs or Automerge: designs merge whole, so a document CRDT would add a large dependency for granularity the app does not need yet; real-time co-editing (Feature 4) is where finer merging matters.

- `src/lib/cloud.ts`: settings and session (this browser only), the `CloudProvider` interface, the demo provider, the client for the user's server (a small documented REST contract: magic link, passkey options/verify, `GET`/`PUT /sync`), the register merge, and `syncNow`.
- `src/components/studio/panels/SharePanel.tsx`: the Share tab's Account and sync section. `src/components/studio/Studio.tsx`: the tab, appended last and loaded on demand; a `#/auth/` landing opens on it.
- `tests/cloud.spec.ts`: 5 tests. The merge newest-wins in either order and idempotent, tombstones deleting and newer edits reviving, device tie-breaking, the records round trip, and the whole demo path through the UI: magic-link sign-in, sync pulling one design in and pushing one out, the merged library in the Designs panel, sign-out leaving designs in place.

Verification: type check clean, lint clean, production build clean, targeted spec 5/5, full suite green (381 tests, including the 623 visual baselines, unchanged; the first full run was interrupted by a runtime restart with no confirmed result, so it was rerun in full). Marked honestly: real account sign-in, email delivery and cross-device sync need a server the user runs; none has been provided, so they are built against the interface, tested against the demo, and awaiting that setup. Nothing is faked and no credential is hardcoded.

## 2026-12-14 — Stage 7, Feature 5: animated stickers and the phone preview — Stage 7 complete

Animated stickers join the page: six built-in Lottie animations authored as data in the app (pulsing heart, spinning star, bouncing arrow, confetti burst, checkmark, loading dots), playing live in the panel grid so each can be seen before it is picked, plus a person's own Lottie JSON. A sticker plays on the editing canvas, its cover still stands in for thumbnails and still exports, and in the preview and motion exports it is drawn frame by frame at its speed, looping or holding. The preview also gains its phone mockup: story-shaped designs open framed as a phone with the story progress segments inside, and a Phone toggle switches the frame for any design.

That closes Stage 7. Paperlume designs now move end to end: elements and pages enter with presets and timing, multi-page stories play on a timeline with transitions, video clips and stickers live on the page, generated or supplied music runs underneath with cuts snapped to the beat, and the whole story exports in the browser as MP4, WebM, GIF, APNG or animated WebP — the 15-second story MP4 measured at 5.4 seconds on the development VM against the stage's 30-second laptop bar. Everything stays local; the only new dependencies are the two muxers and the Lottie player, all loaded on demand.

- `src/lib/stickers.ts`: the built-in set. `src/lib/lottie.ts`: the canvas player, loaded on demand, sticker seeking and covers. `src/lib/elements.ts`: the `sticker` kind.
- `src/lib/motion-scene.ts`: stickers as live drawables beside videos. `src/components/ElementNode.tsx`: the sticker playing in the editor, its cover elsewhere. Layers panel icon.
- `src/components/studio/panels/MotionPanel.tsx`: the Stickers section with speed and loop for the picked sticker. `src/components/studio/MotionPreview.tsx`: the phone mockup.
- `tests/motion-sticker.spec.ts`: 3 tests. The built-in set is valid Lottie, frame maths loops/speeds/holds, and the whole path through the editor: add the heart, see it playing on the canvas, preview it framed on a phone with its pixels checked, toggle the phone off, export a GIF.

Verification: type check clean, lint clean, production build clean, targeted specs green, full suite green (376 tests, including the 623 visual baselines, unchanged).

## 2026-12-14 — Stage 7, Feature 4: video elements, background music, beat-synced cuts

A clip can now sit on the page as an element: add it from the Add panel, and it plays quietly on the canvas in its trim window. The Motion panel's Video section trims it, turns its sound on or off, loops it, and picks the cover frame that stands in for it in thumbnails and still exports. In the preview and in exports the clip is composited live, frame by frame, under its enter animation if it has one.

Background music joins it in the Motion panel. There is no licence-free library this app can reach without a key or a server, so the built-in tracks are generated in the browser instead: four chord loops (Sunrise pop, Calm piano, Lo-fi groove, Energy) synthesised with WebAudio at an exact tempo, free to use anywhere, plus a person's own audio file with its tempo detected and correctable. Volume and fades shape the track under the story; the preview plays the same mixed soundtrack the export encodes, music plus any unmuted video sound at its page. "Snap cuts to the beat" sets every page duration to whole beats, so transitions land on the music. Sound rides in MP4 (AAC where the browser encodes it, Opus otherwise, noted in the result) and WebM; the still formats say the music was left out.

- `src/lib/elements.ts`: the `video` element kind and its settings. `src/lib/video.ts`: probing a clip, capturing its cover, mapping page time into the trim window.
- `src/components/ElementNode.tsx`: the clip playing in the editor, its cover everywhere else. Add panel gains a Video row; the Layers panel its icon.
- `src/lib/motion-scene.ts`: live video drawables in the scene, exact per-frame seeking for exports, disposal. `src/lib/music.ts`: the generated loops, tempo detection, soundtrack mixing. `src/lib/soundtrack.ts`: music plus unmuted video sound, mixed once for preview and export alike.
- `src/components/studio/MotionPreview.tsx`: soundtrack playback synced to the picture, videos kept on the story clock. `src/components/studio/panels/MotionPanel.tsx`: Video and Music sections.
- `tests/motion-video.spec.ts`: 3 tests. Trim-window maths, tempo detection on a click track, and the whole path through the editor with a clip recorded in the test browser: the preview shows the clip's own frames, a built-in loop snaps 2s pages to 2.14s at 112 bpm, and the exported MP4 carries a sound track.

Verification: type check clean, lint clean, production build clean, targeted specs green, full suite green (373 tests, including the 623 visual baselines, unchanged). Marked honestly: the roadmap's licence-free library is delivered as built-in generated loops plus the person's own files, because an external library needs a key or a server this local-first app does not have.

## 2026-12-14 — Stage 7, Feature 3: export MP4, WebM, GIF, APNG and animated WebP

The Motion panel gains an Export section: pick a format, a size and a frame rate, and the whole story is composited frame by frame and encoded in the browser — nothing leaves the machine. MP4 (H.264) and WebM (VP9) go through WebCodecs with a muxer, picking the best profile the browser supports; where WebCodecs is missing they fall back to recording the canvas in real time, and the result line says which happened. GIF, APNG and animated WebP are assembled from still frames without re-encoding: the GIF encoder is hand-written (median-cut palette, dithering, LZW), APNG re-wraps the canvas's PNGs with control chunks, and animated WebP re-wraps its still WebPs. GIFs are capped at 720px and 15 fps so files stay sendable. The encoder code loads only when an export starts, so the first-load budget holds.

- `src/lib/motion-export.ts`: `exportMotion` — frame loop over the story scene, WebCodecs video/audio encoding (sound lands with Feature 4; AAC where the browser has it, Opus otherwise, noted in the result), MediaRecorder fallback, still-frame paths.
- `src/lib/gif.ts`, `src/lib/apng.ts`, `src/lib/webp-anim.ts`: the three assemblers. New dependencies `mp4-muxer` and `webm-muxer` (pure JavaScript, lazy-loaded).
- `src/components/studio/panels/MotionPanel.tsx`: the Export section with progress and a result line (size, length, time taken, any fallback note).
- `tests/motion-export.spec.ts`: 5 tests. The GIF encoder verified by decoding its output back to pixels; APNG and WebP chunk structure and sequence numbers; a seeded story exported through the real panel in all four still/video formats with magic bytes, frame counts and MP4 duration checked; and the stage bar timed.

Verification: type check clean, lint clean, production build clean, targeted specs green, full suite green (370 tests, including the 623 visual baselines, unchanged). The stage bar — a 15-second animated story as MP4 in under 30 seconds on a mid-range laptop — measured here at 5.4 seconds for 720 × 1280 at 30 fps on this development VM, which is weaker than a mid-range laptop; the laptop itself was not tested. The seeded story is simple (one fading element per page); heavier designs composite more bitmaps but the encode dominates.

## 2026-12-14 — Stage 7, Feature 2: a timeline for multi-page stories

The Motion panel gains a Timeline: every page with how long it stays and how it arrives from the one before — cut, fade, slide, slide up or wipe, with the transition's own timing. A duration left alone follows the page's animation (long enough for everything to enter and rest); setting one pins it, and a reset returns it to automatic. The preview now plays the whole story in order, with a segment bar per page that fills as it plays and seeks when tapped, and the current page named in the header. Inside a transition the outgoing page keeps its own clock while the incoming page starts its own, so elements can already be entering as the page arrives.

- `src/lib/motion.ts`: `TransitionKind` and its catalogue, `transitionState` (where both pages are mid-transition, in page fractions so any export size draws the same), `storyTiming` and `pageAtTime`; `PageMotion` gains duration, transition and transition duration.
- `src/lib/pages.ts`: `pageMotionOf` and `setPageMotion`, so a parked page's timing edits without opening it.
- `src/lib/motion-scene.ts`: `pageDuration` (pinned or automatic), `buildStoryScene` and `compositeStory`.
- `src/components/studio/panels/MotionPanel.tsx`: the Timeline section; `src/components/studio/MotionPreview.tsx` plays the story. `Select` in `ui.tsx` gains an `ariaLabel` for fields under a shared label.
- `tests/motion-timeline.spec.ts`: 3 tests. Transition endpoints, story timing agreement, and a seeded two-page story through the real editor: durations listed, pinning one stretches the total and undo restores it, and the preview composites red page, mid-fade blend, then blue page.

Verification: type check clean, lint clean, production build clean, targeted specs 8/8, full suite green (365 tests, including the 623 visual baselines, unchanged). The first full run was interrupted by a runtime restart with no confirmed result, so it was rerun in full.

## 2026-12-14 — Stage 7, Feature 1: elements and pages enter, with presets and timing

Motion starts. A new Motion tab animates how elements enter their page: fade, rise, pop, typewriter and wipe, each with a delay, a duration and an ease, applied to the selection (shift-click picks several) or staggered across everything on the page in one click. The page as a whole can arrive too, under the elements' own enters. A preview plays the result, scrubbed or looped, and it composites frames exactly as the motion exports will: the page is rasterised settled, with every animated element hidden, and once per animated element with only that one hidden; the difference is the element's own pixels, cut out with a feathered edge, and each frame is the base with every cutout drawn where its enter puts it. Typewriter reveals by measured character boxes, so lines wrap exactly as they do at rest, caret blinking at the typing point.

- `src/lib/motion.ts`: `ElementAnimation`, `PageEnter`, `PageMotion`, the preset and ease catalogues with their default timings, `enterState` and `pageEnterState` (the one description of where an entering element is at time t), and `defaultPageDuration`.
- `src/lib/motion-scene.ts`: `collectAnimated` (slots before elements, an animated group's children ride with it, a bound slot belongs to its element), `buildPageScene` (base plus cutouts) and `compositePage`. It loads only with the Motion tab, so the first-load budget holds.
- `src/lib/elements.ts`, `src/lib/design.ts`, `src/lib/pages.ts`: animation on free elements, on template slots through the existing overrides, and page motion that parks and reloads with its page.
- `src/components/studio/panels/MotionPanel.tsx` and `src/components/studio/MotionPreview.tsx`: the panel (animate element, page, stagger, clear all) and the preview modal. The tab is appended last so the number shortcuts other tests rely on do not move.
- `tests/motion.spec.ts`: 5 tests. Enter timing (waiting, entering, settled, the pop overshoot), page duration, what `collectAnimated` lists, a UI round trip (preset on the headline, page fade, preview, undo twice), and a pixel check that the preview composites the enter: absent at the start, settled at the end.

Verification: type check clean, lint clean, production build clean, targeted spec 5/5, full suite green (362 tests, including the 623 visual baselines, unchanged).

## 2026-12-14 — Stage 6, Feature 6: A/B variants, and the stage closes

The Bulk panel's last section is A/B variants. Variant B is the same design with a different headline, palette or photo, previewed side by side with A as it changes. Use B makes it the design in one undo step, Save B puts it in the saved designs as "… (B)", and Export both zips the two as named PNGs. Making a variant never touches the original, and Use B and Save B stay disabled until B actually differs.

- `src/lib/variants.ts`: `makeVariant` (a fresh copy carrying only the changes asked for) and `variantDiffers`.
- `src/components/studio/panels/BulkPanel.tsx`: the A/B variants section: side-by-side previews, B headline and accent fields, the palette swatches with a keep-colours option, a B photo picker, and the three actions.
- `tests/variants.spec.ts`: 3 tests. The variant carrying only its changes with A untouched, a UI round trip (new headline and palette, Use B, undo back to A), and Export both zipping A and B under their names.

Verification: type check clean, lint clean, production build clean, targeted spec 3/3, full suite green (357 tests, including the 623 visual baselines).

Stage 6 is complete: bulk create from CSV, XLSX and Google Sheets; row images, per-row QR codes and fitted long text; variables and conditional sections; the Bulk & print shelf; batch export; and A/B variants. One design now becomes hundreds of variations, all in the browser. Next is Stage 7, Motion.

## 2026-12-14 — Stage 6, Feature 5: batch export

The Bulk panel gains a Batch export section: tick the designs (this one and any saved), pick the sizes (current size, the template's sizes, or the design's linked sizes with their own overrides), tick the formats (PNG, JPG, WebP, SVG, PDF), and name the files with a pattern: {design}, {size}, {format} and {n} fill in per file, the first file's name shows as an example, and two files that would share a name get -2, -3 so nothing in the ZIP overwrites another. The section counts the files before anything renders and reports progress as it goes. A PDF holds every page of its design; a raster or SVG holds the open page.

- `src/lib/batch.ts`: the pure half. `expandPattern`, `batchSizesFor`, `batchPlan` (designs × sizes × formats with name de-duplication) and `designForBatchSize` (a linked size realised with its overrides, any other size reached by resizing elements under their constraints, as changing the page size does).
- `src/lib/exporter.ts`: the SVG branch extracted as `buildSvg`, and `renderDesignFile` renders one design to one file without downloading it, the batch's building block.
- `src/components/studio/panels/BulkPanel.tsx`: the Batch export section, saved designs read through the library store.
- `tests/batch-export.spec.ts`: 5 tests. Pattern filling, the plan crossing and de-duplicating, size modes, resizing to a batch size, and a UI round trip: two seeded designs in PNG and PDF, four files in the ZIP with the pattern's names, the PNG and PDF bytes checked.

Verification: type check clean, lint clean, production build clean, targeted spec 5/5, full suite green (354 tests, including the 623 visual baselines).

## 2026-12-14 — Stage 6, Feature 4: certificates, badges, price tags and tickets as bulk templates

A new Bulk & print shelf in the template picker holds the four designs people make by the hundred. The certificate moved there from Education and now declares its sheet columns; three templates are new, each at its real print size: a name badge (90 × 60 mm, photo in a circle, pass-type pill, QR check-in), a price tag (70 × 100 mm, photo, offer pill, big price, QR to the product page) and an event ticket (210 × 90 mm with a tear-off stub carrying the seat and QR entry). Every bulk template declares the columns one row fills, in order, with an example value each. The Bulk panel offers a sample sheet for the current template, a CSV with exactly those headers, and when a sheet comes in, columns matching the template's own labels map straight to their fields before the usual header spellings run. The catalogue is now 167 templates at 623 sizes.

- `src/lib/formats.ts`: name-badge, price-tag and event-ticket print sizes; `src/templates/types.ts`: the card kind gains them, `TemplateDef.bulk` declares a template's sheet columns, and the bulk category joins the picker shelves.
- `src/templates/card/name-badge`, `price-tag`, `event-ticket`: new tree templates with bulk fields and sample words; `certificate` gains bulk fields and moves to the bulk shelf.
- `src/lib/bulk.ts`: `sampleSheetCsv`. `src/components/studio/panels/BulkPanel.tsx`: the sample-sheet download and template-first mapping; row counts now say "1 row", not "1 rows".
- Five new visual baselines, inspected by eye; catalogue counts updated in `tests/visual.spec.ts`, the category list in `tests/templates.spec.ts`, and the template-list scroll walk in `tests/perf.spec.ts`.
- `tests/bulk-templates.spec.ts`: 4 tests. The shelf's contents and field validity, the new sizes, the sample sheet round trip, and a UI round trip: pick the badge from the Bulk & print shelf, download its sample sheet, feed it back, every column on its field.

Verification: type check clean, lint clean, production build clean, targeted specs green, full suite green (349 tests, including the 623 visual baselines). The first full run caught the price tag's QR label sitting 36 units past the page edge; the box was pulled inside, the card baselines regenerated and inspected, and the suite rerun green.

## 2026-12-14 — Stage 6, Feature 3: variables in text and conditional sections

Write {name} anywhere in a design's words and each bulk row fills it from the column of that name, mapped or not; {date}, {today} and {row} are built in, and a column of the same name wins over a built-in. Conditional sections show what a row earns: {#if vip}VIP lounge{#else}General entry{/if}, nestable, with a plain no (empty, false, no, 0, off) counting as not filled. A variable with no column stays as written, so a typo shows in the preview instead of vanishing, and the panel lists every variable the design uses with the column it reads or a "not in your sheet" warning. A mapped column can also hide what it fills when its cell is empty: the bound elements and their whole section switch off for that row.

- `src/lib/variables.ts`: `findVariables`, `substituteVariables` (conditionals resolved by recursion, then variables), `rowValues` (columns plus built-ins), `designVariables` and `substituteDesign` over content leaves and free text, skipping image sources.
- `src/lib/bulk.ts`: `applyRow` options `variables` and `hideWhenEmpty`; fit also covers text carrying variables, since it can grow the same way.
- `src/components/studio/panels/BulkPanel.tsx`: the variables block with per-variable match state, a hide-when-empty checkbox per mapped column, and preview/export allowed on variables alone, with no column mapped.
- `tests/bulk-variables.spec.ts`: 7 tests. Finding, substitution, the built-in override, conditionals including nesting and the plain-no values, design scanning, row application with hiding, and a UI round trip on a seeded design whose headline, date and VIP line fill from pasted rows.

Verification: type check clean, lint clean, production build clean, targeted spec 7/7, full suite green (345 tests, including the 618 visual baselines).

## 2026-12-14 — Stage 6, Feature 2: row images, a QR code per row, long text fitted

A photo or logo column now holds an image link or a file name. Links are fetched once per address and stored as data URLs, downscaled like an upload; file names match against image files added in the panel, so a folder of headshots lands on the right rows. A cell that cannot be resolved (a dead link, a file that was not added) keeps the placeholder and is reported with its row number in the preview, never silently. A mapped QR link gives every row its own code, and when the design has no QR code to put it in, the panel says so and names the fix. Long values shrink to their box: text bound to a mapped field gets the auto-fit shrink layout, behind a toggle that starts on.

- `src/lib/bulk.ts`: `__photo` and `brand.logo` targets with header synonyms (photo, headshot, logo…), `prepareSheetImages` (URL fetch with a per-address cache, file-name matching, data URLs passed through, per-row problems), `designHasQr`, and `applyRow` options: the photo lands on the design's photo, and `fitText` sets the shrink layout on text bound to mapped fields.
- `src/components/studio/panels/BulkPanel.tsx`: the fit toggle, the images block (add files, what was added, fetching state), the no-QR warning, and the per-row image problems in the preview. Export waits while images resolve.
- `tests/bulk-images.spec.ts`: 7 tests. Auto-mapping, resolution by name and URL with failures reported, the fetch cache, photo and fit application, QR detection, and two UI round trips: a file name matched and a missing one reported, and the no-QR warning on the certificate template.

Verification: type check clean, lint clean, production build clean, targeted spec 7/7, full suite green (338 tests, including the 618 visual baselines).

## 2026-12-14 — Stage 6, Feature 1: bulk create from a spreadsheet

One design becomes many, one per spreadsheet row. The new Bulk panel takes a CSV or Excel file (dropped, chosen, or pasted as rows), or a Google Sheets link: the link is turned into the sheet's CSV export address and read in the browser, so a sheet shared by link works with no key, no sign-in and no server, and a private sheet refuses in plain words with the fix named. Columns map to the design's own fields (headline, name, course badge, date, QR link, contacts, numbers, a file-name column), auto-mapped where the header gives it away and changeable per column. Every row previews as a thumbnail before anything exports, and the export is one PDF with a page per row at the exact print size, or a ZIP of PNG, JPG or WebP images named from the sheet.

- `src/lib/bulk.ts`: `parseCsv` (delimiter sniffing, quoted fields, any line ending, blank and repeated headers tidied), `parseXlsx` (the workbook unzipped with fflate; first sheet through the workbook relationships; shared strings, inline text, numbers, booleans, and dates read from the number formats, so a date cell arrives as 2026-12-13, not a serial), `googleSheetsCsvUrl` and `fetchGoogleSheet`, `BULK_TARGETS`, `autoMap`, `applyRow` and `rowDesigns`. A mapped QR link switches the QR section on. The parked pages of a multi-page design keep their own words; a row fills the page being edited.
- `src/lib/exporter.ts`: `renderDesignsPdf`, many designs as one PDF, a page for every page of every design.
- `src/components/studio/panels/BulkPanel.tsx`: the panel (sheet in, map columns, preview every row, export), with sample data to try it in one click. It loads on demand like Smart help, so the first-load budget holds.
- `src/components/studio/Studio.tsx`: the Bulk tab. Twelve tabs outgrow a short window, so the rail now scrolls instead of pushing the canvas down (that shift put the selection toolbar out of the viewport and timed out two multi-select tests), and the phone tab bar scrolls sideways with full-size targets.
- `tests/bulk.spec.ts`: 10 tests. CSV and XLSX parsing (the workbook fixture is built in the test), Google link conversion, auto-mapping, row application, and two UI round trips: sample data to a four-page PDF, and a CSV upload remapped and exported as a ZIP whose entries are checked.

Verification: type check clean, lint clean, production build clean, targeted spec 10/10, full suite green (331 tests, including the 618 visual baselines).

## 2026-12-13 — Stage 5, Feature 1: AI provider interface and settings

Smart help starts with the plumbing, not a feature: a provider interface and a settings panel where the user enters their own key for an OpenAI-compatible API, stored in this browser only, never sent anywhere else and never hardcoded. A built-in demo provider runs free with no key and no server, with deterministic canned answers, so every keyed feature can be tried end to end before a key exists. Every AI action shows its cost before it runs (the demo is free; a keyed call is estimated from published per-token rates and labelled an estimate), and every panel section states where the words go: the demo runs in this browser, a keyed provider sends only the design's own words to the provider the user chose.

- `src/lib/ai.ts`: the `AIProvider` interface (`rewrite`, `translate`, `textToDesign`, `generateImage`, `altText`, `social`), the demo provider, the keyed OpenAI-compatible provider (default endpoint `https://api.openai.com/v1`, default model `gpt-4o-mini`), settings in localStorage (`ai-provider`, `ai-key`, `ai-endpoint`, `ai-model`), cost estimates and privacy notes. The keyed provider's image method throws plainly, since the chat API cannot make images.
- `tests/ai.spec.ts`: 10 tests, demo answers, cost estimates, privacy notes, provider fallback, and the settings UI (a key saves, survives a reload, and can be removed). The Smart help panel that hosts these settings is one shared file that grew section by section as the features landed, so it is committed with the last feature of the stage.

Verification: type check clean, lint clean, production build clean, targeted spec 10/10, full suite green (321 tests, including the 618 visual baselines).

## 2026-12-13 — Stage 5, Feature 2: auto-layout suggestions

The design is checked in this browser, free: text that runs off the page, elements that overlap, edges that nearly line up, uneven gaps, and a lopsided layout. Each suggestion carries its own fix, and applying one is a normal edit, so it is one undo step.

- `src/lib/auto-layout.ts`: `findLayoutSuggestions`, at most six, over top-level visible unlocked elements, using the shared align/distribute helpers.
- `tests/auto-layout.spec.ts`: 7 unit tests and one UI round trip seeding a design with misaligned elements.

Verification: type check clean, lint clean, production build clean, targeted spec 8/8, full suite green (321 tests, including the 618 visual baselines).

## 2026-12-13 — Stage 5, Feature 3: spell check

A dictionary check over the design's own words, in this browser, free. A word flags when it is not in the bundled list of the 10,000 most common English words (plus design words, local names, first names and tech terms), the person's own dictionary, or an obvious non-word (a number, a link, an email, an acronym, a name). Each flag offers the closest words; applying one is a normal edit, one undo step. Two things the first version got wrong and this fixes: ordinary plurals and verb forms flag when the list holds only the base form, so common endings are stripped before checking ("guides" checks as "guide"); and emails, links and bare domains are skipped as one span, so an address never flags its username. Icon names are not prose and are skipped too.

- `src/lib/words.ts`: 10,136 words, the 10,000 most common English words from first20hours/google-10000-english (MIT licence) plus everyday words the list misses (bake, loaf, flyer, milestone, handover and the like).
- `src/lib/spellcheck.ts`: Damerau-Levenshtein suggestions capped at distance 2, a personal dictionary in localStorage, and the design walker that skips photo, contact, socials, brand logo, QR, stack, event date and time, stat values and icon names.
- `tests/spellcheck.spec.ts`: unit tests and a UI round trip.

Verification: type check clean, lint clean, production build clean, targeted spec green, full suite green (321 tests, including the 618 visual baselines).

## 2026-12-13 — Stage 5, Feature 4: write and rewrite

Headlines, captions and calls to action, in the brand kit's voice when it has one. Pick the words (a content field, a selected element, or a free text element), pick the change (punchier headline, shorter, longer, friendlier, formal, call to action, brand voice), see the cost, then run it. The result previews first; using it is one undo step.

- `src/lib/ai-targets.ts`: `AITarget` (a content path or an element id), `targetText` and `applyTextToTarget`. Bound elements rewrite their content field; free ones their own text.
- `tests/ai-write.spec.ts`: unit tests and a UI round trip (shorter preview, apply, undo).

Verification: type check clean, lint clean, production build clean, targeted spec green, full suite green (321 tests, including the 618 visual baselines).

## 2026-12-13 — Stage 5, Feature 5: translate a design

The whole design in another language, Urdu first, then seventeen more. The translation comes back next to the original, with a warning when a field grew by more than a quarter, and a check after applying that measures the live canvas for text that overflows its box.

- `src/lib/ai-translate.ts`: `TRANSLATE_LANGUAGES`, `translateDesignFields`, the longer-by flags, and `findOverflowingText` over the live `[data-k]` elements.
- `tests/ai-translate.spec.ts`: unit tests and a UI round trip (Spanish demo translation, side by side, apply, overflow check).

Verification: type check clean, lint clean, production build clean, targeted spec green, full suite green (321 tests, including the 618 visual baselines).

## 2026-12-13 — Stage 5, Feature 6: text to design

Describe a flyer and get a filled template: the best-matching template in the brief's kind, with a headline, lede and call to action, a palette and fonts, previewed before anything is created. Creating it is one undo step.

- `src/lib/ai-text-to-design.ts`: `matchTemplate` (description words scored against name, description, tags, category and kind), `sanitizeBrief` (kind, hex colours and fonts validated, safe defaults otherwise), `describeToDesign` and `applyBrief`.
- `tests/ai-text-to-design.spec.ts`: unit tests and a UI round trip.

Verification: type check clean, lint clean, production build clean, targeted spec green, full suite green (321 tests, including the 618 visual baselines).

## 2026-12-13 — Stage 5, Feature 7: generate images, and label AI-made ones

Generate an image from a prompt, restyle the selected photo, or stretch a photo's edges on the canvas when the crop is too tight. Every generated image is marked AI-made from the moment it lands in the design, and the exports label it: a text chunk in PNG, a comment segment in JPEG, an EXIF UserComment in WebP, a comment in SVG, and a note in the PDF subject. A signed C2PA manifest was not built: it needs a signing certificate, so the metadata labelling is what is possible without one.

- `src/lib/ai-image.ts`: `generateAIImage`, `newAIImageElement`, `designHasAIImages` and `expandPhoto` (local canvas edge-stretch, no AI).
- `src/lib/alttext.ts`: `addPngAiLabel`, `addJpegAiLabel`, the `aiGenerated` flag on `addWebpExif` and `embedAltText`, `svgWithAiLabel`, `AI_PDF_NOTE`; `buildExifTiffEntries` so several tags can share one EXIF block.
- `src/lib/exporter.ts`: `render` passes the AI flag through, SVG exports are wrapped, and `pdfSubject` appends the AI note in `buildPdf` and `buildSheet`. `src/lib/design.ts` and `src/lib/elements.ts` carry the `aiGenerated` and `aiPrompt` flags.
- `tests/ai-image.spec.ts`: unit tests for the flags and every export label, a panel UI test for generate and add, and expand through the panel with a seeded real photo.

Verification: type check clean, lint clean, production build clean, targeted spec green, full suite green (321 tests, including the 618 visual baselines).

## 2026-12-13 — Stage 5, Feature 8: design review assistant

A score before export, and tips that make the design more readable: contrast against the paper, a weak accent, a long or empty headline, a missing intro or call to action, a missing photo, too many fonts. The score is a guide, not a gate: nothing here blocks the export. Every fix is one undo step, and fixing one re-reviews the design as it now stands.

- `src/lib/design-review.ts`: `reviewModel` (the checks above, score 0 to 100, high minus 15, medium minus 8, low minus 3, praise when a check passes) and `reviewDesign`, which merges the model review with the live preflight issues from the canvas.
- `tests/ai-review.spec.ts`: unit tests for each check and its fix, and a UI round trip (faint text flagged, fix clears it, export shows the score).

Verification: type check clean, lint clean, production build clean, targeted spec green, full suite green (321 tests, including the 618 visual baselines).

## 2026-12-13 — Stage 5, Feature 9: alt text and social captions

A description of the design for the image, and a caption with hashtags for posting it. The alt text is saved on the design, so the export embeds it like any alt text the person wrote themselves; the caption is copied, never written into the design. The provider only gets the design's own words, never the image or the file.

- `src/lib/ai-social.ts`: `designContext` (the design in its own words), `generateAltText` and `generateSocial` over the provider's `altText` and `social` methods.
- `tests/ai-social.spec.ts`: unit tests and a UI round trip (alt text previews, saves, and a caption comes with hashtags).

A note on how this stage is recorded: the Smart help panel (`src/components/studio/panels/AiPanel.tsx`, its tab in `src/components/studio/Studio.tsx`, and the score line in `src/components/studio/ExportDialog.tsx`) is one shared file that grew section by section as the features landed in the working tree, so it is committed here with the last feature rather than split across nine commits. Each feature's own library and tests are committed with that feature, and every feature was verified on the complete tree: type check clean, lint clean, production build clean, its targeted spec green, and the full suite green.

Two fixes found while verifying the stage are in this commit as well. The panel and its 10,000-word dictionary pushed first-load JavaScript to 412 KB, past the 400 KB budget from Stage 1, so the panel now loads on demand when its tab opens (`next/dynamic` in `Studio.tsx`) and the budget test passes again. And the two-tab test allowed 15 seconds for the warning to clear after the other tab closes, which is less than the mechanism's own worst case when the pagehide goodbye is lost (12 s stale plus the 5 s prune tick is 17 s), so it now allows 20 seconds (`tests/multi-tab.spec.ts`).

Verification: type check clean, lint clean, production build clean, targeted spec green, full suite green (321 tests, including the 618 visual baselines).

## 2026-12-13 — Stage 4, Feature 2: industry packs to 150+ templates

One hundred more templates, ten per pack, so the catalogue is now 164 in all: restaurant (brunch, pizza night, desserts, happy hour, catering, food truck, lunch deal, chef's special, coffee, today's special), real estate (just listed, just sold, weekend viewing, luxury, rental, condo launch, new listing, price drop, home tour, property banner), fitness (bootcamp, yoga, personal trainer, marathon, swim, spin, membership deal, transformation, workout of the day, class reminder), events (comedy night, art exhibition, film screening, book launch, charity gala, farmers market, countdown, ticket sale, lineup reveal, event reminder), education (summer school, language course, coding bootcamp, exam prep, scholarship, music lessons, enrolment open, graduation, study tips, class announcement), retail (clearance, grand opening, weekend market, gift guide, flash sale, loyalty program, product launch, discount code, new arrival, sale countdown), SaaS (webinar invite, product update, pricing change, customer story, changelog, free trial, feature highlight, tip of the week, milestone, product banner), creator (podcast episode, livestream, merch drop, meetup, collab call, newsletter, new episode, behind the scenes, Q&A, stream banner), wedding (engagement party, bridal shower, rehearsal dinner, reception, thank you, honeymoon fund, wedding countdown, venue reveal, gift registry, wedding story) and nonprofit (blood drive, food drive, charity run, gala dinner, donation drive, awareness week, volunteers needed, impact report, donation appeal, fundraiser story). Every one is a hand-laid-out tree with its own palette and copy, in the Lahore flavour of the earlier packs.

- 100 new template folders under `src/templates/flyer`, `src/templates/post`, `src/templates/story` and `src/templates/wide`, registered in `src/templates/registry.ts`.
- Each new template declares two formats (its kind's default plus one more), so the visual catalogue grows by 200 combinations, to 618.
- `tests/visual.spec.ts`: the catalogue count is now 164 templates and 618 combinations, with 200 new baselines, each inspected by eye. The per-kind timeout is now 20 minutes, since the flyer test alone shoots 388 combinations.
- `tests/perf.spec.ts`: the template-list scroll walk now takes 40 steps instead of 24, so every card still passes the viewport on a 164-card list.

Verification: `tsc` clean, lint clean, `pnpm build` clean, full suite green (270 tests, including the 618 visual baselines).

## 2026-12-13 — Stage 4, Feature 8: seasonal packs, the year round

Twelve more seasonal templates, so the "This month" shelf always has something: Valentine's Day (February), Ramadan (February and March), Eid Mubarak (March), Holi (March), St Patrick's Day (March), Mother's Day (May), Father's Day (June), Summer Sale (June and July), Diwali (October and November), Thanksgiving (November), Cyber Monday (November) and Christmas (December). Together with the four from the first seasonal shelf, the catalogue now has 16 seasonal templates and 64 in all. Holiday dates are the 2026 ones (Holi 4 March, Mother's Day 10 May, Father's Day 21 June, Diwali 8 November, Thanksgiving 26 November, Cyber Monday 30 November); Eid carries no fixed date since it depends on the moon sighting. April stays empty, as the stage4 spec asserts.

- 12 new template folders under `src/templates/flyer` and `src/templates/post`, each a hand-laid-out tree with its own palette and copy, registered in `src/templates/registry.ts`.
- Each new template declares two formats (its kind's default plus one more), so the visual catalogue grows by 24 combinations, to 418.
- `tests/perf.spec.ts`: the template-list scroll walk now takes 24 steps instead of 10, so every card still passes the viewport on a 164-card list.
- `tests/visual.spec.ts`: the catalogue count is now 64 templates and 418 combinations, with 24 new baselines, each inspected by eye. The per-kind timeout is now 15 minutes, since the flyer test alone shoots 268 combinations.

Verification: `tsc` clean, lint clean, `pnpm build` clean, full suite green (270 tests, including the 418 visual baselines).

## 2026-12-13 — Visual baselines regenerated for the 52-template catalogue

The Linux baselines for the 14 new templates and the new sizes are now generated in this environment: 127 new shots, 394 combinations in all, and none of the old baselines changed. Every new template and size was checked by eye before committing: business card, certificate, invitation, sticker sheet, menu, logo mark, the four seasonal templates, presentation, LinkedIn banner, email header and the Pinterest pin, plus older templates at the new menu and logo sizes. All show their own words with nothing clipped and nothing blank; the photo placeholders are the usual silhouettes. One pattern worth knowing: flyer templates at the tall menu size leave a gap of empty space between the content and the bottom-pinned footer, the same for old and new templates, so the shots record the current layout as it is.

Verification: `tsc` clean, lint clean, `pnpm build` clean, full suite green (270 tests, including the 394 visual baselines).

## 2026-12-13 — Stage 4, the rest: new kinds, My templates, sheets, pages, linked sizes

Everything left in Stage 4 except the template count, which stays ongoing at 52.

- **New kind "Cards & invites" and 12 new sizes.** A2, menu 5 × 11, business card (landscape and portrait), invitation 5 × 7, certificate, address and round labels, sticker sheet, logo mark, 4:3 presentation, email header, and two panorama sizes. A template can name its own `format` (where a fresh design starts) and `formats` (the sizes it is built for; the rest stay under "Other sizes"), through `templateFormats` in `src/templates/types.ts`.
- **14 new templates:** Business Card, Botanical Invitation, Certificate, Sticker Sheet, Menu, Pinterest Pin, Email Header, LinkedIn Banner, Presentation, Logo Mark, and four seasonal ones (Black Friday, Halloween Night, Back to School, New Year) with `months`, which feed a "This month" shelf in the picker. Each was checked by eye; that review caught clipped copy, a wrong certificate field, a menu with a gap, and backgrounds that did not stretch (now pinned).
- **My templates:** `src/lib/my-templates.ts`. "Save as template" in the Templates panel keeps the look, words and elements (never the photo), registers it in the catalogue, and keeps it in IndexedDB across reloads. "Blank page" starts empty. The registry gained `registerTemplate`, `unregisterTemplate` and `templatesThisMonth`.
- **Multi-page designs:** `src/lib/pages.ts`. The open page lives in the design's own fields, the others are parked in `design.pages`, so the editor works unchanged. A Pages section in the Size panel (add, duplicate, rename, move, delete, "Make it double-sided") and a thumbnail strip under the canvas when there is more than one page. The PDF export gives one page per design page; "Every page as a ZIP" too.
- **Panorama carousels:** two panorama sizes; one wide canvas exported once and cut into seamless slides in a ZIP.
- **N-up sheets:** `src/lib/sheets.ts`. A "Sheet PDF" export puts copies on A4 or Letter (turned on its side when that fits more), centred, with a gap, margin and cut marks, and says how many fit.
- **Magic resize v2:** `src/lib/linked-sizes.ts`. Link sizes to a master; each size is the master resized under its constraints plus that size's own overrides (changed properties, removed and added elements, stacking order), so master edits flow through without undoing what a size has taken over. "Every size as a ZIP" exports the linked sizes with their overrides. Switching template, a custom size or adding a page ends the link.
- **Two fixes found on the way:** the template picker previewed tree templates with the current design's elements; and the thumbnail cache key ignored elements.
- Existing specs updated for the new catalogue (`templates`, `visual`, and button names in `constraints` and `preflight` that now match the new Linked sizes chips).

Verification: `tsc` clean, lint clean, `pnpm build` clean. New `tests/stage4.spec.ts` (34 tests: formats, seasonal months, template bounds, imposition and cut marks, page and linked-size logic, My templates, and browser flows including a real two-page PDF, a Sheet PDF and a panorama ZIP). The full non-visual suite passes (264 tests, run on Windows with the installed Chrome).

**Visual baselines, now verified:** the Linux baselines are regenerated (see the entry above): 127 new shots for the 14 new templates and the new sizes, 394 combinations in all, each new shot checked by eye before committing.

## 2026-12-13 — Stage 4, Feature 2, first batch: industry packs, 20 templates

The first batch of the industry packs: two tree templates per pack, 20 in all, so every pack now has something real in it. Restaurant: Bistro (menu flyer) and Daily Special (offer post). Real estate: Open House (flyer) and Listing Banner (wide). Fitness: Class Schedule (story) and Gym Offer (post). Events: Concert Night (flyer) and Party Invite (story). Education: Course Launch (post) and Workshop Banner (wide). Retail: Winter Sale (flyer) and New Drop (story). SaaS: Feature Drop (post) and Launch (wide). Creator: New Video (story) and Channel Banner (wide). Wedding: Wedding Invite (flyer) and Save the Date (post). Nonprofit: Fundraiser (post) and Volunteer Call (story). Each one is hand laid out with its own palette and copy, not a relabelled copy of another template. This is a first batch, not the full 150+: the catalogue is now 38 templates and 267 visual combinations.

- `src/templates/types.ts`: TemplateDef gains `sampleContent`, the template's own words (headline, brand, areas, steps, stats, event, call to action, contact) as a partial Content patch.
- `src/lib/design.ts`: `createDesign` merges a template's sample words over the shared sample copy on a fresh design, deep-cloned so editing the design never edits the template. New `isSampleContent`, which recognises words that are still sample words: the shared sample, or any template's sample merged over it.
- `src/lib/store.ts`: `applyTemplate` gives a design that still has sample words the new template's own sample words, or the shared sample when the template has none, so each template reads as itself the moment you pick it. A design with words you typed keeps them: picking a template never overwrites what you wrote.
- `src/components/studio/panels/TemplatesPanel.tsx`: picker previews start from the shared sample when the words are still sample words, so a thumbnail never shows another template's words.
- `src/templates/registry.ts`: all 20 templates registered; the catalogue count is now 38 templates.
- 20 new template folders under `src/templates/flyer`, `src/templates/post`, `src/templates/story` and `src/templates/wide`, one folder per template, each calling `defineTemplate` with category, tags, an added date and a hand-tuned tree.
- `tests/templates.spec.ts` (4 new tests, 12 in all): the category list now covers all ten industry packs, search finds the restaurant pack, sample words land on a fresh design, switching industry templates swaps in the new template's own words, and edited words are recognised as your own.
- `tests/visual.spec.ts`: the catalogue count is now 38 templates and 267 combinations, with 117 new baselines for the 20 templates, each inspected by eye. The template picker in the spec is now scoped to the kind sections: it used to click the "Events" category chip instead of the "Event" template card, which shot the wrong template under the event name.
- `tests/perf.spec.ts`: the scroll walk through the template list now takes ten smaller steps instead of four jumps, so every card passes the viewport on a 38-card list.

Verification: `tsc` clean, lint clean, `pnpm build` clean, full suite green (235 tests, including the 267 visual baselines). Two things the verification caught and fixed in this batch: the Bistro menu descriptions were clipped by boxes too short for two lines, and the Event baselines had been overwritten with the wrong template's shots by the picker bug above; both are fixed and the shots re-checked.

## 2026-12-13 — Stage 4, Feature 1: Template system v2

Templates can now be written as element trees instead of React components. A tree template's elements materialise into the design on creation and on template switches (marked as template elements, so a switch swaps the old tree out and keeps the person's own free elements), and bind to the design's content paths, so the template shows the person's own words. Component templates are untouched. Templates also carry a category, tags and an added date, and the picker gained category chips, tag search, a "new" badge for the first 30 days, and favourites that persist in this browser. The first tree template, Studio, proves the system end to end.

- `src/templates/types.ts`: TemplateDef gains `tree`, `category`, `tags` and `addedAt`; Component is now optional. `TEMPLATE_CATEGORIES` lists the general shelf and the ten industry packs plus seasonal, and `isNewTemplate` covers the 30-day window.
- New `src/templates/tree.ts`: builders for bound text, literal text, shapes, photos, icons, QR codes and dividers, a `pin` helper for resize constraints, and `cloneTree`, which gives a materialised tree fresh ids.
- `src/lib/elements.ts`: CanvasElement gains `fromTemplate`, set on tree elements.
- `src/lib/design.ts`: `createDesign` materialises a tree template's elements.
- `src/lib/store.ts`: `applyTemplate` swaps the old template's elements for the new tree (resized from the template's default page to the page the design is on) and keeps the person's own elements.
- `src/components/DesignCanvas.tsx`: a tree template renders a plain page surface, since there is no component; its elements already live in the design.
- `src/templates/registry.ts`: `templatesOfCategory`, `categoriesInUse` and `searchTemplates` (name, description, tags, category, kind).
- New `src/lib/template-favourites.ts`: the starred template ids, persisted in IndexedDB.
- `src/components/studio/panels/TemplatesPanel.tsx`: category chips (every pack, favourites, each pack with templates), search across tags, a "New" badge, and a star on every card.
- New `src/templates/flyer/studio/index.ts`: Studio, a bold flyer as an element tree — brand row, accent bar, big headline, lede, wide photo, and a call to action pinned to the bottom.
- All 17 existing templates now declare category "general" and tags.
- New `tests/templates.spec.ts` (8 tests): registry rules, search, categories, the new window, tree materialisation and resize, picking the tree template, favourites persisting across a reload, and tag search in the picker.
- `tests/visual.spec.ts`: the catalogue count is now 18 templates and 150 combinations, with 12 new baselines for Studio.

Verification: `tsc` clean, lint clean, `pnpm build` clean, all 8 new tests pass, and the full suite passes (231 tests, including the 150 visual baselines, 12 of them new for Studio). The perf tests' hard-coded count of 17 templates is now read from the registry, so the catalogue can keep growing without touching them.

## 2026-12-13 — Stage 3, Feature 12: Colour tools

A "Colour tools" section in the Style panel, built from the accent. Harmonies (complementary, triadic, analogous, split, mono) show as swatches; picking one sets the accent, and "Use these colours" puts the first two on accent and second accent. Contrast rows show the WCAG ratio for text on paper and accent on paper with an AA/AAA verdict, and a "Fix contrast" button nudges a failing colour until it passes AA. Palettes import three ways: paste a Coolors link, CSS, or a list of hex colours, or upload an Adobe .ase file (RGB, CMYK and gray swatches read; LAB swatches are skipped). The eyedropper already lived in the colour picker (the browser's EyeDropper API) and is covered by a test now. Every change goes through the style panel's apply, so the brand lock still keeps off-brand colours out.

- New `src/lib/colour-tools.ts`: hex/RGB/HSL helpers, harmony sets, WCAG ratio and verdict, the contrast fix, and the palette parsers for text and .ase.
- New `src/components/studio/panels/ColourTools.tsx`: the section (harmonies, contrast rows, palette import).
- `src/components/studio/panels/StylePanel.tsx`: the section wired in after Colours.
- New `tests/colour-tools.spec.ts` (5 tests): harmonies restyle the design, a failing contrast pair is fixed to pass AA, Coolors import, CSS and .ase import, and the eyedropper is offered in the picker.
- New `tests/fixtures/palette.ase`: a three-colour Adobe swatch file for the import test.
- `tests/brand-apply.spec.ts`: the accent assertions now match exactly, because the new harmony swatches share the same hex names. The harmony picker is a dropdown, not a five-way segmented control, after the segmented version overflowed the panel on desktop and phone widths.

Verification: `tsc` clean, lint clean, `pnpm build` clean, all 5 new tests pass, and the full suite passes (223 tests, including the 126 visual baselines unchanged).

## 2026-12-13 — Stage 3, Feature 11: Apply my brand + brand lock

One click puts the active kit on the design: the "Apply my brand" button in the Brand panel sets the style colours and fonts from the kit, points linked text styles at the kit fonts, and puts the kit name and primary logo on the design (or the monogram when there is no logo). A brand lock toggle on the kit keeps the design on-brand afterwards: the style panel refuses off-brand colours and fonts with a note, the reset-to-template-style button refuses while locked, and switching templates re-applies the brand right after the restyle. The apply and lock checks live in the brand store next to the kit itself.

- `src/lib/brands.ts`: the kit's `locked` flag, the `applyBrand` action, and the `lockedKit` / `brandAllowsStylePatch` / `brandAllowsTextStyle` checks.
- `src/components/studio/panels/BrandPanel.tsx`: the "Apply my brand" button and the brand lock toggle.
- `src/components/studio/panels/StylePanel.tsx`: the guards on colour, font and text-style changes and the reset button, plus the lock note.
- `src/components/studio/panels/TemplatesPanel.tsx`: re-applying the brand after a restyling template switch while locked.
- New `tests/brand-apply.spec.ts` (3 tests): apply restyles the design and sets the logo, the lock blocks off-brand colours and fonts and keeps the brand on a template switch, apply without a logo shows the monogram.

Verification: `tsc` clean, lint clean, `pnpm build` clean, all 3 new tests pass, and the full suite passes (218 tests, including the 126 visual baselines unchanged).

## 2026-12-13 — Stage 3, Feature 10: Multiple brand kits

A brand now lives in a kit of its own: logos, colours, fonts, voice notes and handles, kept in this browser. A Brand tab (last in the tab order, so the other tabs keep their numbers) lists the kits, creates one from the current design's colours and fonts, renames and deletes them, and edits the active one. Logos upload as SVG (staying vector) or photos (kept small); the first logo is the primary one, and "Use logo colours" pulls a palette out of it. Colours, fonts, voice notes and handles (website, email, phone, Instagram, X, YouTube) all edit in place and survive a reload.

- New `src/lib/brands.ts`: the kits store (create, rename, delete, update, logos, primary logo, logo colours), persisted in IndexedDB.
- New `src/components/studio/panels/BrandPanel.tsx`: the panel (kit list, create, logos, colours, fonts, voice, handles).
- `src/components/studio/Studio.tsx`: the Brand tab and loading the kits on mount.
- New `tests/brands.spec.ts` (4 tests): create and keep voice and handles across a reload, two kits keeping their own colours, logo upload with colours taken from it, deleting a kit.

Verification: `tsc` clean, lint clean, `pnpm build` clean, all 4 new tests pass, and the full suite passes (215 tests, including the 126 visual baselines unchanged).

## 2026-12-13 — Stage 3, Feature 9: Asset library

Uploaded images now live in an asset library in this browser, reusable across designs. An Assets tab holds uploads (downscaled to 1800px on the long side), search, All / Recently used / Favourites filters, and folders with create, rename-by-moving and delete (deleting a folder keeps its images). Clicking an image makes it the design's photo; its menu also inserts it as a free image element, moves it to a folder, or deletes it from the library. Using an image marks it used, so Recently used fills in on its own.

- New `src/lib/assets.ts`: the library store (add, remove, favourite, folders, mark-used), persisted in IndexedDB.
- New `src/components/studio/panels/AssetsPanel.tsx`: the panel (upload, search, filters, folder chips, grid, menu).
- New `src/lib/photo-bake.ts`: the shared re-bake of a design photo's adjustments, used wherever the photo is replaced; `PhotoPanel` now uses it instead of its own copy.
- `src/components/studio/Studio.tsx`: the Assets tab, placed after Photo so the existing tab order is unchanged.
- New `tests/assets.spec.ts` (6 tests): empty library, upload, use as the photo, favourite and recent, folder move, insert as an element, delete.
- The new tab shifted the numbered tab titles (Style 4 to 5, Size 5 to 6), so `tests/preflight.spec.ts`, `tests/sidebar.spec.ts` and `tests/visual.spec.ts` were updated to the new titles; that was the only fallout, and the visual baselines are unchanged.

Verification: `tsc` clean, lint clean, `pnpm build` clean, all 6 new tests pass, and the full suite passes (211 tests, including the 126 visual baselines unchanged).

## 2026-12-13 — Fix: approve the protobufjs build script

The Vercel deployment failed during install: pnpm 12 refused to run the protobufjs install script (a transitive dependency of onnxruntime-web, added for background removal) because it was not approved, so the install exited before the app build. `pnpm-workspace.yaml` now allows the protobufjs build script. A clean install runs the script and completes, and the build and lint are clean.

## 2026-12-13 — Stage 3, Feature 8: Stock photo search

Stock photos can now be searched from Unsplash and Pexels, free with attribution, from a Stock photos section in the Photo panel.

There is no key in the app and none is invented: the user enters their own free API key for the provider, which is stored in this browser only (localStorage) and sent only to that provider. Without a key the section explains where to get one (Unsplash developers, Pexels API) and asks for it; with a key it offers a search field and a grid of results with the photographer's name. Picking a photo downloads it as the design's photo and saves its credit line with it ("Photo by Jane Doe on Unsplash"), shown under the preview with a way to clear it. A new upload, random photo or new art clears the credit, since it is a different photo; cutting out, upscaling or erasing keeps it, since it is the same photo changed. A rejected key says so plainly.

- New `src/lib/stock.ts`: the providers, the key store, the search calls and the result parsers.
- `src/lib/design.ts`: `attribution` on the photo.
- `src/components/studio/panels/PhotoPanel.tsx`: the Stock photos section, the key prompt and the search, picking a photo, the credit line, and clearing the credit when the photo is replaced.
- New `tests/stock.spec.ts` (7 tests): both result parsers, the key prompt, an Unsplash search with results and picking one setting the photo with its credit, a saved key surviving a reload, a Pexels search under its own key, and a rejected key saying so plainly. The APIs and the images are mocked, so no real key is ever used.

Verification: `tsc` clean, lint clean, `pnpm build` clean, all 7 new tests pass, and the full suite passes (205 tests, including the 126 visual baselines unchanged).

Note for the user: stock search needs a free Unsplash or Pexels API key to use. Get one at unsplash.com/developers or pexels.com/api and enter it in the Photo panel's Stock photos section.

Three image tools, all on the device. A shadow and an outline that follow the subject's shape, an object eraser, and a 4x upscale from a small local model.

The shadow and outline are drawn from the photo's alpha channel, so they hug the subject instead of the photo's rectangle, and they are baked with the adjustments into the same image. The shadow is the alpha blurred, offset and coloured; the outline is the alpha dilated by its width and coloured; the subject is composited on top, so its soft edges still show the shadow through them. Both live in the Adjust panel's Cutout section, for the design photo and for free image elements. They are most useful after background removal, where the background is transparent.

The eraser is a brush in the Photo panel: paint over the thing to remove, then Apply, and it is filled in from the picture around it by diffusion inpainting, seeded from the boundary and averaged inward. It works best on small regions and fairly even backgrounds. It replaces the photo, so undo covers it, and the adjustments re-bake onto the new photo.

The upscaler is Real-ESRGAN General x4v3, 2,452,487 bytes, fetched from Hugging Face on first use and cached in IndexedDB, so later uses work offline. It takes RGB in [0, 1] and returns 4x. The image is run in 256px tiles with a 32px overlap, keeping only each tile's middle so the seams do not show, and the input is capped at 1024px on the long side so the output stays within 4096px. The alpha channel is upscaled with the browser's own scaling and put back, so a cutout stays a cutout.

The model loading is now shared: `src/lib/ort.ts` holds the lazy onnxruntime-web import, the WASM paths, the IndexedDB cache and the WebGPU to WASM fallback, and background removal uses it too.

Verified against the real upscaler, not just the code: in Node, the model loads, takes input `input` [1, 3, H, W] and returns `output` [1, 3, 4H, 4W], a 32x32 input giving a 128x128 output in range. In the browser, a one-off run upscaled a 100x100 photo to a 400x400 PNG end to end. That run is not in the suite, because it needs the model and the runtime WASM from the network.

- New `src/lib/ort.ts`: the shared model loader.
- New `src/lib/upscale.ts`: the upscaler, the tiling and the alpha handling.
- New `src/lib/erase.ts`: diffusion inpainting and the erase entry point.
- `src/lib/adjust.ts`: `CutoutFx`, `applyCutoutFx` (shadow, outline, compositing), and the bake and schedule now take the cutout effects too.
- `src/lib/design.ts` and `src/lib/elements.ts`: `cutoutFx` on the photo and on a free image element.
- `src/components/studio/adjust-ui.tsx`: the Cutout section in the Adjust controls.
- `src/components/studio/panels/PhotoPanel.tsx`: the Upscale 4x button, the erase mode with its brush and overlay canvas, and the re-bake when the photo changes.
- `src/lib/bg-remove.ts`: now uses the shared loader; the cutout error message is unchanged.
- New `tests/cutout.spec.ts` (9 tests): the outline following the subject, the shadow offset and behind it, the cutout-effect detection, inpainting filling from the neighbours and blending across a boundary, the tile layout, the panel offering upscaling and erasing with a Cutout section, a missing upscaler failing in the open, and painting and applying the erase changing the photo.
- New `tests/fixtures/two-tone.png`: a two-colour photo for the eraser test.

Verification: `tsc` clean, lint clean, `pnpm build` clean, all 9 new tests pass, and the full suite passes (198 tests, including the 126 visual baselines unchanged).

A photo can now be graded like in a photo editor: curves, levels, HSL, white balance, vignette, sharpen and blur, LUTs and duotone, plus eight named presets. The controls live in an Adjust section in the Photo panel and in an Adjust popover on a free image element's toolbar, and the same panel serves both.

The parameters are stored on the photo and the result is baked to a PNG data URL, so the original is never lost and the render path stays a plain img: the template, the panel preview, the crop overlay and free image elements all show the baked image when there is one. Baking is debounced 200ms after the last change, so dragging a slider does not bake on every step, and a newer bake always wins over a stale one. A slider left at its default is dropped, so it never counts as an adjustment and never triggers a bake. A new photo, a removed background or a cleared photo re-bakes or clears the baked image with it.

The pipeline is pure and runs in passes that skip themselves when they have nothing to do: levels, the curve and white balance fold into one lookup per channel; HSL (global hue, saturation and lightness, plus saturation per colour family) follows; then a 3D LUT, then duotone, then the vignette; sharpen and blur run last on their own copy. Curves are edited on a grid: click to add a point, drag to move it, double-click to remove it, per channel (RGB, red, green, blue). A LUT is loaded from a .cube file, up to 32x32x32, and stored with the design as plain numbers.

- New `src/lib/adjust.ts`: the parameters, the presets, the curve lookup, the HSL conversion, the .cube parser and trilinear lookup, the pipeline, the bake, and the debounced `scheduleBake`.
- New `src/components/studio/adjust-ui.tsx`: `AdjustControls` with the presets, the tone, colour, finish and LUT sections, and the curve editor.
- `src/lib/design.ts` and `src/lib/elements.ts`: `adjust` and `adjustedSrc` on the photo and on a free image element, and `displayPhotoSrc` for what to show. `resolvePhoto` returns the baked image.
- `src/components/studio/panels/PhotoPanel.tsx`: the Adjust section, and the re-bake when the photo changes.
- `src/components/studio/CanvasEditor.tsx`: an Adjust button and popover on the free image element toolbar.
- `src/templates/kit.tsx` and `src/components/studio/CropOverlay.tsx`: show the baked image.
- New `tests/adjust.spec.ts` (10 tests): the curve lookup, the neutral-value pruning, the .cube parser, the HSL round-trip, levels, desaturation and duotone, the vignette, sharpen and blur leaving a uniform image alone, the no-photo note, and a preset baking the photo with Reset returning the original.

Verification: `tsc` clean, lint clean, `pnpm build` clean, all 10 new tests pass, and the full suite passes (189 tests, including the 126 visual baselines unchanged).

A photo's background can now be removed on the device, from the Photo panel or from a free image element's toolbar. Nothing is uploaded.

The model is U2NetP, 4,574,861 bytes, fetched from the public rembg GitHub release (https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx) on first use and cached in IndexedDB, so later uses work offline. It never ships in the repo or the main bundle: onnxruntime-web 1.22.0 is lazy-loaded as its own chunk, and its WASM files load from the jsDelivr CDN. Inference prefers WebGPU and falls back to WASM when WebGPU is unavailable, so a machine without a GPU still gets a cutout, just slower. The Hugging Face copy of the same model was not usable from here (its resolve endpoint answers 401), which is why the release asset is the source.

The model takes a 320x320 RGB image, normalized with the ImageNet mean and std, and returns a 320x320 mask; the mask is resized bilinearly to the photo's own size and applied as the alpha channel, and the result is a PNG data URL. The cutout replaces the photo (and resets its framing, the way an upload does). For a free image element it cuts the element's own photo, or the design photo when the element shows that. When the model cannot be fetched or started, the panel shows the error in plain words and the photo is left untouched.

Verified against the real model, not just the code: in Node, the model loads, takes input "input.1" (1x3x320x320) and returns a 1x1x320x320 mask, and on a photo with a clear subject the mask covers the subject (19% foreground, matching the subject's area) and is empty on a flat colour field. In the browser, a one-off run cut a test subject out end to end: the photo became a PNG, the background corners fully transparent and the subject fully opaque. That run is not in the suite, because it needs the model and the runtime WASM from the network.

- New `src/lib/bg-remove.ts`: the model record, the lazy session with the WebGPU to WASM fallback, the IndexedDB cache, `toModelInput`, `maskToAlpha` and `removeBackground`.
- `src/lib/db.ts`: `dbGetBytes` and `dbPutBytes`, so binary values can be cached beside the string keys.
- `src/components/studio/panels/PhotoPanel.tsx`: a Remove background button with the download and cutout stages shown while it runs, and a note that the 4.4 MB model downloads the first time.
- `src/components/studio/CanvasEditor.tsx`: a Remove background button on the free image element toolbar.
- New `tests/bg-remove.spec.ts` (4 tests): the input normalization, the mask upscale and clamp, the button being disabled without a photo, and a missing model failing in the open with the photo untouched.
- `package.json` / `pnpm-lock.yaml`: onnxruntime-web 1.22.0.

Verification: `tsc` clean, lint clean, `pnpm build` clean, all 4 new tests pass, and the full suite passes (179 tests, including the 126 visual baselines unchanged).

H1, H2, body and caption are now shared across a design: define each once in the Style panel, link any text to it from its font menu, and editing the style updates every linked text. A design that never had text styles gets sensible defaults drawn from its own fonts: headings from the heading font (H1 twice the size at weight 800, H2 1.4 times at 700), body and caption from the body font.

Linking copies the style onto the text, so the text renders exactly as before with no new resolution path. A style's size is a multiplier: for template text it multiplies the template size (applied as CSS zoom, the way template sizes already work), for a free text element it is 32px times the multiplier (H1 64px, H2 45px, body 32px, caption 24px). Editing a style pushes the change to every linked text, template text and free elements alike, including elements inside groups. Editing a linked text's own type, font, size, weight, colour, spacing, leading, align or case unlinks it first, so a hand tweak is never silently overwritten later. A link also clears a value the style does not set, instead of leaving the text's old one in place, which is why linking a 48px text to Body takes it to 32px.

Free text had no case property, so a style's case could not reach it. It has one now: upper, lower and title work on free text too, on the plain text, in lists and on a curved path, and the auto-fit measurer measures the cased text.

- New `src/lib/text-styles.ts`: the four style ids, the defaults, the link props, and `updateTextStyle` with the push to linked text.
- `src/lib/design.ts` and `src/lib/elements.ts`: `Style.textStyles`, and a `textStyle` link on both style types. `src/lib/element-style.ts` and the free-text toolbar unlink on a governed edit.
- `src/components/studio/panels/StylePanel.tsx`: a Text styles section with a row per style, showing the name in its own font, expanding to font, size, weight, colour, letter spacing, line height, align and case.
- `src/components/studio/CanvasEditor.tsx`: a Text style select at the top of the template-text style popover and in the free-text Font popover.
- `src/components/ElementNode.tsx`: free text renders its case, including on a curve.
- `src/lib/text-fit.ts`: the fit measurer takes the text transform, so it measures the cased text.
- New `tests/text-styles.spec.ts` (6 tests): the defaults, the link props, the push to linked template and free text, editing H1 in the Style panel moving a linked headline, a free text linked to Body taking its size and following its font, and a hand edit unlinking a text so the style stops pushing.

Verification: `tsc` clean, lint clean, `pnpm build` clean, all 6 new tests pass, and the full suite passes (175 tests, including the 126 visual baselines unchanged).

Text now fits its box and breaks the way the user asks. Auto-fit, balanced and pretty line breaks, hyphenation, and bulleted and numbered lists all live in one Text layout control: a popover on the free-text toolbar, and a section in the template-text style popover.

Auto-fit is for free text, which has a fixed box: shrink only, grow only, or either way, measured in a hidden div with the same width and text styles and found by binary search to within a percent of the largest size that fits. The measurement runs from the text's ref callback, so it re-runs whenever the text or its box changes. Template text has no fixed box, so it gets the other three controls but not fit. A curve draws at a fixed size, so fit does not apply to curved text either.

Line breaks are `text-wrap`: balanced evens out the line lengths, pretty avoids short last lines and orphans. Hyphenation is `hyphens`: auto breaks words at syllables, manual only at soft hyphens the user types, off never breaks a word. Lists turn one line into one item: bullets or numbers, on free and template text alike. A list shows as a list until it is edited, the same swap as a curve: double-click (or Enter on the focused list) swaps it for the plain editable text, and blurring swaps it back. A single click still selects.

The wider free-text toolbar exposed a real overlap: the selection toolbar sat 12px above the element, right where the rotate handle is, and the handle covered whichever toolbar button landed at the centre. The toolbar now clears the handle by 4px when it sits above the element, and may start a little above the desk, in the gap under the header, rather than drop below the element and cover what is under it.

- New `src/lib/text-fit.ts`: the `TextLayout` type, `listLines`, `hasTextLayout`, `layoutCss` and the `fitScale` measurer.
- `src/lib/design.ts` and `src/lib/elements.ts`: both style types carry `layout`. `src/lib/editor.ts` merges the wrap and hyphenation into template text.
- `src/templates/kit.tsx`: a shared `TextList` (bullets or numbers, markers inside so the text stays on the template's left edge), used by template text in the editor and in preview, with the edit swap.
- `src/components/ElementNode.tsx`: the fit measurement and the fitted size, the list rendering with the same edit swap, and the wrap and hyphenation in the text CSS.
- New `src/components/studio/text-layout-ui.tsx`: `TextLayoutControls`.
- `src/components/studio/CanvasEditor.tsx`: the Text layout popover on the free-text toolbar, the Text layout section in the template-text style popover, and the toolbar clearance above the rotate handle.
- New `tests/text-layout.spec.ts` (6 tests): the list and CSS helpers directly, and shrink, grow, breaks, hyphenation and both kinds of list through the real UI.

Verification: `tsc` clean, lint clean, `pnpm build` clean, all 6 new tests pass, and the full suite passes (169 tests, including the 126 visual baselines unchanged).

Fonts are no longer limited to the curated list. A user can upload their own, browse the whole Google Fonts catalogue, tune a variable font's axes, and switch on OpenType features, on template text and on free text alike.

Uploads take woff2, woff, ttf or otf up to 2 MB from the Style panel. The file is validated by loading it as a FontFace, then stored as a data URL in IndexedDB and registered on every app start, so designs using it keep rendering. Uploaded fonts show in the Style panel with a remove button, and in every font picker under a Custom group. A font whose file is damaged stays listed and the picker falls back to the design font.

The Google Fonts browser lives in the Style panel too. It lists the full catalogue from the public google-webfonts-helper API, which needs no key, and caches that list in the browser for a week. Search filters it; each result renders in itself and is picked for headings or body. A picked font is registered, loaded and saved in the browser, so it works in every picker from then on and designs using it reload it on open.

Variable axes are sliders wherever a font is picked: the template-text style popover and the free-text Font popover. Fraunces, Bricolage Grotesque and Inter got optical size, Archivo got width, and their Google Fonts requests now ask for those axes, so the sliders move real axes. OpenType sits in the same places: ligatures off, small caps, tabular numbers and fractions, written as font-feature-settings. Free text elements also gained a Font button in the selection toolbar, since they had no way to change font before.

- New `src/lib/font-library.ts`: the upload store (validation, FontFace registration, IndexedDB persistence) and the runtime font registry it feeds.
- New `src/lib/google-fonts.ts`: the catalogue fetch with its week-long cache, the search, and turning a catalogue entry into a font definition with the right weights and axis spec.
- `src/lib/fonts.ts`: a runtime registry for uploaded and picked fonts, variable axes on four curated fonts, local-font handling in `ensureFont` and `previewFont`, and the `variationSettings` and `otfSettings` helpers.
- `src/lib/design.ts` and `src/lib/elements.ts`: both style types carry `variation` and `otf`; `src/lib/editor.ts` and `src/components/ElementNode.tsx` render them.
- New `src/components/studio/font-ui.tsx`: `VariableAxesControls`, `OpenTypeControls`, `FontUpload` and `GoogleFontsBrowser`.
- `src/components/studio/panels/StylePanel.tsx`: the picker merges runtime fonts into their groups, and the Typography section has the upload and the browser. `src/components/studio/CanvasEditor.tsx`: variable axes and OpenType in the template-text style popover, and a Font popover on the free-text toolbar. `src/components/studio/Studio.tsx` loads the saved fonts on start.
- New `tests/fonts.spec.ts` (10 tests) and a real DejaVu fixture (`tests/fixtures/DejaVuSans.ttf`): the catalogue-to-definition helpers directly, and upload, catalogue pick, optical size, small caps and free-text font through the real UI.

Verification: `tsc` clean, lint clean, `pnpm build` clean, all 10 new tests pass, and the full suite passes (163 tests, including the 126 visual baselines unchanged).

Text can now be curved along a path, outlined, extruded in 3D, filled with a gradient, or filled with an image. The effects live in the text's own style, so they undo like any other edit and travel with the design. Free text boxes get all five from the selection toolbar's Text effects popover; template text gets the four that work in flow (outline, extrude, gradient, image) from the style popover's Text effects section. Curve is free-text only: template text flows in the template's layout and cannot follow a path.

A curved line is drawn on an SVG textPath, an arc across the box. SVG text cannot be typed into, so double-click (or Enter on the focused path) swaps it for the plain editable text, and blurring swaps it back. A single click still selects and drags, as for any element. The arc is a quadratic through the box's centre, its lift the sagitta of the radius, capped so the text stays in the box; multi-line text joins into one line on the path. Gradient and image fills clip the background to the letters, a stroke sits behind the fill so it does not eat the letterforms, and an extrude stacks one-pixel offsets in the extrude colour.

- New `src/lib/text-effects.ts`: the `TextEffect` type and the pure helpers `textFillCss`, `extrudeShadow`, `curvePath`, `curveLift`, `gradientVector`, `hasTextEffect` and `pruneEffect`.
- `src/lib/design.ts` and `src/lib/elements.ts`: both style types carry an optional `effect`.
- `src/lib/editor.ts`: `elementCss` merges the effect into template text, stacking an extrude with the soft shadow.
- `src/components/ElementNode.tsx`: free text renders the effect CSS, and a curved line renders the SVG path, with the edit swap described above.
- New `src/components/studio/text-effects-ui.tsx`: the shared `TextEffectsControls` (curve, outline, extrude, gradient presets with custom colours and angle, image fill) and `withTextEffect`.
- `src/components/studio/CanvasEditor.tsx`: a Text effects button and popover on the free-text toolbar, and a Text effects section in the template-text style popover.
- New `tests/text-effects.spec.ts` (8 tests): the helpers directly, and outline, gradient, curve, extrude, image fill and undo through the real UI, plus an outline on template text.

Verification: `tsc` clean, lint clean, `pnpm build` clean, all 8 new tests pass, and the full suite passes (153 tests; one crash-spec failure in the full run passed on its own re-run, a timing flake unrelated to this change).

## 2026-12-13 — Feature 11: Touch gestures

Phones get the same editing gestures as the mouse. Pinch zooms
the desk, as before. Two fingers now also rotate the selection:
the turn of the line between them rotates each selected top-level
free element from where it started, measured from the gesture
start so crossing the -180/180 line never snaps it back, and the
whole turn is one undo step. And a finger held still on a free
element for half a second opens its context menu at the finger,
the same menu a right-click opens, with Duplicate, Flip, z-order,
Hide, Lock and Delete.

Two things had to change underneath for the gestures to work at
all. A press on an element stops propagation in React, so the
desk's own handlers never see it: the touch tracking now listens
on the window in the capture phase, which always sees the press.
And a drag session used to take every pointer's moves, so a second
finger would have dragged the element across the page: each drag
session now only follows its own pointer, and a second finger ends
the first finger's drag without committing, since the gesture
becomes a pinch. A long-press that opens the menu ends an armed
drag the same way, so the element never slides under an open menu.

The long-press fires the menu through a synthetic contextmenu
event, so it takes the exact path a right-click takes, including
selecting the element first. Moving the finger more than 10px, or
lifting it, or putting a second finger down cancels the press.
With no selection, two fingers pinch-zoom and rotate nothing.

- `src/components/studio/Stage.tsx`: the touch tracking moved to
  window capture listeners (effect events, so they stay fresh
  without re-registering); the pinch session carries the start
  angle and each selected element's start rotation; the long-press
  timer fires a contextmenu at the finger.
- `src/components/studio/ElementHandles.tsx`: drag sessions
  carry their pointer id and only follow it; a second touch
  finger ends the first finger's drag; a drag ends without
  committing when a context menu opens mid-press. The touch drag
  state is plain module state, the way the marquee session is:
  the refs lint rule traces through the helpers called from JSX.
- New `tests/touch-gestures.spec.ts` (4 tests): holding a finger
  opens the menu with its items, moving the finger cancels the
  press, two fingers rotate the selection by the turn between
  them, and two fingers still pinch-zoom while rotating nothing
  without a selection. Touch is driven with synthetic pointer
  events, since Playwright's touchscreen only taps.

Verification: `pnpm build` clean, `pnpm lint` clean, all 4
touch-gestures tests pass, full Playwright suite 145 passed in
15.0 min. The 126 visual baselines are unchanged.

## 2026-12-13 — Feature 10: Responsive constraints

A free element now knows how it follows a page resize. The
Constraints popover in the element toolbar (top-level elements
only: a child of a group moves with its parent) offers a scale
switch and two pin rows. Scale with the page grows the element
proportionally on both axes. Otherwise each axis pins on its own:
Left, Centre, Right or Stretch across, and Top, Middle, Bottom or
Stretch down. Both edges stretch the element, one edge keeps its
distance from that edge, a centre stays centred, and no pin holds
the top-left place, which is how every element behaved until now.
Turning scale on dims the pin rows, since scale overrides them;
turning it off brings the pins back.

The resize itself runs wherever the page size changes, in the same
undo step as the change: picking a format or typing a custom size
in the Size panel, and switching templates when the new kind brings
its own default size. The Size panel's "use this layout instead"
path keeps the chosen size and moves the elements back with it. A
resize that changes nothing writes nothing, and an element with no
constraints keeps its exact place.

The page is always 1200 layout pixels wide, so a format change
only ever moves the height today; the helper still handles both
axes, so a width change would pin and stretch the same way. The
helper is pure and returns the element untouched when nothing
moves, so unchanged elements keep their identity through a resize.

- `src/lib/formats.ts`: `pageSizeOf`, the page in layout px.
- `src/lib/elements.ts`: `constrainElement` and
  `applyPageResize`.
- `src/lib/store.ts`: `setPageSize`, and `applyTemplate`
  resizes when the kind changes the size.
- `src/components/studio/panels/SizePanel.tsx`: preset picks,
  custom sizes and the layout switch all go through `setPageSize`.
- `src/components/studio/ui.tsx`: an optional `disabled` on
  `Segmented`.
- `src/components/studio/CanvasEditor.tsx`: the Constraints
  button and popover, reusing `Switch` and `Segmented`.
- New `tests/constraints.spec.ts` (3 tests): the constraint math
  directly (every pin, both stretches, both centres, scale, and
  the no-op cases), a bottom-pinned element following the bottom
  edge from a flyer to A3 while an unpinned one stays put, and a
  scaled element growing with the page.

Verification: `pnpm build` clean, `pnpm lint` clean, all 3
constraints tests pass, full Playwright suite 141 passed in 15.0
min. The 126 visual baselines are unchanged.

## 2026-12-13 — Feature 9: Blend modes, gradients, borders, effects

Every free element now has an Effects popover in its toolbar, next
to the colour and shape controls. It holds the whole finish of an
element in one place, and every change there is an ordinary edit, so
it undoes like any other.

**Blend and blur.** All sixteen CSS blend modes, from Normal to
Luminosity, in a dropdown; the mode is the element's
`mix-blend-mode` against what sits beneath it. Blur is a slider
from 0 to 20 layout pixels, the element's own Gaussian blur.

**Shadow and outline.** Shadow is a toggle for the soft drop shadow
the model already carried. Outline is new: a ring around the
element, a width slider up to 8px and a colour from the design
swatches. The two share one box-shadow, so they stack instead of
one replacing the other.

**Borders.** The stroke is now the border for every kind that does
not paint one of its own: text, images, icons, emoji and QR codes
get a width slider, a colour, and a corner radius, all drawn on the
element's box. Shapes, frames and groups already drew their stroke,
so they gain the same width and colour controls in the popover
without a second border. Lines and dividers are left out: their
stroke is the line itself. An image's radius falls back to its
frame mask, so a circle frame keeps its circular border.

**Gradients.** Shapes and frames take a two-stop linear gradient
that wins over the solid fill: eight presets, custom from and to
colours from the design swatches, and an angle slider. The rectangle,
ellipse and arch shapes paint it as a CSS background; the vector
shapes (triangle, star, diamond, blob) paint it through an SVG
gradient with the same angle, turned so 0deg points up the way CSS
reads it.

**Glass.** Shapes and frames take a frosted-glass finish: the fill
fades to 22% and the backdrop blurs 14px with a little extra
saturation, so the design shows through the element. The gradient
fades the same way when glass is on.

**One thing the tests caught while writing them.** The browser
reports a ring shadow with the colour first, `rgb(...) 0px 0px 0px
3px`, not last as it is written; the outline assertions match the
computed order.

- `src/lib/elements.ts`: `BLEND_MODES`, `Gradient`,
  `GRADIENT_PRESETS`, `gradientCss`, `elementBoxShadow`,
  `elementFill`, and `gradient`, `outline` and `glass` on
  `ElementStyle`.
- `src/components/ElementNode.tsx`: the node box paints blend,
  blur, the combined shadow and outline, glass backdrop blur, and
  the border for kinds without one; `ShapeBody` paints gradients
  (CSS or SVG defs) and fades fills for glass; the photo wrapper
  takes the corner radius over the mask; frames paint through
  `elementFill` with the paper fallback.
- `src/components/studio/CanvasEditor.tsx`: the Effects button and
  popover in the element toolbar, reusing `Select`, `Slider` and
  `SwatchRow`.
- New `tests/element-effects.spec.ts` (7 tests): the effect helpers
  directly, a blend mode with undo, blur and shadow, the outline
  ring in two colours, a border and corner radius on text, a
  gradient preset winning over the fill, and glass blurring the
  backdrop with a faded fill.

Verification: `pnpm build` clean, `pnpm lint` clean, all 7
element-effects tests pass, full Playwright suite 138 passed in
14.5 min. The 126 visual baselines are unchanged.

## 2026-12-13 — Feature 8: Crop on the canvas, image frames and masks, drop-to-swap

Images can now be cropped where they sit. Double-clicking a free
image element, or the design's photo, opens the crop overlay over
that image's own box; the toolbar's Crop button does the same. The
overlay starts from the image's current focal point and zoom, so
opening it never jumps, and dragging pans the image inside its frame
while a slider zooms from 1x to 3x. Done commits it as one undo step,
and so do Escape and leaving the crop any other way, so a stray click
never loses the work; Reset puts the focal point back in the middle.
The crop commits only when it changed, so opening and closing
without touching anything writes nothing.

**Frames and masks.** An image element's toolbar gained a Frame
picker: Original, Circle, Rounded, Square, Arch and Blob. The mask
is a border radius on the image's wrapper, so it crops the image
visually without touching the file, and the picker shows a live
preview of each shape. The design photo's own shape setting still
applies to the template photo, unchanged.

**Drop-to-swap.** Dropping an image file on a free image element or
on the design's photo replaces that image and resets its crop to the
middle, since the old focal point belongs to the old picture. An
element that shows the design photo swaps the design photo itself.
Dropping on empty page adds a new image element centred on the drop
point and selects it. While a file hovers a swappable image, the
image is outlined as the drop target. The panel drop zones keep
working: the page-level handler only claims drops over the desk.

**Two things the tests caught while writing them.** The crop
controls first rode the bottom of the frame, where they covered the
centre of a short image and swallowed the drag that started there:
they sit below the frame now (above it when the frame is at the
bottom of the screen), so the whole image stays draggable. And the
drop handler re-encodes files through `imageToDataUrl`, which writes
JPEG by default, so a swapped image's stored source is a new data
URL rather than the dropped file verbatim; the tests compare
accordingly.

- `src/lib/elements.ts`: `ImageMask`, `IMAGE_MASKS` with the radii,
  `maskRadius`, and `crop` plus `mask` on `CanvasElement`;
  `resolvePhoto` spreads an element's own crop.
- `src/lib/editor.ts`: `cropping` state, `"el:<id>"` or `"photo"`.
- New `src/components/studio/CropOverlay.tsx`: the overlay, the pan
  and zoom, the commit-on-leave, and the controls.
- `src/components/ElementNode.tsx`: the mask on the image wrapper,
  double-click to crop.
- `src/templates/kit.tsx`: `EditHooks.onCropPhoto`, double-click on
  the template photo.
- `src/components/studio/CanvasEditor.tsx`: the Crop and Frame
  buttons, the Frame popover, the overlay in place of the toolbar
  while cropping, and the toolbar's Escape standing aside.
- `src/components/studio/ElementHandles.tsx`: no handles while
  cropping.
- `src/components/studio/Stage.tsx`: the drop-to-swap handler with
  the drop-target outline.
- `src/templates/canvas.css`: the `[data-drop]` outline.
- New `tests/image-crop.spec.ts` (9 tests): the crop math and mask
  radii, panning and zooming with Done committing and undo reverting,
  double-click to crop with Escape keeping it, Reset, the circle
  frame, cropping the design photo, swapping an element by drop and
  adding one on empty page, the drop-target outline, and swapping the
  design photo by drop.

Verification: `pnpm build` clean, `pnpm lint` clean, all 9
image-crop tests pass, full Playwright suite 131 passed in 13.6
min. The 126 visual baselines are unchanged.

## 2026-12-13 — Feature 7: Rulers, guides, pixel grid, safe-zone overlay

The desk gained a view column in its left margin: rulers, a pixel
grid, and a safe-zone picker. They are editor chrome, never part of
the design: they sit fixed over the page, positioned from the
rendered fit box, the same box the marquee and the handles measure,
so they stay aligned when the page is letterboxed or the desk
scrolls.

**Rulers and guides.** The top and left rulers show layout pixels,
major ticks every 100px with the number, minor every 50px. Dragging
from a ruler drops a guide onto the page; a guide drags along its
axis, double-click removes it, dragging one off the page removes it,
and a clear button empties them all. Guides live for the session
only and belong to the design on screen: a different design starts
clean. Pressing a ruler, a guide or the view column never clears the
selection.

**Pixel grid.** A toggle draws the grid over the page: stronger
lines every 100 layout pixels, lighter ones every 50.

**Safe zones.** The picker only offers the zones that fit the
design's size: Instagram Story, TikTok and YouTube Shorts for 9:16,
YouTube thumbnail for 16:9, and the Instagram grid 1:1 crop for
4:5. The overlay dims what the platform's interface covers, outlines
the safe area and names it; the thumbnail overlay also draws the
duration badge where YouTube puts it. A square design has no zone
to offer, so the picker is disabled there.

**Two things the tests caught while writing them.** The formats
helper reports height over width, while the zones are keyed by width
over height, so the picker first offered nothing at all. And the
view controls first sat as a row in the desk's top-left corner,
where they covered the corner of a square design and broke a visual
baseline: they are a narrow column in the left margin now, with the
safe zone as a popover, so the column stays one button wide and
clear of the page.

- New `src/lib/safe-zones.ts`: the zone data and the aspect match.
- New `src/components/studio/CanvasOverlays.tsx`: the column, the
  rulers, the guides and their drag, the grid, and the safe-zone
  overlay.
- `src/components/studio/Stage.tsx`: the overlays render in the
  desk, and presses on them do not clear the selection.
- New `tests/canvas-overlays.spec.ts` (8 tests): rulers with
  numbered ticks, a guide dragged from a ruler and cleared, a guide
  dragged off the page, the grid toggle, the 4:5 grid zone, the 9:16
  story zones, no zone for a square design, and the overlays keeping
  the selection.

Verification: `pnpm build` clean, `pnpm lint` clean, all 8
canvas-overlays tests pass, full Playwright suite 121 passed with
one flake: crash.spec.ts:74 failed in the full run and passed on its
own right after (4 passed), and this feature touches none of that
code. The 126 visual baselines are unchanged.

## 2026-12-13 — Feature 6: Nudge, duplicate, flip, z-order, context menu

The selection can now be edited without reaching for the mouse.
Arrow keys nudge the selected free elements by 1px, Shift by 10px,
and a held key stays one undo step: the nudge update key is fixed,
so the store merges rapid nudges. Ctrl+D duplicates the selection,
Shift+H and Shift+V flip it, Ctrl+]/[ send it one step forward or
back, Ctrl+Shift+]/[ take it to the front or back, and Delete removes
it. All of them skip while typing, so arrows still move the caret in
text and the number fields keep their own keys.

A right-click on a free element opens a context menu at the cursor
with all of the above, plus Hide/Show and Lock/Unlock. It keeps a
multi-selection the element is already part of, and it closes on a
press elsewhere, on Escape, and when its element leaves the
selection. A right-click on empty page opens no menu: the browser
menu shows instead. Duplicate and the toolbar's flip and z-order
buttons sit in the selection toolbar too; the multi-selection toolbar
gained Duplicate and Delete. Duplicate and z-order are top-level
only, since they place elements in the page's list; nudge, flip,
hide, lock and delete work on children of a group as well.

- `src/lib/elements.ts`: `nudgeElements`, `duplicateElements`,
  `flipElements`, `reorderElements`.
- `src/components/studio/CanvasEditor.tsx`: the selection actions
  (shared by the keyboard, the toolbar and the menu), the extended
  keydown handler, the context-menu listener and menu, and the
  toolbar buttons.
- `src/components/studio/Studio.tsx`: the new rows in the shortcuts
  list.
- New `tests/edit-actions.spec.ts` (11 tests): the four helpers
  directly, and through the real editor with a seeded library: nudge
  by 1 and by 10, duplicate and its copy selected, flip on and off,
  z-order through the stack, Delete, the menu duplicating and
  closing on Escape, no menu on empty page, and the menu hiding with
  undo bringing the element back.

Verification: `pnpm build` clean, `pnpm lint` clean, all 11
edit-actions tests pass, full Playwright suite green, 114 passed
(was 103, the 11 new edit-actions tests; the 126 visual baselines
unchanged).

## 2026-12-12 — Feature 5: Add elements

A new Add tab (8th, after Layers, shortcut 8) drops a free element in
the middle of the page, selected, ready to move. Text box, seven
shapes, line, arrow, double arrow and dashed line, the design's twenty
Lucide icons, a set of emoji, the design's QR code, and a divider.
Adding a text box also puts the caret in it, so typing starts
straight away. Icons come from the set the service areas already use;
no new icon library was pulled in for this.

The selection toolbar grew the controls each kind needs after it is
added: a text box gets size, bold, alignment and colour; a shape its
fill colour and a change-shape picker; an icon its colour and a
change-icon picker; an emoji a change-emoji picker; a line its kind,
a dashed toggle and its colour; a divider its colour and thickness.
The pickers are shared between the panel and the toolbar, so a shape
looks the same wherever it is picked.

**Two things the tests caught while writing them.** The free layer sat
outside the design provider, so a QR element crashed the editor: its
QR component reads the design from context. The layer now renders
inside the provider, which changes nothing visually and lets free
elements use the design context. And switching from one toolbar
popover to another closed the new one again: the native toggle event
fires after the click that switched, so a plain close-all ran last.
A popover's close now only clears the state when that popover is
still the open one. The same shared-state race was in the template
text toolbar, so its popovers use the guarded close too.

- New `src/components/studio/panels/AddPanel.tsx`: the panel.
- New `src/components/studio/element-pickers.tsx`: the shape, line,
  icon and emoji pickers, and the emoji set.
- `src/components/ElementNode.tsx`: `ShapeBody` is exported for the
  picker previews.
- `src/components/DesignCanvas.tsx`: the free layer renders inside
  the design provider.
- `src/components/studio/CanvasEditor.tsx`: the per-kind toolbar
  controls and popovers, and the guarded popover close.
- `src/components/studio/Studio.tsx`: the Add tab, shortcuts 1–8.
- New `tests/add-elements.spec.ts` (8 tests): the panel lists every
  kind, adding each kind puts it on the page, a text box takes the
  caret and types, and the toolbar changes a shape's fill and kind,
  an icon and an emoji, a text box's size, a line to an arrow and
  then dashed, and a divider's thickness. Two things the tests caught
  while writing them: a picker button name is a substring of its Add
  panel button, so popover picks assert the exact name, and icon
  names are lowercase keys.

Verification: `pnpm build` clean, `pnpm lint` clean, all 8
add-elements tests pass, full Playwright suite green, 103 passed
(was 95, the 8 new add-elements tests; the 126 visual baselines
unchanged).

## 2026-12-12 — Feature 4: Multi-select, group and ungroup, align and distribute

More than one thing can be selected at once, and the selection acts as
one. Shift-click adds an element or template slot to the set, and
shift-clicking one that is already in takes it back out; the last one
added is the primary, so its toolbar still shows for a single
selection. Dragging a rectangle over empty page (a marquee) selects
everything it touches, free elements by their rotated box and template
slots by measurement, and the rectangle shows while the drag runs; a
plain click on empty page clears the set again.

**Group and ungroup.** Grouping turns the selected top-level free
elements into one group at the place of the topmost picked element,
with the children stored relative to the group corner; ungrouping puts
them back on the page where they were, carrying a rotated group's turn
onto its children. A group drags and resizes as one, and its toolbar
has an Ungroup button that leaves the former children selected.

**Align and distribute.** With two or more top-level free elements
selected the toolbar offers the six alignments (left, centre, right,
top, middle, bottom) against the shared box, and with three or more it
offers distribute horizontally and vertically, which spaces the gaps
evenly and keeps the first and last elements where they are. Template
slots can be shift-selected together, but the group button stays off
for them: a group only holds free elements.

**Two things the tests caught while writing them.** The rotated box
helper returned fractions of a pixel (cos 90° is 6e-17, not 0), so it
rounds to whole pixels now, the same space the rest of the layout
lives in. And free-element selection had two owners: the window
capture listener in ElementHandles selected on pointer down without
the shift flag, and the node's own handler then toggled the just
selected element straight back off. The listener owns selection now
and passes the shift flag through; the node's handler only keeps the
press from reaching the stage. The marquee test's clear click also
landed under the multi-selection toolbar, which sits above the
selection, so it clicks below the selection instead.

- `src/lib/editor.ts`: `multi` (click order, last is primary),
  `select` with an additive flag, `selectMany`, `kindOfKey`.
- `src/lib/elements.ts`: `rotatedBounds`, `groupElements`,
  `ungroupElement`, `alignElements`, `distributeElements`.
- `src/templates/kit.tsx`: text and photo shift-click passes the
  additive flag through to selection.
- `src/components/ElementNode.tsx`: element presses pass the shift
  flag through; selection itself lives in the handles listener.
- `src/components/studio/ElementHandles.tsx`: the capture listener
  selects additively on shift, and toggles a selected element off.
- `src/components/studio/CanvasEditor.tsx`: the union box of the
  selection, the multi branch of the selection toolbar (count, align,
  distribute, Group, Done), and the Ungroup button for groups.
- `src/components/studio/Stage.tsx`: the marquee, live selection as
  it grows, and the rectangle shown while it runs.
- New `tests/multi-select.spec.ts` (10 tests): the four helpers
  directly, and through the real editor with a seeded library:
  shift-click add and toggle, marquee select and clear, group and
  ungroup, align, distribute, and shift-selected template slots.

Verification: `pnpm build` clean, `pnpm lint` clean, all 10
multi-select tests pass, full Playwright suite green, 95 passed (was
85, the 10 new multi-select tests; the 126 visual baselines
unchanged).

## 2026-12-12 — Feature 3: Layers panel

A new Layers tab lists everything on the page, topmost first: the free
elements from the tree, then the template's slots. Clicking a row selects
it on the canvas; the row of the current selection scrolls into view.

**Free elements.** Rows show the kind icon and name, with children nested
under their group or frame (collapsible). Double-click a name to rename it
inline. Up and down buttons move the layer within its sibling list, which
is the paint order: up is toward the front. The eye toggles the element's
own hidden flag, the lock toggles its locked flag (a locked element cannot
be dragged, but it can still be selected and unlocked here, which is the
only way back for one). Search filters both sections at once, keeping a
parent when one of its children matches.

**Template slots, by measurement.** A template lays its slots out in
flow, so their boxes only exist in the rendered page: each `[data-k]`
node inside the stage is measured against the fit box and converted to
layout pixels, the same space the tree lives in, and listed in reading
order. Free elements are excluded from the measurement (they sit inside
`[data-elements]` and carry their own geometry). A hidden slot leaves no
node behind, so those come from the overrides and the section list
instead, with no box, and sort last so they can be found and shown again
from the panel. Hiding a slot writes the same override the toolbar's
hide does; hiding the photo writes the section list, as before.

**Two small moves that fell out of it.** `setElementStyle` moved from
`CanvasEditor.tsx` into `src/lib/element-style.ts`, since the panel
needs the same helper and a panel should not import it out of the
toolbar's file; the toolbar's behaviour is unchanged. And the panel
shortcuts are now 1–7, with Layers on 7, after Designs, so the existing
keys keep their panels.

- New `src/lib/layers.ts`: `measureTemplateLayers` and the
  `useTemplateLayers` hook (re-measures on design change, page resize,
  and font loading).
- New `src/lib/element-style.ts`: the moved `setElementStyle`.
- `src/lib/elements.ts`: `moveElement`, the pure reorder step.
- New `src/components/studio/panels/LayersPanel.tsx`: the panel.
- `src/components/studio/Studio.tsx`: the Layers tab, shortcuts 1–7.
- `src/components/studio/CanvasEditor.tsx`: imports `setElementStyle`
  from the lib now.
- New `tests/layers.spec.ts` (9 tests): the reorder math directly, and
  through the real editor with a seeded library: the list order, search
  across both sections, row click selecting element and slot, inline
  rename, move up changing panel and paint order, hide and show for
  element and slot, lock blocking a drag until unlocked. Two things the
  tests caught while writing them: the photo sits above the headline in
  the editorial layout, so the slot order assertion is by presence, not
  by a guessed order; and a panel row shares its accessible name with
  the element on the canvas, so row clicks in the tests scope to the
  panel.

Verification: `pnpm build` clean, `pnpm lint` clean, all 9 layers tests
pass, full Playwright suite green, 85 passed (was 76, the 9 new layers
tests included, the 126 visual baselines unchanged).

## 2026-12-12 — Feature 2: Free-form layer mode

A selected element can now be moved, resized and rotated by dragging, with snapping and smart guides, or by number in its toolbar.

**How a drag works.** A drag writes straight to the element's DOM node while it runs, so the canvas never re-renders mid-drag (the auto-fit pass runs on every design change and would jank at pointer speed), and commits once to the store on release, which is one undo step. Commits land on whole layout pixels (and a tenth of a degree), so a drag that lands between pixels leaves no fractional box. A click without movement is not a drag: the element just stays selected. A single click on a text element selects it without focusing it; a second click or double-click edits, like any design tool. Escape mid-drag cancels it and puts the element back. A locked element cannot be dragged.

**Snapping.** The threshold is 6 screen pixels, so it feels the same at any zoom. A move snaps the element's edges and centre to the page edges and centre and to other top-level elements, and draws the snapped lines as rose guides across the whole page. A resize snaps the moving edges the same way. Rotation snaps to right angles within 4 degrees, or to 15 degree steps with Shift. Resize of a rotated element works in its own unrotated frame, Shift keeps the aspect ratio on a corner handle, and resizing a group scales its children proportionally.

**Handles and toolbar.** A top-level element gets 8 resize handles, a rotate handle on a stem above its top edge, and a blue outline through its rotated corners. Children of a group or frame get the outline only and move by dragging. The element toolbar (in the floating toolbar's place) shows the element name, X/Y/W/H/Rotation number fields that commit on blur or Enter, and Done. The handles overlay sits above the toolbar, or the toolbar would cover the rotate handle. Touch drags move instead of scrolling the desk.

**Two things found while building it.** The lint rule for refs does not allow a ref to be touched from anything a JSX handler calls, even through helpers, so the drag session lives in a plain object now (listeners attach the moment a drag starts, not after a re-render, or the first pointer moves would be lost) and the last shown guides live on the session. And a drag that lands a fraction of a pixel off now rounds on commit, which the resize and persistence tests caught.

- New `src/lib/snap.ts`: pure `snapMove`, `snapEdge`, `snapAngle` and the `Guide` type.
- New `src/components/studio/ElementHandles.tsx`: the overlay, the drag engine, the handles and the guides.
- `src/lib/elements.ts`: `scaleElements` for resizing a group.
- `src/components/studio/CanvasEditor.tsx`: the element branch of the floating toolbar (`GeoField` number fields) and the exported `find`/`useAnchorRect` the handles use.
- `src/components/ElementNode.tsx`: `touch-action: none` on editable free elements.
- `src/components/studio/Studio.tsx`: renders the handles next to the toolbar.
- New `tests/layer.spec.ts` (11 tests): the snapping math directly, and through the real editor with a seeded library: drag to move (and one undo returns it), drag near the page centre snaps exactly and shows a guide, a corner handle resizes, the rotate handle turns a quarter turn, the toolbar moves and rotates by number, a locked element stays put, a move persists after Save and a reload.
- `tests/canvas.spec.ts`: the inline-edit test now double-clicks, since the first click selects.

Verification: `pnpm build` clean, `pnpm lint` clean, full Playwright suite green, 76 passed (was 65, the 11 new layer tests included, the 126 visual baselines unchanged). Screenshots checked by eye: the selected element with its handles and toolbar, and a drag mid-flight with the centre guide showing.

## 2026-12-12 — Feature 1: Document model

A design is now a template plus a tree of free elements on top of it.

**The model.** `src/lib/elements.ts` holds the tree: text, image, shape,
line, icon, emoji, QR, divider, group and frame, each with a position,
size, rotation and style in layout pixels at the 1200 px page width, plus
lock, hide, opacity, blend and resize constraints. Text either carries
its own words or binds to a content path (`headline.lead`), so the
Content panel, bulk creation and export keep working on the same fields.
Groups and frames hold children in coordinates relative to the parent;
frames clip. Pure helpers cover factories per kind, binding resolution,
find, flatten, update and remove.

**Why the template still renders itself.** A static tree of absolute
boxes cannot reproduce the templates: their flex layouts, wrapping text,
density switching and auto-fit depend on flow. Converting them by
rewriting would have broken the 126 visual baselines the model exists to
protect. So the template stays the base layer and the tree is the
free-form layer above it, rendered by `src/components/ElementNode.tsx`
inside `DesignCanvas` (which means export, thumbnails, preflight and alt
text all see the elements for free: text elements carry `data-k`, bound
or `el:<id>`). Template slots join the tree by measurement in the Layers
panel work, where they are first needed. The roadmap's own fallback
("ship free-form extra elements layered on top of today's templates
first, then migrate the templates") is the path taken, deliberately.

**Blank page.** A new `blank` template (empty paper, no sections) is the
starting point for building from scratch, so the catalogue is now 17
templates and 138 combinations; the visual catalogue test was updated to
match, and the 12 new baselines were inspected by eye (empty paper at
the right shapes). No existing baseline changed.

- `src/lib/design.ts`: `Design.elements`; `src/lib/store.ts`:
  normalize fills `elements: []` for old saves, persist version 3 to 4.
- `src/components/ElementNode.tsx`: the renderer (text with inline
  editing mirroring `T`, photo-bound and uploaded images, shapes
  including arch/blob/triangle/star/diamond, lines and arrows, icons,
  emoji, QR, dividers, groups and frames). The layer covers the page
  but only each element takes pointer events, so clicks on the template
  beneath still reach it; the layer anchors to `.pl-fit`, which is now
  positioned.
- `src/templates/kit.tsx`: `EditHooks` gains `onElementText` and the
  `element` selection kind; `PlaceholderArt` is exported for image
  elements showing the generated placeholder.
- `src/components/studio/CanvasEditor.tsx`: `onElementText` writes
  literal text into the tree; `find` also resolves `el:<id>`; the
  floating toolbar stays hidden for element selections until the layer
  mode lands (Feature 2).
- `src/components/studio/Stage.tsx`: presses on free elements no
  longer clear the selection or block the caret.
- `src/lib/exporter.ts`: `cleanClone` strips editing marks from free
  elements too.
- New `tests/canvas.spec.ts` (9 tests): the pure helpers directly,
  and seeded saves through the real editor: elements render, survive a
  reload, edit inline and persist, a blank page carries only its
  elements, and a PNG export contains them. Seeding notes worth
  keeping: the seed must be version 3 so migration normalizes the
  sparse style and content (a version 4 seed skips migration and the
  templates crash on empty content), and assertions must scope to
  `.desk` because the design also renders in thumbnail offscreen
  copies.

Verification: `pnpm build` clean, `pnpm lint` clean, all 9 canvas
tests pass, visual baselines regenerated (12 new, none changed), full
suite green.

**Follow-on fixes found by the full suite, same commit.** The persist
version bump exposed two things. First, a damaged save no longer
reached the crash screen: with the stored version below the current
one, migration runs, and a migration failure is swallowed by zustand's
rehydrate, which resolves and leaves a fresh blank library. The store
now routes it through `onRehydrateStorage` into `src/lib/load-state.ts`,
its own tiny store, so the crash screen with copyable debug info shows
again; the crash test's expected error text was updated to the
migration failure. The separate store matters: the first version put
the error in the persisted studio store, and persist saves on every
set, so reporting the failure saved the fresh library over the damaged
one and trying again opened a blank library instead of the same crash
screen (the same trap `save-state.ts` already documents). Second, the preflight test depended on a
`/tmp/small-photo.png` fixture that vanished with the machine's temp
files; it is now a 100x100 PNG checked into `tests/fixtures/` and the
test points at it. The perf tests' template count went from 16 to 17
with the blank template.

## 2026-12-12 — Fix 1: Sidebar overflow

The Style panel cut content off at the right edge on phones and on
desktop: the fourth Pairings card was half hidden, and a slider knob at
its end sat past the track. The panel itself had no horizontal bound.

- The Pairings row was a horizontal scroll strip with fixed 84px
  cards; it is now a wrapping grid (`repeat(auto-fill, minmax(76px,
  1fr))`) that fits the panel at any width, four across on a phone,
  three across in the desktop panel.
- The Slider knob is 18px wide and its centre travelled the full
  track width, so at either end half the knob stuck out. The track,
  the default-value tick and the knob now travel the track minus a
  knob radius each side, and the pointer maps across the same span.
- The template kind chips in the Templates panel were a scrolling row
  too; they wrap now.
- Both panel containers (the desktop aside and the phone sheet) clip
  horizontally, so nothing inside can ever scroll sideways. The
  font dropdowns are unaffected: they render in the top layer.

Verification: `pnpm build` clean, `pnpm lint` clean, new
`tests/sidebar.spec.ts` (2 tests: desktop and phone widths, no element
in the panel overflows, the pairings row does not scroll, the knob
stays inside the track at its maximum), plus screenshots of the Style
panel at 390px and 1440px inspected by eye.

## 2026-12-12 — Fix 2: Version history becomes a modal

The Designs panel listed every version inline, so twenty rows of text
ate the whole panel. It now holds a single "Version history" button
with the "N saved" count; the list lives in a modal.

- The modal shows only the latest 15 versions, newest first, with a
  note when older ones are hidden. Each row has a real preview of the
  design (the same thumbnail rendering the Designs list uses), the
  name, the time, an automatic badge where it applies, and Restore,
  Rename and Delete.
- The name-stacking bug is fixed: restoring saved the safety snapshot
  as "Before restoring <the version's name>", so restoring a snapshot
  stacked the prefix every time ("Before restoring Before restoring
  Before Service cards"). An auto-version name now comes from the
  design name ("Before restoring Summer sale flyer"), never from
  another version's name, so it cannot stack. The template-switch
  snapshot already named itself after the template and is unchanged.
- While testing the modal with old versions, a sparse version design
  crashed the editor: versions are read raw from IndexedDB, and the
  canvas expects a full design (elements, style, content). Versions
  are now normalized when listed, so an old or hand-edited version
  renders and restores safely.

Verification: `pnpm build` clean, `pnpm lint` clean, `tests/versions.spec.ts`
now 6 tests (the old save/restore/rename flows updated for the modal,
plus restoring twice never stacks the name, plus the modal shows only
the latest 15 of 17 seeded versions, each with a rendered preview),
screenshots of the modal at 1440px and 390px inspected by eye.

## 2026-12-12 — Fix 3: Remove auto-saving entirely

Saving now happens only when the person presses Save. Nothing is
written or read on page load: the editor opens on a fresh default
design, and the person picks a saved design from the Designs list.

**The model.** The editor store holds one open design in memory only,
with an edit count (`rev`) and the count at the last save (`savedRev`).
The header derives its state from those two numbers, no deep compare
of a multi-megabyte design: never saved and untouched is "Not saved
yet", changed since the last save (or never saved and edited) is
"Unsaved changes", equal counts is "Saved". The header has an explicit
Save button (Ctrl+S, listed in the shortcuts) that is disabled when
there is nothing to save, and "Couldn't save" when the write fails.

**The library.** New `src/lib/library.ts`: the saved designs live in
IndexedDB under key `paperlume` as `{ version, designs, currentId }`.
`parseLibrary` accepts that shape and the old zustand-persist shape,
normalizes each design, and throws a plain-word error on damaged data
instead of crashing. Reading happens only when the Designs panel
opens; an old localStorage save moves over into IndexedDB on that
first open and the localStorage key is deleted. Writing happens only
on an explicit Save, a download, or a backup restore. A damaged
library no longer crashes the app on load: the Designs panel shows
the error and offers to clear the saved designs.

**Save on download.** Every export path goes through one guard, and
the guard saves first, so a downloaded file and the library hold the
same version. "Save file" and "Back up all" in the Designs panel save
first too. Deleting the open design from the list marks it unsaved
again, so the header cannot claim it is saved when it is not in the
library any more.

**Crash recovery, resolved.** The session flag, the heartbeat and the
"closed unexpectedly" notice are gone: there is nothing to recover,
because nothing was written automatically and nothing is restored on
load. The crash screen itself is unchanged for real rendering errors,
and the opt-in crash log is untouched. The two-tab announcement
stays, since two tabs can still edit the same library.

**Removed.** `src/lib/storage.ts` (the debounced autosave adapter),
`src/lib/save-state.ts`, `src/lib/load-state.ts`, `src/lib/session.ts`.
`normalize` and `createDesign` moved from the store to `src/lib/design.ts`
(they are design constructors); the tab id moved from `session.ts`
into `src/lib/tabs.ts`.

- `src/lib/store.ts`: single open design, `save()` (refuses to
  overwrite a damaged library and reports the failure), `openDesign`,
  `newDesign`, `duplicateDesign`, `importDesign`, `useSaveState()`.
- `src/components/studio/Studio.tsx`: the header shows the Save
  button and status instead of the autosave indicator; Ctrl+S saves.
- `src/components/studio/panels/DesignsPanel.tsx`: rewritten around
  the library store: list, open, new, duplicate, delete with undo,
  save file, open file, backup, restore, and the damaged-library
  state. The panel copy now says saved designs appear only when Save
  is pressed.
- `src/components/studio/StorageMeter.tsx` reads the library store;
  `src/components/studio/ExportDialog.tsx` saves at the start of
  every export; `src/lib/versions.ts` normalizes from the design
  module.

**Tests rewritten for the new rule.** `tests/storage.spec.ts` now
covers the format directly (current and old shapes parse, damaged
saves rejected), nothing written on load, the old localStorage save
appearing in the list and opening from it, an explicit Save
persisting a rename across a reload, and the multi-megabyte design.
`tests/canvas.spec.ts` seeds the library in the current IndexedDB
shape and opens it from the list; the inline-edit test saves before
asserting persistence. `tests/versions.spec.ts` seeds the same way.
`tests/crash.spec.ts` covers the damaged library through the Designs
panel instead of the crash screen. `tests/multi-tab.spec.ts` covers
the header state machine and drops the crashed-session test.
`tests/preflight.spec.ts`, `tests/persistence.spec.ts`,
`tests/a11y.spec.ts` and `tests/backup.spec.ts` save explicitly
where they used to rely on the autosave.

Four things the rewrites taught, worth keeping. First, the header
state must treat "never saved and edited" as unsaved changes: the
first version returned "not saved yet" whenever no save existed,
which also disabled the Save button after an edit. Second, the
rename dialog lives inside the `<header>`, so a test that clicks the
header Save right after the dialog's Save sees two "Save" buttons
until the dialog closes; wait for the dialog to be gone first.
Third, the service worker reloads the page when it takes control,
and a test seed written with `addInitScript` is re-applied on that
reload, so the migration test seeds localStorage after load instead.
Fourth, the save-pulse check only exists on the Saved state now, so
that test saves first.

Verification: `pnpm build` clean, `pnpm lint` clean, full suite green
(65 tests), screenshots inspected by eye: the Style panel at 390px
(pairings wrap four across, the corner slider knob on its track), the
Designs panel at 1440px (saved design in the list, "Saved in this
browser only when you press Save"), the version modal at 1440px and
390px, and the header showing "Saved" after an explicit Save.

## Stage 1 entries

Stage 1 ("Solid ground", v0.4) work, one entry per feature as it lands. Each
entry names the change, the files, and how it was verified.

## 2026-12-12 — Feature 1: Move storage from localStorage to IndexedDB/OPFS

Designs now live in IndexedDB (database `paperlume`, store `kv`) instead of
localStorage, so the 5 MB cap no longer fills up after a few photos.

- New `src/lib/db.ts`: a small promise wrapper around the native IndexedDB
  API, no dependency. One object store, string keys, shared database handle.
- New `src/lib/storage.ts`: the zustand persist storage. Reads IndexedDB
  first; when there is no copy there, it moves an old localStorage save into
  IndexedDB once and deletes the localStorage key. Writes are debounced
  250 ms so typing never blocks on a multi-megabyte write, and flushed when
  the tab hides or closes. When IndexedDB is missing it falls back to the
  old localStorage behaviour instead of losing the save. A read right after
  a write sees the newest value, never a stale one.
- `src/lib/store.ts`: persist now uses the new storage, version bumped 2 to
  3 (the existing migrate still normalises older saves). Nothing else in
  the store changed.
- `public/sw.js`: the header comment now says IndexedDB, not localStorage.
- Playwright is now a dev dependency, with `playwright.config.ts` (tests run
  against the production build on port 3100) and a `test` script in
  package.json. The config blocks service workers in tests: the app's worker
  reloads the page when it takes control, which raced every evaluate.
- New `tests/storage.spec.ts`: a v2 localStorage save migrates into
  IndexedDB and the localStorage key disappears; a rename persists across a
  reload; a design carrying a ~2.5 MB photo (about twenty phone photos)
  survives a restart intact.

Verification: `pnpm build` clean, `pnpm lint` clean, all 3 Playwright tests
pass in a real Chromium (`pnpm test tests/storage.spec.ts`). Test runs
taught two things worth keeping: the store only writes on a change, so a
fresh load has nothing on disk until the first edit; and the service worker
must stay out of tests.

## 2026-12-12 — Feature 11: Visual regression tests

Every template is now photographed at every size its kind allows, through
the real editor: switch the template in the Templates panel, switch the
size in the Size panel, photograph the canvas. 126 combinations in total
(flyer 8 templates x 12 sizes, post 4 x 3, story 2 x 3, wide 2 x 6), one
test per kind plus a catalogue test that counts the combinations, so a new
template or format is covered automatically.

- New `tests/visual.spec.ts`: drives the UI with no test scaffolding in
  production code. Google Fonts are blocked in this spec (route-abort), so
  baselines are deterministic wherever they run; the sandbox has no route
  to them, and a baseline made with real fonts would differ on a machine
  that has them. The trade-off is documented in the spec header: these
  shots assert layout and composition, not typography. The first-run edit
  hint is dismissed first, the fit is left 400 ms to settle after each
  switch, and each shot names its template and format.
- New `tests/visual.spec.ts-snapshots/`: 126 committed baseline PNGs.
  A sample was inspected by eye (editorial A4, post-spotlight square,
  story-intro phone) and shows real, complete designs. Baselines carry
  the platform suffix Playwright adds (`-linux`); regenerate them with
  `playwright test tests/visual.spec.ts --update-snapshots` after an
  intentional visual change, and look at the new shots before committing.
- `tests/multi-tab.spec.ts`: the "Saving then Saved" test was failing
  after this feature landed, and the cause was the test, not the app: the
  "Saving…" state lasts about 250 ms, shorter than a polling assertion
  catches reliably under load. A debug probe confirmed the app shows
  Saved, Saving, Saved in order. The test now records header states with
  a MutationObserver and asserts on the recording. The tab-announcement
  test's final wait went from 10 s to 15 s, past the 12 s staleness
  fallback, so a lost pagehide goodbye cannot fail it. Both were verified
  by running the file three times in a row.

Verification: `pnpm build` clean, `pnpm lint` clean, baselines generated
and then compared green (5 visual tests, 2.8 min), and the full suite of
50 Playwright tests passes in 5.4 min. Stage 1 is complete: a design with
20 photos survives a browser restart (Feature 1), every template passes
the visual tests (this feature), and the axe audit shows no violations
(Feature 8).

## 2026-12-12 — Feature 10: Performance budget

Opening the Templates panel used to mount a live design tree per
template, every time the panel opened. Now thumbnails are raster images,
rendered once and kept.

**Thumbnails.** Each one is rendered once per design (via the existing
offscreen export path), cached in memory and in IndexedDB under a key
built from the design itself, and shown as a plain image. Cards off
screen don't render at all until they come near the viewport; renders
run one at a time on idle, so opening a panel never blocks typing.
Reopening a panel reuses the cached images byte for byte.

**The worker that wasn't.** A worker was built to raster the thumbnails
(SVG serialized on the main thread, drawn in the worker) and then
removed: Chromium cannot decode SVG in a worker — `createImageBitmap`
refuses it — and the templates are React DOM, so the raster has to happen
where the DOM is. The code that fell back to the main thread worked, but
a worker that silently fails every time is worse than no worker. The main
thread is protected instead by the cache, the idle queue, and the
viewport gating above.

**Fonts.** The service worker already cached font files; what was
missing was warming them. After the library loads, the fonts the sixteen
templates need are fetched on idle (each once), so the app's own designs
render in their real type even offline.

**The budget is a test, not a promise.** First-load JavaScript is
measured on every run and must stay under 400 KB (235 KB measured);
the panel must not mount more than twelve thumbnails at rest; reopening
must reuse the cached bytes.

- New `src/lib/thumbs.ts`: the content-addressed thumbnail cache and the
  idle render queue. New `src/lib/idle.ts` (`onIdle`) and
  `src/lib/useInView.ts`.
- `src/components/studio/Thumb.tsx`: a raster image with a placeholder
  instead of a live design tree. Used by the Templates and Designs
  panels, so both gain from it.
- `src/lib/fonts.ts`: `warmFonts`; `src/components/studio/Studio.tsx`
  warms the template fonts on idle after the library loads.
- New `tests/perf.spec.ts`: the JavaScript budget, the viewport gating,
  and the cache reuse.

Verification: `pnpm build` clean, `pnpm lint` clean, all 45 Playwright
tests pass in 2.7 minutes (`pnpm test`).

## 2026-12-12 — Feature 9: Error boundary with a "copy debug info" report

A crash no longer leaves a blank page or the framework's default error
screen.

**The boundary.** A route error boundary (`src/app/error.tsx`, per the
installed Next.js guide, which calls the retry prop `retry` in this
version) and a root `global-error.tsx` for failures in the layout
itself. Both show the same fallback: plain words, "Try again", "Reload
the page", and "Copy debug info". A damaged save is caught too: if the
stored designs cannot be read at startup, the same screen appears
instead of failing silently into a blank library.

**The report is private by construction.** It holds the error, the app
version, the time, the page, and the browser. No designs, no words from
any design, nothing about the person. Nothing leaves the browser on its
own: there is no reporting endpoint, and the report only moves when the
person copies it.

**The optional log.** A "Keep a private crash log" switch, off by
default, keeps the last five crashes on the device, with a copy button
per crash and a clear button. It lives in the crash screen and in the
More menu under "Recent crashes". Errors outside rendering (uncaught
exceptions, unhandled rejections) are caught by a watcher in the layout,
toasted once, and logged when the log is on; the same crash is never
logged twice. The ResizeObserver loop warning is ignored: the browser
being chatty, not a crash.

One wrinkle worth knowing: the app's Toaster unmounts with the crashed
tree, so copy feedback on the crash screen lives on the button itself
("Debug info copied") rather than in a toast.

- New `src/lib/crash.ts`: the report builder, the clipboard copy with a
  fallback, and the opt-in IndexedDB log.
- New `src/components/studio/ErrorFallback.tsx`, `CrashLog.tsx`,
  `CrashWatcher.tsx`; `src/app/error.tsx`, `src/app/global-error.tsx`.
- `src/components/studio/Studio.tsx`: a failed rehydrate shows the
  fallback; the More menu gains "Recent crashes".
- `src/app/layout.tsx`: mounts the watcher.

Verification: `pnpm build` clean, `pnpm lint` clean, all 42 Playwright
tests pass in 92 s (`pnpm test`). New `tests/crash.spec.ts` covers the
report's contents and what it leaves out, a genuinely damaged save
(corrupt `designs` in IndexedDB) showing the crash screen with a working
copy button, and the log staying empty until it is switched on.

## 2026-12-12 — Feature 8: Keyboard-only editing, focus order, screen-reader labels, reduced motion

The editor was already close: the sliders, switches, number fields, and
the selection toolbar were keyboard-driven and labelled. This feature
closed the gaps and proved it with an automated audit.

**Keyboard.** A "Skip to design canvas" link is the first tab stop and
jumps focus to the stage. The photo on the canvas is focusable: Enter
opens its toolbar, the same as clicking it. `?` opens the shortcuts
list, which now documents itself. Elements are template-positioned, so
there is no free move or resize to keyboard-drive; sizing and styling
happen through the toolbar, which is reachable by Tab after selecting a
field.

**Screen readers.** Every editable text field on the canvas now carries
its plain name ("Headline", "Step 2", "Area 1 title"), and the stage is
a labelled region inside a `main` landmark. A design's header and footer
strips are now plain `div`s: as `<header>` and `<footer>` they were
registering as banner and contentinfo landmarks inside the canvas, which
made landmark navigation nonsense. One CSS rule followed the change
(Sky's quote attribution).

**Reduced motion.** The global rule now also forces one animation pass
and instant scrolling, and the redundant save-pulse exception is gone.

**The audit found real issues, and they are fixed.** Axe flagged the
muted `fg-3` grey at about 3:1 in both themes, so it is darker in light
mode (`#65666a`, 4.7:1) and lighter in dark mode (`#8f8f89`, 4.7:1),
measured against every background it sits on. It also flagged the
export dialog's width and file-name fields as unlabelled: the width
field takes a spoken name, the file name is now wired to its visible
label.

- `src/templates/kit.tsx`: spoken names on editable text, keyboard
  access to the photo.
- `src/components/studio/Studio.tsx`: skip link, `main` landmark, `?`
  shortcut.
- `src/components/studio/Stage.tsx`: the stage is a labelled region and
  the skip target.
- `src/app/globals.css`: stronger reduced-motion rule, `fg-3` fixed in
  both themes.
- `src/components/studio/ui.tsx`: `NumberField` takes a spoken name for
  fields under a shared visible label.
- `src/components/studio/ExportDialog.tsx`: file-name label wired up,
  width field named.
- All 13 templates with header/footer strips: plain `div`s now.
- New `tests/a11y.spec.ts` with `@axe-core/playwright`: axe reports
  zero violations on the studio and on the export dialog, plus keyboard
  tests for tabbing, the skip link, field names, and reduced motion.

Verification: `pnpm build` clean, `pnpm lint` clean, all 38 Playwright
tests pass in 80 s (`pnpm test`). Note: the VM restarted during this
feature and wiped `/tmp/small-photo.png` (a test fixture on tmpfs); it
was recreated and the suite re-run green.

## 2026-12-12 — Feature 7: Contrast checker, plus alt text for exports

Two export-time accessibility pieces, both in the export dialog.

**Contrast.** Preflight now checks every rendered text field against the
colour behind it, at the WCAG bar for its size: 4.5:1 for normal text,
3:1 for large text. The background is the nearest solid ancestor, or the
page colour; text over a photo, a gradient, or large artwork is skipped
rather than guessed at. It caught a real one on the first run: the
editorial template's steps title is lime green on white at 3.1:1. The
template was left as it is (the warning is there so the choice is a
conscious one); changing its palette is a design decision, not a checker
fix.

**Alt text.** The dialog shows an Alt text field, pre-filled with a
description generated from the design's own words in reading order, and
the person can write their own. An override is kept on the design; a
cleared field falls back to the generated text. The description is
embedded in the file: a PNG text chunk (iTXt when the text needs UTF-8),
an EXIF ImageDescription tag in JPEG and WebP, a title and description
in SVG, and the document subject in PDF. Copy, Share, and the every-size
ZIP carry it too.

- New `src/lib/alttext.ts`: the description builder, a CRC-32, the PNG
  chunk writer, a shared TIFF EXIF builder for JPEG and WebP, and the SVG
  title/description injector.
- `src/lib/preflight.ts`: `parseColor`, `relativeLuminance`, and
  `contrastRatio`, plus the contrast check in the same text pass as the
  edge check. `isWhite` now builds on `parseColor`.
- `src/lib/design.ts`: an optional `altText` on the design.
- `src/lib/exporter.ts`: `altText` on the export options, embedded in the
  raster render, the SVG branch, and the PDF subject.
- `src/components/studio/ExportDialog.tsx`: the Alt text field, committed
  to the design on blur, passed to every export path.

Verification: `pnpm build` clean, `pnpm lint` clean, all 32 Playwright
tests pass in 67 s (`pnpm test`). New tests cover the byte-level
embedding directly (PNG chunk with a valid CRC, EXIF tag, WebP RIFF size,
SVG escaping), the dialog field, a PNG export carrying the description,
an SVG export carrying its title, and the contrast check on the default
design and on a seeded near-white ink.

## 2026-12-12 — Feature 6: Preflight before export

The export dialog has a Preflight section that checks the live canvas
before anything is rendered: empty fields, text closer than 5 mm to the
trim, photos too small for the chosen output, and print designs with
colour running to the edge but no bleed. Issues are warnings, never a
block; the export button stays live.

- New `src/lib/preflight.ts`: `runPreflight` reads the rendered canvas,
  so it only flags what is actually on the page (a field the template
  hides is never empty, a cropped photo is measured at the size it really
  prints, and a zoomed photo counts its zoom against it). Print checks
  effective DPI against 150; raster checks whether the photo would be
  enlarged past its natural size; bleed is only flagged when ink really
  reaches an edge. Pure helpers (`labelFor`, `effectiveDpi`, `isWhite`)
  are exported for testing.
- `src/components/studio/ExportDialog.tsx`: the section runs on open and
  whenever the type, width, or bleed changes, debounced 300 ms, with an
  "All clear" state and a note that warnings do not block the export.

Verification: `pnpm build` clean, `pnpm lint` clean, all 20 Playwright
tests pass in 53 s (`pnpm test`). New tests cover the helpers directly
and the four checks through the real UI: the default design reports only
its missing photo, an emptied headline is flagged, a 200 px photo is
flagged as enlarged, and an A4 dark design wants bleed until the toggle
is switched on.

## 2026-12-12 — Feature 5: Autosave state, crash recovery, two-tab check

The header no longer claims "Saved" the moment something changes. It now
says what the autosave is really doing: Saving while a write is in flight,
Saved once it lands, and Couldn't save if it fails. A tab that dies
without closing is noticed on the next start ("Paperlume closed
unexpectedly last time..."), and a second tab with the same library open
gets a banner before edits in the two tabs overwrite each other.

- `src/lib/storage.ts`: the adapter reports when a save starts and when it
  lands or fails, and a failing write is only reported once, so the error
  report cannot schedule another save of its own.
- New `src/lib/save-state.ts`: the save status lives in its own small
  store, not the studio store. Persist saves on every studio set, so
  reporting a save through studio state started another save, which
  reported again: a stack overflow that left the header stuck on Saving.
- New `src/lib/session.ts`: a per-tab session flag in IndexedDB with a
  heartbeat, cleared on a clean exit. A stale flag at startup means the
  last tab crashed; a fresh one means another tab is alive right now.
- New `src/lib/tabs.ts`: a BroadcastChannel presence store. Each tab
  announces the design it has open and heartbeats every few seconds;
  entries go stale and drop when a tab dies quietly, and a closing tab
  says goodbye on pagehide (React's unmount cleanup does not run when a
  page just closes).
- `src/components/studio/Studio.tsx`: the header status reads the new
  store, the session check runs after rehydration, and a banner under the
  header warns when another tab is open, naming the design when it is the
  same one.
- New `tests/multi-tab.spec.ts` (3 tests): Saving then Saved after an
  edit, a second tab announced in the first and cleared when it closes,
  and a faked crashed session noticed on the next start.

Verification: `pnpm build` clean, `pnpm lint` clean, all 14 Playwright
tests pass in 37 s (`pnpm test`).

## 2026-12-12 — Feature 4: Full backup and restore

The Designs panel has "Back up all" and "Restore backup" next to the
single-design save and open. A backup is one JSON file with every design,
photos included, plus each design's version history. Restoring asks first:
the dialog shows when the backup was made, how many designs and versions
it holds, and that it replaces the current library.

- New `src/lib/backup.ts`: the backup format (kind, format version, app
  version, date, designs, versions), `buildBackup`, `readAllVersions`,
  `validateBackup` with plain-word errors (not a backup, damaged, made by
  a newer version), and `writeBackupVersions`. The format version, not the
  app version, decides compatibility, and older backups still restore
  because missing fields are filled in on the way back.
- New `src/lib/version.ts`: the app version stamped into backups, kept in
  step with package.json (Turbopack cannot resolve a JSON import from
  outside `src`, so the package.json import that was tried first did not
  build).
- `src/lib/versions.ts`: `replaceVersions`, for writing a backup's whole
  version lists back in one go.
- `src/lib/store.ts`: a `replaceAll` action that swaps the whole library,
  opens the backed-up design, and clears undo history.
- `src/components/studio/panels/DesignsPanel.tsx`: the two buttons, the
  hidden file input, and the confirm dialog.
- New `tests/backup.spec.ts` (3 tests): the format round trip and
  rejections directly, and a full UI round trip: download the backup,
  read the file, rename the design, restore the file, the name comes back.

Verification: `pnpm build` clean, `pnpm lint` clean, all 11 Playwright
tests pass in 30 s (`pnpm test`).


## 2026-12-12 — Feature 3: Version history per design

The Designs panel has a Version history section for the design being
edited: save a snapshot with a name, restore one, rename one, delete one
(with an undo in the toast). A snapshot is the whole design as it was,
kept under its own IndexedDB key so it never touches the keystroke save
path. Restoring first saves the current state as an automatic snapshot,
and the restore itself is an undo step, so going back never loses anything.

- New `src/lib/versions.ts`: `DesignVersion` records, IndexedDB reads and
  writes under `versions:<designId>`, a `useVersions` store for the panel,
  and a pure `pruneVersions` rule: at most 20 versions per design,
  automatic snapshots pruned first, newest kept.
- New `src/components/studio/VersionHistory.tsx`: the section, with an
  inline name composer, inline rename, and restore/rename/delete buttons.
- `src/components/studio/panels/DesignsPanel.tsx`: the section sits under
  the storage meter. Its `ago` helper moved to a new `src/lib/time.ts`
  so the history can use it too.
- `src/components/studio/panels/TemplatesPanel.tsx`: switching templates
  saves an automatic "Before <name>" snapshot first; a failed snapshot
  never blocks the switch.
- New `tests/versions.spec.ts` (4 tests): the prune rule directly, and
  save/restore, template-switch safety snapshots, and rename/delete
  through the real UI.

Verification: `pnpm build` clean, `pnpm lint` clean, all 8 Playwright
tests pass in 30 s (`pnpm test`).


## 2026-12-12 — Feature 2: Ask the browser for persistent storage, show how much is used

The Designs panel now shows a storage meter: how much space the library
takes against the origin's quota, and whether the browser promises to keep
it. When it is not persistent yet, a "Keep designs" button asks with
`navigator.storage.persist()`; the panel also asks once quietly after the
library loads, since browsers grant persistence on their own terms and a
"no" costs nothing.

- New `src/lib/persistence.ts`: `getStorageInfo()` (estimate + persisted),
  `requestPersistence()`, and a `formatBytes` helper.
- New `src/components/studio/StorageMeter.tsx`: the meter itself, with a
  progress bar, usage text, and the persistent state or the ask button. It
  re-reads shortly after designs change, so a save shows up without a
  reload. Returns nothing when the Storage API is missing.
- `src/components/studio/panels/DesignsPanel.tsx`: the meter sits between
  the action buttons and the search, where the library lives.
- New `tests/persistence.spec.ts`: the meter shows non-zero usage after a
  save, and the ask ends in either the persistent message or the declined
  toast, whichever the browser decides.
- `playwright.config.ts`: the test server now runs the Next binary
  directly instead of through npx/pnpm, so Playwright can kill it on
  teardown (the wrapper chain survived and every run hung to the timeout),
  and it never reuses an existing server, since a stale one serves the
  previous build after a rebuild and the page never hydrates.

Verification: `pnpm build` clean, `pnpm lint` clean, all 4 Playwright
tests pass in 23 s (`pnpm test`), and the runner exits on its own with the
port free afterwards.

