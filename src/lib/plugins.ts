/**
 * Plugins (Stage 10, Platform): other people extend Paperlume without
 * touching its code. A plugin is a manifest (what it adds and what it
 * may do) plus one HTML document. The document runs in a sandboxed
 * iframe with an opaque origin: it cannot reach the editor's DOM, its
 * storage or the person's designs except through the bridge below, and
 * the bridge only honours what the manifest's permissions allow.
 *
 * A plugin can contribute elements (added to the open design), a panel
 * (its own little UI inside the Platform tab) and exporters (it
 * receives a summary of the design and hands back a file). Reading the
 * design's words and writing content fields are separate permissions,
 * named on the plugin's card before it is enabled.
 *
 * Three sample plugins ship with the app so the API is real to use
 * today. Installing your own is pasting a manifest and its HTML; both
 * stay in this browser. A hosted plugin directory awaits the user's
 * own server, like the marketplace's real sales.
 */

import { create } from "zustand"
import { uid, type Design } from "./design"
import { newElement, type CanvasElement, type ElementKind } from "./elements"

export type PluginPermission = "panel" | "elements" | "exporter" | "design:read" | "design:write"

export const PERMISSION_LABELS: Record<PluginPermission, string> = {
  panel: "Shows its own panel",
  elements: "Adds elements to your design",
  exporter: "Exports a file from your design",
  "design:read": "Reads the open design's words",
  "design:write": "Changes the open design's words",
}

export type PluginElementContribution = {
  id: string
  name: string
  /** The element to add. Sanitised by the host before it lands. */
  element: Record<string, unknown>
}

export type PluginExporterContribution = {
  id: string
  name: string
  extension: string
  mime: string
}

export type PluginManifest = {
  id: string
  name: string
  version: string
  description: string
  author?: string
  permissions: PluginPermission[]
  contributes?: {
    elements?: PluginElementContribution[]
    panel?: { title: string }
    exporters?: PluginExporterContribution[]
  }
}

export type InstalledPlugin = {
  manifest: PluginManifest
  /** The plugin's HTML document, run sandboxed. */
  html: string
  enabled: boolean
  sample?: boolean
}

const PERMISSIONS = Object.keys(PERMISSION_LABELS) as PluginPermission[]

/** A manifest as a person pasted it, checked field by field. Returns the manifest or the reason it cannot install. */
export function validateManifest(raw: unknown): { manifest: PluginManifest } | { error: string } {
  if (!raw || typeof raw !== "object") return { error: "The manifest is not a JSON object." }
  const m = raw as Record<string, unknown>
  const str = (k: string) => (typeof m[k] === "string" ? (m[k] as string).trim() : "")
  if (!/^[a-z0-9][a-z0-9-]{1,48}$/.test(str("id"))) return { error: "id must be lowercase letters, numbers and dashes." }
  if (!str("name")) return { error: "The manifest needs a name." }
  if (!/^\d+\.\d+\.\d+$/.test(str("version"))) return { error: "version must look like 1.0.0." }
  if (!str("description")) return { error: "The manifest needs a description, so people know what it does." }
  const permissions = Array.isArray(m.permissions) ? m.permissions : []
  for (const p of permissions) {
    if (!PERMISSIONS.includes(p as PluginPermission)) return { error: `Unknown permission: ${String(p)}` }
  }
  const contributes = (m.contributes ?? {}) as Record<string, unknown>
  const elements = Array.isArray(contributes.elements) ? contributes.elements : []
  const exporters = Array.isArray(contributes.exporters) ? contributes.exporters : []
  const panel = contributes.panel as { title?: unknown } | undefined
  if (elements.length && !permissions.includes("elements")) return { error: "Element contributions need the elements permission." }
  if (exporters.length && !permissions.includes("exporter")) return { error: "Exporter contributions need the exporter permission." }
  if (panel && !permissions.includes("panel")) return { error: "A panel needs the panel permission." }
  if (!elements.length && !exporters.length && !panel) return { error: "The plugin contributes nothing: add elements, a panel or an exporter." }
  for (const e of elements as Record<string, unknown>[]) {
    if (!e || typeof e.name !== "string" || !e.element || typeof e.element !== "object")
      return { error: "Every element contribution needs a name and an element." }
  }
  for (const e of exporters as Record<string, unknown>[]) {
    if (!e || typeof e.name !== "string" || typeof e.extension !== "string" || !/^[a-z0-9]{1,8}$/.test(e.extension))
      return { error: "Every exporter needs a name and a short file extension." }
  }
  return {
    manifest: {
      id: str("id"),
      name: str("name"),
      version: str("version"),
      description: str("description"),
      author: str("author") || undefined,
      permissions: permissions as PluginPermission[],
      contributes: {
        elements: elements as PluginElementContribution[],
        exporters: (exporters as Record<string, unknown>[]).map((e) => ({
          id: String(e.id ?? e.name),
          name: String(e.name),
          extension: String(e.extension),
          mime: typeof e.mime === "string" ? e.mime : "text/plain",
        })),
        panel: panel ? { title: typeof panel.title === "string" ? panel.title : str("name") } : undefined,
      },
    },
  }
}

/* ------------------------------------------------------------------ */
/* The bridge: what a plugin may ask the host to do.                  */
/* ------------------------------------------------------------------ */

export type PluginMessage =
  | { type: "ready" }
  | { type: "add-element"; element: Record<string, unknown> }
  | { type: "set-content"; path: string; value: string }
  | { type: "export-file"; filename: string; content: string }
  | { type: "toast"; message: string }

/** The permission each bridge message needs. Ready and toast need none. */
const MESSAGE_PERMISSION: Partial<Record<PluginMessage["type"], PluginPermission>> = {
  "add-element": "elements",
  "set-content": "design:write",
  "export-file": "exporter",
}

/** A message from a plugin iframe, checked before the host acts on it. */
export function readPluginMessage(data: unknown): PluginMessage | null {
  if (!data || typeof data !== "object") return null
  const m = data as Record<string, unknown>
  if (m.paperlume !== 1 || typeof m.type !== "string") return null
  switch (m.type) {
    case "ready":
      return { type: "ready" }
    case "add-element":
      return m.element && typeof m.element === "object"
        ? { type: "add-element", element: m.element as Record<string, unknown> }
        : null
    case "set-content":
      return typeof m.path === "string" && typeof m.value === "string"
        ? { type: "set-content", path: m.path, value: m.value.slice(0, 2000) }
        : null
    case "export-file":
      return typeof m.filename === "string" && typeof m.content === "string"
        ? { type: "export-file", filename: m.filename.slice(0, 120), content: m.content.slice(0, 2_000_000) }
        : null
    case "toast":
      return typeof m.message === "string" ? { type: "toast", message: m.message.slice(0, 200) } : null
    default:
      return null
  }
}

/** Whether a plugin's permissions allow this bridge message. */
export function pluginMay(manifest: PluginManifest, message: PluginMessage): boolean {
  const needed = MESSAGE_PERMISSION[message.type]
  return !needed || manifest.permissions.includes(needed)
}

/** Content fields a plugin with design:write may set. Words only, never structure. */
export const WRITABLE_PATHS = [
  "brand.name", "brand.role", "headline.lead", "headline.accent", "lede", "badge",
  "greeting.title", "greeting.subtitle", "areasTitle", "moreLine",
  "statement.lead", "statement.accent", "stepsTitle", "cta.title", "cta.body",
  "cta.button", "promise", "contact.website", "contact.email", "contact.phone",
  "event.title", "event.date", "event.time", "event.place",
] as const

/** Sets a writable content path on a design draft. False when the path is not writable. */
export function setContentPath(design: Design, path: string, value: string): boolean {
  if (!(WRITABLE_PATHS as readonly string[]).includes(path)) return false
  const [head, tail] = path.split(".")
  const target = (design.content as unknown as Record<string, unknown>)[head]
  if (tail === undefined) {
    ;(design.content as unknown as Record<string, unknown>)[head] = value
  } else if (target && typeof target === "object") {
    ;(target as Record<string, unknown>)[tail] = value
  } else return false
  return true
}

/** What a plugin with design:read is told about the open design: its words, not its file. */
export function designSummary(design: Design) {
  const c = design.content
  return {
    name: design.name,
    templateId: design.templateId,
    format: design.format,
    brand: { name: c.brand.name, role: c.brand.role },
    headline: { ...c.headline },
    lede: c.lede,
    badge: c.badge,
    cta: { ...c.cta },
    contact: { ...c.contact },
    event: { ...c.event },
    elementCount: design.elements.length,
  }
}

export type DesignSummary = ReturnType<typeof designSummary>

/* ------------------------------------------------------------------ */
/* Sanitising elements a plugin asks to add.                          */
/* ------------------------------------------------------------------ */

const PLUGIN_KINDS: ElementKind[] = ["text", "shape", "icon", "emoji", "line", "divider", "qr", "group"]
const COLOUR = /^(#[0-9a-f]{3,8}|var\(--(accent|accent2|paper|ink|line|muted|sunk)\))$/i

const num = (v: unknown, fallback: number, min: number, max: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback

/**
 * A plugin-supplied element, made safe to land on the canvas: known
 * kinds only, numbers clamped, colours checked, no image sources (a
 * plugin cannot smuggle a tracking pixel or a giant data URL into a
 * design), text capped. Children of a group are sanitised the same way.
 */
export function sanitizePluginElement(raw: Record<string, unknown>): CanvasElement {
  const kind = PLUGIN_KINDS.includes(raw.type as ElementKind) ? (raw.type as ElementKind) : "text"
  const el = newElement(kind)
  el.id = uid()
  el.name = typeof raw.name === "string" && raw.name.trim() ? raw.name.trim().slice(0, 60) : el.name
  el.x = num(raw.x, el.x, -400, 2400)
  el.y = num(raw.y, el.y, -400, 2400)
  el.w = num(raw.w, el.w, 8, 1600)
  el.h = num(raw.h, el.h, 8, 1600)
  if (typeof raw.rotation === "number") el.rotation = num(raw.rotation, 0, -180, 180)
  if (typeof raw.text === "string") el.text = raw.text.slice(0, 500)
  if (kind === "shape" && ["rect", "ellipse", "triangle", "star", "diamond", "arch", "blob"].includes(String(raw.shape)))
    el.shape = raw.shape as CanvasElement["shape"]
  if (kind === "icon" && typeof raw.icon === "string" && /^[a-z-]+$/.test(raw.icon))
    el.icon = raw.icon as CanvasElement["icon"]
  const style = (raw.style ?? {}) as Record<string, unknown>
  const clean: NonNullable<CanvasElement["style"]> = { ...(el.style ?? {}) }
  for (const key of ["fill", "stroke", "color", "highlight"] as const) {
    if (typeof style[key] === "string" && COLOUR.test(style[key] as string)) clean[key] = style[key] as string
  }
  if (typeof style.size === "number") clean.size = num(style.size, 32, 8, 320)
  if (typeof style.weight === "number") clean.weight = num(style.weight, 600, 100, 1000)
  if (typeof style.radius === "number") clean.radius = num(style.radius, 0, 0, 400)
  if (["left", "center", "right"].includes(String(style.align))) clean.align = style.align as "left"
  el.style = clean
  if (kind === "group" && Array.isArray(raw.children)) {
    el.children = raw.children
      .filter((c): c is Record<string, unknown> => !!c && typeof c === "object")
      .slice(0, 24)
      .map((c) => sanitizePluginElement(c))
  }
  return el
}

/* ------------------------------------------------------------------ */
/* The SDK injected into every plugin document.                       */
/* ------------------------------------------------------------------ */

/**
 * The `paperlume` object a plugin codes against. It is injected ahead
 * of the plugin's own HTML. The iframe is sandboxed with an opaque
 * origin, so messages go to "*" and the host checks which window sent
 * them; a plugin cannot address any other window with this.
 */
export const PLUGIN_SDK = `<script>
window.paperlume = (() => {
  const send = (msg) => parent.postMessage({ paperlume: 1, ...msg }, "*");
  const designHandlers = [];
  const exportHandlers = [];
  addEventListener("message", (e) => {
    const m = e.data;
    if (!m || m.paperlume !== 1) return;
    if ((m.type === "init" || m.type === "design") && m.design) designHandlers.forEach((fn) => fn(m.design));
    if (m.type === "run-exporter") exportHandlers.forEach((fn) => fn(m.exporterId, m.design));
  });
  return {
    ready: () => send({ type: "ready" }),
    addElement: (element) => send({ type: "add-element", element }),
    setContent: (path, value) => send({ type: "set-content", path, value }),
    exportFile: (filename, content) => send({ type: "export-file", filename, content }),
    toast: (message) => send({ type: "toast", message }),
    onDesign: (fn) => designHandlers.push(fn),
    onExport: (fn) => exportHandlers.push(fn),
  };
})();
</script>`

/** The full document a plugin iframe loads: the SDK, then the plugin's HTML. */
export const pluginDocument = (html: string) => `<!doctype html><meta charset="utf-8">${PLUGIN_SDK}${html}`

/* ------------------------------------------------------------------ */
/* Sample plugins, shipped so the API is real to use today.           */
/* ------------------------------------------------------------------ */

const QUOTE_HTML = `<style>
  body { font: 14px/1.5 system-ui, sans-serif; margin: 14px; color: #1c1c1e; }
  blockquote { margin: 0 0 12px; font-size: 17px; font-weight: 650; }
  button { font: inherit; font-weight: 650; padding: 8px 14px; border: 0; border-radius: 10px; background: #1c1c1e; color: #fff; cursor: pointer; }
</style>
<blockquote id="q"></blockquote>
<button id="add">Add quote to design</button>
<script>
  const quotes = [
    "Design is intelligence made visible.",
    "Simplicity is the hardest brief.",
    "Make it clear, then make it beautiful.",
    "Good design is honest.",
  ];
  const quote = quotes[new Date().getDate() % quotes.length];
  document.getElementById("q").textContent = "\\u201C" + quote + "\\u201D";
  document.getElementById("add").onclick = () => {
    paperlume.addElement({ type: "text", name: "Quote", text: "\\u201C" + quote + "\\u201D", x: 360, y: 520, w: 720, h: 120, style: { size: 44, weight: 650, align: "center" } });
    paperlume.toast("Quote added");
  };
  paperlume.ready();
</script>`

const BADGE_HTML = `<script>
  paperlume.onExport((id, design) => {
    paperlume.exportFile("badge.txt", "Badge maker ran for " + (design ? design.name : "a design"));
  });
  paperlume.ready();
</script>`

const SUMMARY_HTML = `<script>
  paperlume.onExport((id, design) => {
    const d = design || {};
    const lines = [
      "# " + (d.name || "Untitled design"),
      "",
      "Template: " + (d.templateId || ""),
      "Format: " + (d.format || ""),
      "Brand: " + ((d.brand || {}).name || ""),
      "Headline: " + (((d.headline || {}).lead || "") + " " + ((d.headline || {}).accent || "")).trim(),
      "Lede: " + (d.lede || ""),
      "Call to action: " + ((d.cta || {}).button || ""),
      "Elements added by hand: " + (d.elementCount ?? 0),
      "",
      "Exported by the Design summary plugin.",
    ];
    paperlume.exportFile((d.name || "design").replace(/[^a-z0-9]+/gi, "-").toLowerCase() + "-summary.md", lines.join("\\n"));
  });
  paperlume.ready();
</script>`

export const SAMPLE_PLUGINS: InstalledPlugin[] = [
  {
    sample: true,
    enabled: true,
    html: QUOTE_HTML,
    manifest: {
      id: "quote-of-the-day",
      name: "Quote of the day",
      version: "1.0.0",
      description: "A daily design quote in its own panel, one tap to drop it on the canvas as a text element.",
      author: "Paperlume",
      permissions: ["panel", "elements"],
      contributes: { panel: { title: "Quote of the day" } },
    },
  },
  {
    sample: true,
    enabled: true,
    html: BADGE_HTML,
    manifest: {
      id: "badge-maker",
      name: "Badge maker",
      version: "1.0.0",
      description: "Adds a star badge element you can restyle like any other element.",
      author: "Paperlume",
      permissions: ["elements"],
      contributes: {
        elements: [
          {
            id: "star-badge",
            name: "Star badge",
            element: {
              type: "group",
              name: "Star badge",
              x: 880,
              y: 120,
              w: 200,
              h: 200,
              children: [
                { type: "shape", name: "Badge star", shape: "star", x: 0, y: 0, w: 200, h: 200, style: { fill: "var(--accent)" } },
                { type: "text", name: "Badge words", text: "NEW", x: 40, y: 78, w: 120, h: 44, style: { size: 36, weight: 800, align: "center", color: "#ffffff" } },
              ],
            },
          },
        ],
      },
    },
  },
  {
    sample: true,
    enabled: true,
    html: SUMMARY_HTML,
    manifest: {
      id: "design-summary",
      name: "Design summary",
      version: "1.0.0",
      description: "Exports the open design's words as a Markdown summary, handy for briefs and handovers.",
      author: "Paperlume",
      permissions: ["exporter", "design:read"],
      contributes: {
        exporters: [{ id: "summary-md", name: "Markdown summary", extension: "md", mime: "text/markdown" }],
      },
    },
  },
]

/* ------------------------------------------------------------------ */
/* Installed plugins, kept in this browser.                           */
/* ------------------------------------------------------------------ */

const PLUGINS_KEY = "paperlume:plugins"

type StoredPlugins = { installed: InstalledPlugin[]; disabledSamples: string[] }

function readStored(): StoredPlugins {
  const fallback: StoredPlugins = { installed: [], disabledSamples: [] }
  if (typeof localStorage === "undefined") return fallback
  try {
    const raw = localStorage.getItem(PLUGINS_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as StoredPlugins
    return {
      installed: Array.isArray(parsed.installed) ? parsed.installed : [],
      disabledSamples: Array.isArray(parsed.disabledSamples) ? parsed.disabledSamples : [],
    }
  } catch {
    return fallback
  }
}

function persist(stored: StoredPlugins) {
  if (typeof localStorage === "undefined") return
  localStorage.setItem(PLUGINS_KEY, JSON.stringify(stored))
}

type PluginState = {
  plugins: InstalledPlugin[]
  install: (manifest: PluginManifest, html: string) => string | null
  remove: (id: string) => void
  setEnabled: (id: string, enabled: boolean) => void
}

function merged(stored: StoredPlugins): InstalledPlugin[] {
  const samples = SAMPLE_PLUGINS.map((p) => ({ ...p, enabled: !stored.disabledSamples.includes(p.manifest.id) }))
  return [...samples, ...stored.installed]
}

export const usePlugins = create<PluginState>()((set, get) => ({
  plugins: merged(readStored()),

  install: (manifest, html) => {
    if (get().plugins.some((p) => p.manifest.id === manifest.id))
      return `A plugin with the id "${manifest.id}" is already installed.`
    if (!html.trim()) return "The plugin needs its HTML document."
    const stored = readStored()
    stored.installed = [...stored.installed, { manifest, html, enabled: true }]
    persist(stored)
    set({ plugins: merged(stored) })
    return null
  },

  remove: (id) => {
    const stored = readStored()
    stored.installed = stored.installed.filter((p) => p.manifest.id !== id)
    persist(stored)
    set({ plugins: merged(stored) })
  },

  setEnabled: (id, enabled) => {
    const stored = readStored()
    if (SAMPLE_PLUGINS.some((p) => p.manifest.id === id)) {
      stored.disabledSamples = enabled
        ? stored.disabledSamples.filter((x) => x !== id)
        : [...new Set([...stored.disabledSamples, id])]
    } else {
      stored.installed = stored.installed.map((p) => (p.manifest.id === id ? { ...p, enabled } : p))
    }
    persist(stored)
    set({ plugins: merged(stored) })
  },
}))
